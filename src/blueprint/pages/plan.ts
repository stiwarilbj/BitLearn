import {
  atlas,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  hills,
  ladder,
  lengths,
  lesson,
  page,
  parts,
  race,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
export default {
  2014: lesson(
    [
      page(
        'Your new job is on five mountains',
        `Night Watch is a group of five observatories: Andes, Cape, Hilo, Palma and Alice. While it’s day on one mountain, it’s night on another, so somebody’s always looking up. Every telescope takes about 1,000 pictures a night, 4 GB each, and hunts for anything that has changed: exploding stars, asteroids, flares.

So far, the pictures sit on hard drives that somebody carries down the mountain. You’re the first engineer they’ve hired. Pilar runs the Andes site and has a simple wish: “Can’t we just have it all in one place?”`,
        atlas('Andes|Cape|Hilo|Palma|Alice'),
      ),
      page(
        'One computer goes a long way',
        `Before you build something out of many computers, find out what a single one can do. Today, that’s a lot. You can buy a server with about 200 cores, a few terabytes of memory and 24 disks that hold 30 TB each. Most companies in the world would fit into it.

So don’t start with the question of how to split the work. Start with whether you have to.`,
        dial(
          'Pictures per night from all five',
          '50|500|*5000|20000',
          (n) =>
            `With {} pictures of 4 GB, that’s ${n0(n * 4)} GB a night. One large server ${
              n < 5000
                ? `would be **${n < 500 ? 'bored' : 'fine'}**, and its disks last for ${n0(360000 / (n * 4))} nights`
                : n < 20000
                  ? 'could do the **work** easily, but its disks are full after **18 nights**'
                  : 'is full after **4 nights**, and its processors can’t keep up either'
            }.`,
          (n) =>
            columns(
              `Processors:${Math.round(n * 0.00695)}|Disks after 18 nights:${Math.min(100, Math.round(n / 50))}`,
              '%',
              'Used',
            ),
        ),
      ),
    ],
    [
      page(
        'Three good reasons, and a bad one',
        `There are three reasons to use more than one computer. It doesn’t fit on one. It mustn’t stop when one of them does. Or the people and things you work with are far apart, and distance takes time.

Night Watch has all three. The pictures don’t fit, a clear night never comes back, and five mountains on four continents can’t be moved closer together. The bad reason is that everybody else does it. A [[distributed system]] is harder to build, to test and to understand than a single program, and it stays that way for its whole life.`,
        tiles(
          ':disk: It doesn’t fit=20 TB a night. One large server is full in 18 nights.|:shield: It mustn’t stop=A supernova won’t wait until the server has restarted.|:globe: It’s far apart=From Cape to Hilo and back, light alone needs 186 ms.|:users: Everybody does it=That’s not a reason. That’s a mood.',
        ),
      ),
      page(
        'The second computer brings a new problem',
        `Here’s the smallest distributed system there is. Two computers keep the same list of flashes. If Andes finds one, it writes it down and tells Palma. What could go wrong?

Run it. Palma misses one message, and from then on, there are two truths. Neither computer knows about it, because each of them has only seen its own half of the story.`,
        cluster(
          `class Station(Node):
    def start(self):
        self.flashes = []

    def found(self, star):              # a camera saw something
        self.flashes.append(star)
        self.tell("flash", star)

    def on_flash(self, sender, star):   # the other one tells us
        self.flashes.append(star)

Andes, Palma = machines(Station, "Andes Palma")
lose("flash", times=1)                  # try times=0

for minute, star in enumerate(["Mira", "Vega", "Algol"]):
    at(minute * 100, "Andes", "found", star)

def end():
    return "the same list: " + str(Andes.flashes == Palma.flashes)
watch("flashes")`,
          'What would it look like if no message ever got lost? Set `times=0`.',
          'times=1 ~> times=0',
          'the same list: True',
        ),
      ),
    ],
    [
      page(
        'What this course is about',
        `Much has been written about the theory: clocks, copies, votes. Here you’ll use it to build things. Every unit takes one part that large systems really consist of, opens it up and puts it together again: a store for small things, a log, a place that decides, room for huge files, a database across continents.

You’ll need all of it for Night Watch. And you’ll keep asking the same question as today: do we need this at all, and what does it cost us?`,
        topo(
          'dome Camera:0:0|log Log:1:0|chunks Pictures:1:1|index Catalog:2:1|worker Workers:2:0|phone Alerts:3:0|cache Sky map:3:1',
          'Camera>Log|Camera>Pictures|Log>Workers|Workers>Alerts|Workers>Catalog|Pictures-Catalog|Catalog>Sky map',
        ),
      ),
    ],
  ),
  2015: lesson(
    [
      page(
        'Not every loss is the same',
        `“Everything has to work all the time,” says Pilar. That’s understandable, and you can’t build it. So you ask differently: what would be the worst thing that could happen tonight?

Now you get useful answers. If an alert is lost, a star has exploded and nobody has looked. If a comment on the website is lost, somebody shrugs. If two programs steer the telescope at the same time, a motor breaks, and the site is out for months. These are three completely different problems, and they need different designs.`,
        table(
          'What,Lost,Late,Twice/Alert,terrible,terrible,harmless/Picture,terrible,harmless,harmless/Command,annoying,dangerous,dangerous/Comment,harmless,harmless,harmless',
        ),
      ),
      page(
        'Two kinds of promises',
        `Nearly every promise a system makes belongs to one of two kinds. [[Safety]] means that something bad never happens. [[Liveness]] means that something good happens at some point.

The difference is practical. If you’re not sure, you can keep a safety promise by doing nothing at all. A liveness promise is the opposite: doing nothing breaks it. That’s why these two pull in different directions as soon as a line is cut.`,
        choose(
          'Two programs never steer one mirror|Every picture reaches the archive|A catalog number is never given out twice|After a cut, the line is used again',
          [
            '{} is **safety**. If in doubt, nobody steers, and the promise is kept.',
            '{} is **liveness**. “Not yet” is allowed. “Never” isn’t.',
            '{} is **safety**. One single duplicate, and it’s broken forever. You can’t make it good again later.',
            '{} is **liveness**. It says nothing about when. If you need a time, you have to add one.',
          ],
        ),
      ),
    ],
    [
      page(
        'When the line is cut, you choose',
        `A line fails between Andes and Palma. Both computers are fine, only they can’t talk. Now a request comes in, and there are only two honest answers. You can refuse until you’ve asked the other side. Or you can go ahead with what you know and accept that the two sides may drift apart.

This is known as the [[CAP theorem]], and it sounds like a choice you make once for the whole system. In practice, you make it for each kind of data. Commands wait, alerts go out.`,
        compare(
          ':lock: Wait=Nothing wrong can happen. But nothing happens at all until the line is back.',
          ':send: Go ahead=Everyone can keep working. Later, somebody has to put two stories back together.',
          ladder('You|Andes|Palma', '0>1:0:20:move to Vega|1>2x:20:45:may I?|1>0:80:100:sorry, not now'),
          ladder('You|Andes|Palma', '0>1:0:20:new comment|1>2x:20:45:copy|1>0:30:50:saved'),
        ),
      ),
      page(
        'A promise that a program can check',
        `Vague promises can’t be kept. So write them in a way that lets a program decide after every step whether they still hold. That’s called an [[invariant]]: it’s true before, it’s true after, and it’s never false in between.

This program plays an evening with the mirror. The check runs after each step. It doesn’t know how the rest works, and that’s the point: it’s allowed to be suspicious.`,
        python(
          `steering = set()             # who moves the mirror right now

def invariant():
    return len(steering) <= 1   # never two at a time

evening = ["Andes takes", "Andes gives back", "Palma takes",
           "Andes takes", "Palma gives back"]
careful = False              # try True

for step in evening:
    who, what = step.split(" ", 1)
    if what == "takes" and not (careful and steering):
        steering.add(who)
    elif what == "gives back":
        steering.discard(who)
    print(step, "->", "fine" if invariant() else "BROKEN", steering)`,
          'Let a program take the mirror only if nobody has it. Set `careful` to `True`.',
          'careful = False ~> careful = True',
          '/^(?![^]*BROKEN)/',
        ),
      ),
    ],
    [
      page(
        'Few promises, and kept',
        `By the evening, there are five sentences on the whiteboard, and not fifty. Everybody can say them by heart. That’s more valuable than it sounds, because later, when a design gets complicated, you hold it against these five sentences and ask: does it still keep them, even if a computer dies in the middle?

What isn’t on the list matters just as much. Nobody has promised that comments appear at once. You’ll be glad about that freedom.`,
        code(
          `1  One mirror, one program that steers it.
2  A picture that was reported as saved is never lost.
3  An alert goes out within 60 seconds.
4  A catalog number belongs to one thing, forever.
5  Every picture is in the archive by the next evening.

Not promised: comments, statistics, the sky map.`,
          [0, 1, 3],
          'Safety is highlighted. The other two say when something good happens',
        ),
      ),
    ],
  ),
  2016: lesson(
    [
      page(
        'Four numbers and a multiplication',
        `How much is it, actually? Nobody at Night Watch can tell you, but everyone knows a piece. Kai counts about 1,000 pictures a night. A picture has 4 GB. There are five sites, and about 300 nights a year are clear.

You multiply, and in twenty seconds you know what kind of problem you have. This is a [[back-of-the-envelope calculation]]. It doesn’t have to be right. It has to tell you whether you need one disk, one rack or one building.`,
        formula('1,000:pictures|×:|4 GB:each|×:|5:sites|=:|20 TB:a night|≈:|6 PB:a year'),
      ),
      page(
        'What fits through a line?',
        `Two units are waiting to trip you up. Disks are measured in bytes, and lines in bits. A byte has 8 bits, so a line with 1 Gbit/s moves 125 MB in a second. That’s 450 GB in an hour.

Keep in mind that a line is never all yours. If you plan with 80 percent of it, you’ll be right more often.`,
        dial(
          'Line in Gbit/s',
          '0.1|*1|10|100',
          (n) =>
            `A line with {} Gbit/s moves about **${n < 1 ? '360 GB' : n * 3.6 + ' TB'}** in a night of ten hours. ${
              n < 1
                ? 'One mountain needs 4 TB. That’s not even a tenth of it.'
                : n < 10
                  ? 'One mountain needs 4 TB. That’s close, and it isn’t enough.'
                  : n < 100
                    ? 'All five mountains together need 20 TB, so there’s room left.'
                    : 'That’s more than Night Watch produces in two weeks.'
            }`,
          (n) =>
            columns(
              `Fits through:${Math.min(40, +(n * 3.6).toFixed(1))}|One mountain:4|All five:20`,
              ' TB',
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'A day has a hundred thousand seconds',
        `Well, 86,400. But 100,000 is easier to divide by, and for a rough number it’s close enough. So ten million flashes a day are about a hundred per second. That sounds tame.

Only, they don’t come evenly. The telescopes see something only at night, and when the Milky Way rises, there are ten times as many. The average pays the bill, but it’s the peak that brings you down. Always ask for both.`,
        table(
          'Per day,Per second,In a peak/100 thousand,1,10/1 million,10,100/10 million,100,1000/1 billion,10 000,100 000',
        ),
      ),
      page(
        'Let the computer do the napkin',
        `On paper, you calculate once. As a small program, you can ask questions: what if there’s a sixth mountain? What if the camera gets sharper? Then you see which of your numbers matters, and which one you’ve been arguing about for no reason.

Flashes come from ten hours of night, and the peak is ten times the average.`,
        python(
          `sites = 5
pictures = 1000        # per site and night
flashes = 2000         # per picture, try 4000

flashes_per_night = sites * pictures * flashes
night = 10 * 3600      # seconds

average = flashes_per_night / night
peak = average * 10
print(f"{flashes_per_night:,} flashes a night")
print(f"{average:,.0f} per second on average")
print(f"{peak:,.0f} per second when the Milky Way rises")

one_worker = 200       # flashes per second
print("workers needed:", -(-int(peak) // one_worker))`,
          'A sharper camera sees twice as much. Set `flashes` to `4000`.',
          'flashes = 2000  ~> flashes = 4000 ',
          'workers needed: 28',
        ),
      ),
    ],
    [
      page(
        'Say how sure you are',
        `“20 TB a night” sounds as if somebody had measured it. Nobody has. So write down three numbers for each guess: what it is if you’re lucky, what you believe, and what it is if you’re not.

If all three lead to the same design, you can stop calculating. If the high one would need a different design, then you’ve found the question to answer first. It’s often a phone call. Kai knows exactly how often it’s cloudy.`,
        hills('Lucky:2:0.8|Expected:4.5:1.1|Unlucky:7.6:1', '10 TB|40 TB', 6),
      ),
    ],
  ),
  2017: lesson(
    [
      page(
        'Seventy years, or every day',
        `In a large data center, about 1.4 percent of all hard disks fail per year. If you own a single one, you might wait 70 years for that. It would be bad luck.

Now buy more. With 1,000 disks, one fails about every 26 days. With 26,000, it’s one a day. Nothing has changed about the disk. It’s just that bad luck, multiplied often enough, turns into a schedule. Backblaze, a storage company, has published this number for more than ten years.`,
        columns(
          '1 disk:0.014|100:1.4|1,000:14|5,000:70|10,000:140|26,000:364',
          '',
          'Dead disks per year, at 1.4 percent',
        ),
      ),
      page(
        'What breaks, and for how long?',
        `Disks are only the beginning. Everything between them fails as well, and the larger the thing, the rarer and the worse. Tap through a building from the inside out. The times are rough, but the order is what counts.

For each layer, there’s one question: if this is gone, do we still have everything?`,
        parts(
          'nest',
          'The city=Once in many years, for days. An earthquake, a flood, a cut sea cable.|The building=Every few years, for hours. Power, cooling, or a mistake that hits everything at once.|A rack=Now and then, for an hour. A switch or a power supply dies, and 40 servers are gone together.|A server=All the time, for minutes. Most of the time, it’s only a restart.|A program=Every day, for seconds. It crashes, gets updated or is out of memory.',
        ),
      ),
    ],
    [
      page(
        'Dead is the friendly case',
        `If a computer is dead, at least it’s clear. The mean ones are those that are only half broken. A disk that takes two seconds for each read. A network card that drops every tenth packet. A server that says “I’m fine” to the monitoring and an error to everybody else.

That’s called a [[gray failure]]. The rest of the system waits for it politely, and one slow machine can hold up a hundred quick ones. So plan for slow as well as for gone.`,
        tiles(
          ':x: Gone=It doesn’t answer anymore. You notice, and you use another one.|:loop: Back again=It restarts and has forgotten what was only in memory.|:clock: Slow=It answers, but a hundred times too late. Everyone waits.|:cloud: Cut off=It’s fine, and so are you. Only the line between you isn’t.|:eye: Wrong=It answers quickly, and the answer is garbage.',
        ),
      ),
      page(
        'Bad luck likes company',
        `Two copies on two disks: both would have to die at the same time, and that’s almost impossible. This is only true if they have nothing to do with each other. If both of them hang on the same power strip, it takes one stumble over the cable.

The program rolls dice for 100,000 years. Once with both copies in the same rack, and once in two.`,
        python(
          `import random
random.seed(4)
years = 100_000
disk_dies = 0.0005       # in one hour that matters
rack_dies = 0.002        # takes everything in it along
same_rack = True         # try False

lost = 0
for _ in range(years):
    first_rack = random.random() < rack_dies
    second_rack = (first_rack if same_rack
                   else random.random() < rack_dies)
    first = first_rack or random.random() < disk_dies
    second = second_rack or random.random() < disk_dies
    if first and second:
        lost += 1
print("both copies gone:", lost, "times")`,
          'Put the second copy into another rack. Set `same_rack` to `False`.',
          'same_rack = True ~> same_rack = False',
          '/gone: \\d times/',
        ),
      ),
    ],
    [
      page(
        'Write down what you’re ready for',
        `“It must survive failures” isn’t a plan. Which ones, and how many at once? A design is made for a certain amount of trouble, and it’s fair to say so. That’s its [[fault model]].

For Night Watch, you write it on half a page. It also says what you’re *not* ready for. If two sites burn down in the same week, some pictures are lost. Nobody likes reading this, but it’s better to read it now.`,
        code(
          `We keep working, and lose nothing, if
  one server is dead, slow or restarting
  one whole rack is dark
  the line is cut for up to two nights

We lose nothing, but may stop, if
  a whole site is gone

We have no plan for
  two sites gone at the same time
  a program that writes wrong data for weeks`,
          [],
          'A fault model fits on half a page',
        ),
      ),
    ],
  ),
  2018: lesson(
    [
      page(
        'Light needs its time, too',
        `A signal in glass fiber covers about 200 kilometers in a millisecond. From Andes to Palma, that’s 8,600 kilometers. There and back takes 86 ms, and no money in the world will change that. Real cables take detours, so it’s even more.

So 86 ms is what a single question costs. If a computer asks another one twenty times before it’s done, almost two seconds are gone, and both of them have hardly done anything.`,
        atlas('Andes>Palma:86 ms|Cape>Palma:79 ms|Cape>Alice:106 ms|Hilo>Palma:130 ms'),
      ),
      page(
        'Next door and around the world',
        `It helps to have a feeling for distances. Inside a rack, a question and its answer take about a tenth of a millisecond. Between two buildings in the same city, it’s about one. After that, geography takes over.

So “it’s just one more call” can mean two very different things. Next door, you can ask a thousand times without anyone noticing.`,
        race(
          'Same rack:0.1|Same city:1|Andes and Palma:86|Cape and Hilo:186',
          'ms',
          'One question and its answer. Cape and Hilo are almost on opposite sides of the Earth.',
        ),
      ),
    ],
    [
      page(
        'Count the trips, not the servers',
        `When something’s slow over a long distance, it’s rarely the computer. It’s the number of [[round trips|round trip]]. Look at these two programs. Both send the same three entries to Palma.

The one on the left waits for each answer before it sends the next one. The one on the right puts all three into one message. Same servers, same line, a third of the time. When you look at a design, go through it with a pencil and count: how often does it have to cross the ocean before somebody sees “saved”?`,
        compare(
          'One by one=Three trips of 86 ms.',
          'All at once=One trip of 86 ms.',
          ladder(
            'Andes|Palma',
            '0>1:0:43:first|1>0:43:86:ok|0>1:86:129:second|1>0:129:172:ok|0>1:172:215:third|1>0:215:258:ok',
          ),
          ladder('Andes|Palma', '0>1:0:43:all three|1>0:43:86:ok', '0:258: '),
        ),
      ),
      page(
        'Ask them all together',
        `Sometimes you need several answers, for example from Palma, Cape and Hilo. Then you can still save time. If the questions don’t depend on each other, send them all at the same moment. You only wait for the slowest one, and no longer for the sum.

In this program, Andes asks one after another. The picture shows how the arrows form a staircase.`,
        cluster(
          `class Site(Node):
    def start(self):
        self.missing = [n for n in self.others]

    def ask(self, one_by_one):
        if one_by_one:
            self.send(self.missing[0], "question")
        else:
            self.tell("question")          # to everyone at once

    def on_question(self, sender):
        self.send(sender, "answer")

    def on_answer(self, sender):
        self.missing.remove(sender)
        if not self.missing:
            print("All answers after", self.clock(), "ms")
        elif one_by_one:
            self.ask(True)

one_by_one = True                          # try False
machines(Site, "Andes Palma Cape Hilo")`,
          'Let Andes ask all three at once. Set `one_by_one` to `False`.',
          'one_by_one = True ~> one_by_one = False',
          'All answers after 106 ms',
          `def scene():
    delay(43, way="Andes-Palma")
    delay(42, way="Andes-Cape")
    delay(53, way="Andes-Hilo")
    at(0, "Andes", "ask", one_by_one)`,
        ),
      ),
    ],
    [
      page(
        'Three ways to be quicker',
        `You can’t make light faster, so there are three other ways. Move the data closer to the person who asks. Ask less often. Or answer right away, and do the long trip afterward.

Each of them has a price. Closer means copies, and copies can be old. Less often means collecting, and what you’ve collected is late. Answering first means that you say “saved” before the other side of the world knows about it. Most of the designs in this course are a mix of these three.`,
        tiles(
          ':pin: Closer=A copy in every place. Someone has to keep the copies up to date.|:box: Less often=Ten things in one message. The first one waits for the tenth.|:clock: Afterward=Answer now, send later. If you crash in between, there’s a gap.',
        ),
      ),
    ],
  ),
  2019: lesson(
    [
      page(
        'Eight helpers, one notepad',
        `Eight programs search the pictures for flashes, and there should be one total for all of them. The first idea is always the same: there’s a counter somewhere, and whoever finds something adds one.

With eight helpers, it works. With eighty, they’re all standing in line at the notepad. The searching itself could be spread out wonderfully. The *telling each other* can’t. That’s called [[coordination]], and it’s the reason why twice as many computers so rarely do twice as much.`,
        topo(
          'worker A:0:0|worker B:0:1|worker C:0:2|store Counter:1:1*|worker D:2:0|worker E:2:1|worker F:2:2',
          'A>Counter*|B>Counter*|C>Counter*|D>Counter*|E>Counter*|F>Counter*',
        ),
      ),
      page(
        'Count alone, meet rarely',
        `The cure is almost embarrassingly simple. Every helper counts in its own head and hands in a subtotal from time to time. The result is the same. Only the number on the wall is a little behind.

Suppose each helper finds 1,000 flashes per second. How often should it report?`,
        dial(
          'Flashes in one report',
          '1|10|*100|1000|10000',
          (n) =>
            `With {} in one report, 80 helpers send **${n0(80000 / n)}** messages a second, and the total is up to **${
              n < 1000 ? n + ' ms' : n / 1000 + ' s'
            }** old.`,
          (n) =>
            columns(`Messages:${Math.round(80000 / n)}|One counter can read:5000`, '', 'Per second'),
        ),
      ),
    ],
    [
      page(
        'Does the order matter?',
        `Counting alone only works because it doesn’t matter in what order the subtotals come in. 3 + 5 is the same as 5 + 3. The largest of all values is the largest of the largest, too. And two lists of names can be thrown together in any order.

There are questions, though, where the order is everything. “Who came first?” or “Is there still one left?” can’t be answered by halves. For these, somebody has to decide, and everyone has to go there.`,
        table(
          'Question,Alone and then together?,Why/How many?,yes,sums can be added/What’s the brightest?,yes,the largest of the largest/Which stars?,yes,sets can be merged/What’s the average?,with a trick,keep sum and count/Who was first?,no,needs an order/Is one left?,no,needs one counter',
        ),
      ),
      page(
        'The average of averages is wrong',
        `Here’s the trick from the table. Three sites have measured how bright a star is, and each one sends its average. If you take the average of these three, the result is wrong, because Hilo has measured only twice and Andes a hundred times.

Don’t send the finished answer. Send what you need to finish it later. Many clever data structures do nothing else: they keep a small state that can be merged in any order.`,
        python(
          `andes = [5] * 100            # a hundred clear measurements
palma = [6] * 40
hilo = [20] * 2              # two bad ones, through clouds
sites = [andes, palma, hilo]

keep_counts = False          # try True

if keep_counts:
    parts = [(sum(s), len(s)) for s in sites]   # can be merged
    total = sum(p[0] for p in parts)
    count = sum(p[1] for p in parts)
    print("brightness", round(total / count, 2))
else:
    averages = [sum(s) / len(s) for s in sites]
    print("brightness", round(sum(averages) / 3, 2))

everything = andes + palma + hilo
print("correct:  ", round(sum(everything) / len(everything), 2))`,
          'Send sums and counts in place of averages. Set `keep_counts` to `True`.',
          'keep_counts = False ~> keep_counts = True',
          '/brightness 5\\.49\\s+correct: +5\\.49/',
        ),
      ),
    ],
    [
      page(
        'Where talking is worth it',
        `So a good design doesn’t avoid every conversation. It pushes them to the few places that need them. In Night Watch, tens of thousands of flashes a second are counted, sorted and stored without anybody asking anybody. And when it comes to who’s allowed to move the telescope, everyone waits for one answer.

That happens twice an hour. For something that happens twice an hour, you can afford a very slow and very careful conversation.`,
        lengths(
          'Flashes found:2800|Counts sent:30|Who steers?:1',
          '',
          'What happens in ten seconds at the peak. Only the shortest bar needs everybody to agree',
        ),
      ),
    ],
  ),
  2020: lesson(
    [
      page(
        '“Why on earth is this here?”',
        `Three years from now, somebody will find the second disk on the mountain. It costs money, nobody uses it, and there’s no comment. So they’ll remove it. Four months later, a disk dies at 22:40, and with it a supernova.

The disk was a good decision. Only the reason got lost. Code shows *what* a system does. It almost never says why, and never what else you’ve tried. So write that down, at the time when you still know it.`,
        story(
          'Today=You add a second disk, because a clear night never comes back.|In 2 years=You work somewhere else.|In 3 years=Someone tidies up and saves $100 a month.|4 months later=At 22:40, a disk dies.',
        ),
      ),
      page(
        'One page, six lines',
        `This page is called an [[ADR]], an architecture decision record. It’s a text file next to the code, about one page long. You don’t write it for your boss. You write it for the person who’ll be angry with you in three years.

The most valuable part is at the end. It says what would have to change for the decision to be wrong.`,
        parts(
          'stack',
          'Title=“0004: Every mountain keeps two copies until Palma has confirmed.” A number and a full sentence.|Situation=The line is cut four times a year, and disks fail. What’s true today, with numbers.|Decision=Two disks, and a picture is only deleted when Palma has checked it.|What we didn’t take=One disk and a faster line. It doesn’t help while the line is cut.|What it costs=$100 a month per mountain, and one more thing that can break.|When to look again=If the line fails less than once a year, or if a night is larger than 20 TB.',
        ),
      ),
    ],
    [
      page(
        'The road not taken',
        `Why write about ideas you’ve thrown out? Because they come back. Every new colleague will suggest the faster line, and with good reason. If the record already says why it wasn’t taken, the conversation gets short and interesting: is the reason still true?

And sometimes, it isn’t. Then the old page is the quickest way to a better decision. You don’t erase it, though. You write a new one that says “replaces 0004”, so the history stays readable.`,
        table(
          'Option,Lost at 22:40,Lost in a cut,Per month/One disk,29 pictures,nothing,$100/One disk + fast line,3 pictures,nothing,$1600/Two disks,nothing,nothing,$200',
        ),
      ),
      page(
        'A reason you can test',
        `“Because it’s modern” isn’t a reason, and neither is “because it’s best practice”. A good reason names something that could turn out to be false. Then you can go and look, now or in three years.

Try the four sentences.`,
        choose(
          'because everybody uses it|because it scales|because the line is cut four times a year|because three teams read the same data',
          [
            'We take it {}. **Nobody can check that.** And if it’s true, it still says nothing about us.',
            'We take it {}. **Up to what?** And how much do we have? A number is missing.',
            'We take it {}. **Good.** You can look it up, and when it changes, you know which decision to reread.',
            'We take it {}. **Good.** If two of the teams disappear one day, somebody will ask whether it’s still worth it.',
          ],
        ),
      ),
    ],
    [
      page(
        'Doors that open both ways',
        `Not everything needs a page. Ask one question first: can we go back? Which color the sky map has, how large a cache is, which library reads the settings: walk through, take a look, and turn around if you don’t like it. Such decisions should take minutes.

Others close behind you. What a catalog number looks like, who owns which data, in what form pictures are kept for fifty years. For these, take a week, write the page, and ask somebody who’s against it.`,
        compare(
          ':loop: Back and forth=The size of a cache, how many workers, the name of a service. Decide quickly, watch, correct.',
          ':lock: One way=Catalog numbers, file formats, who may write what. Decide slowly, and in writing.',
        ),
      ),
    ],
  ),
  2021: lesson(
    [
      page(
        'What it should do on the first night',
        `In six weeks, Andes begins. Pilar has written down what’s needed, and this time there are numbers in it. You read it twice and underline what counts.

Two of the sentences pull against each other. If alerts have to be out after a minute even while the line is cut, then the mountain can’t wait for Palma. It has to be able to find flashes alone. That single sentence decides more than all the others together.`,
        code(
          `Camera    1,000 pictures a night, 4 GB each
Alerts    out within 60 s, even without a line
Pictures  nothing may ever be lost
Archive   in Palma by the next evening
Line      1 Gbit/s, cut four times a year
Money     at most $3,800 a month`,
          [1, 2],
        ),
      ),
      page(
        'From a wish to a box',
        `Now go through it one wish at a time, and add something only if there’s a wish behind it. That sounds obvious. Most designs grow the other way around: first there are twelve boxes, and afterward somebody looks for reasons.`,
        walk(
          'Just the camera and Palma=The simplest thing that could work. But if the line is cut, the camera has to stop.|A disk on the mountain=Now pictures can wait. Six hours of room are enough for almost every cut.|A second disk=“Nothing may ever be lost.” The first one can die before the pictures have left.|Finding flashes up there=“Out within 60 seconds, even without a line.” So the search moves to the mountain.|A satellite phone=An alert has 80 KB. That fits through the thinnest line in the world.',
          (i) =>
            topo(
              [
                'dome Camera:0:0*|chunks Palma:3:0',
                'dome Camera:0:0|disk Disk:1:0*|chunks Palma:3:0',
                'dome Camera:0:0|disk Disk:1:0|disk Twin:1:1*|chunks Palma:3:0',
                'dome Camera:0:0|disk Disk:1:0|disk Twin:1:1|worker Finder:0:1*|chunks Palma:3:0',
                'dome Camera:0:0|disk Disk:1:0|disk Twin:1:1|worker Finder:0:1|satellite Alerts:3:1*|chunks Palma:3:0',
              ][i],
              [
                'Camera>Palma:1 Gbit/s',
                'Camera>Disk|Disk>Palma:1 Gbit/s',
                'Camera>Disk|Disk-Twin|Disk>Palma:1 Gbit/s',
                'Camera>Disk|Disk-Twin|Camera>Finder|Disk>Palma:1 Gbit/s',
                'Camera>Disk|Disk-Twin|Camera>Finder|Twin>Alerts:80 KB|Disk>Palma:1 Gbit/s',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Read it backward',
        `You have a drawing. Now comes the part that most people skip. Go to each box and each line and cross it out. What happens to the five promises?

Cross out the first disk: the second one takes over, and nothing’s lost. Cross out the line: pictures wait, alerts leave by satellite. Cross out the finder: now it’s getting uncomfortable, because there’s only one. Alerts would be late, but no picture is lost, and Palma can search later. You write exactly that into the plan. A hole that’s known is a decision. A hole that’s unknown is an accident.`,
        table(
          'Gone,Pictures,Alerts/One disk,safe,in time/The line,wait up to 6 h,by satellite/The finder,safe,late!!/The satellite,safe,by the line/The whole mountain,only what’s in Palma!!,none!!',
        ),
      ),
      page(
        'How much room does the night need?',
        `Six hours of room, says the plan. Is that enough? The line is busy anyway, so after a cut it has to carry the new pictures *and* the ones that waited. This program goes through the night hour by hour.

What surprises most people: the backlog doesn’t disappear when the line comes back. It only stops growing.`,
        python(
          `taken = 0.4            # TB per hour, from 20:00 to 06:00
line = 0.36            # TB per hour that really get through
cut = range(5, 8)      # try range(1, 10)
room = 2.4             # TB on the mountain

waiting, worst = 0, 0
for hour in range(24):
    if hour < 10:
        waiting += taken
    if hour not in cut:
        waiting -= min(line, waiting)
    worst = max(worst, waiting)
    if waiting == 0 and hour >= 10:
        print("empty after", hour + 1, "hours")
        break
print("most at once:", round(worst, 2), "TB")
print("fits" if worst <= room else "THE CAMERA STOPS")`,
          'What if the line is gone for nine hours? Set `cut` to `range(1, 10)`.',
          'cut = range(5, 8)  ~> cut = range(1, 10) ',
          'THE CAMERA STOPS',
        ),
      ),
    ],
    [
      page(
        'What goes with you from this unit',
        `Your plan has two pages. The first one holds the drawing. The second one holds the promises, the numbers, what may break, and why the second disk is there. In an interview, these are the first ten minutes. At work, they’re the first two weeks.

And one more thing you’ll need again: everything you’ve drawn today was there for a reason that somebody had said out loud.`,
        cheat(
          'Before the first box',
          'Do we need it? It doesn’t fit, it mustn’t stop, or it’s far apart|Promises: What must never happen, and what must happen sometime|Numbers: Per night, per second, and in the peak|Failures: Which ones we survive, and which ones we don’t|Distance: Count the round trips|Talking: Count alone, meet rarely|Reasons: One page for every door that closes behind you',
        ),
      ),
    ],
  ),
}
