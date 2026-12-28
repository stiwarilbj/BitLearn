import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lengths,
  lesson,
  logs,
  page,
  parts,
  race,
  racks,
  shifts,
  steps,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  2062: lesson(
    [
      page(
        'How many stars got brighter?',
        `It sounds like a small question. But to answer it, you have to look at every picture of last night, and that’s 20 TB. A fast computer reads one gigabyte a second. It would be busy for five and a half hours.

With a hundred computers, it would be three minutes. So the question isn’t how to make one of them faster. It’s how a hundred of them can work on the same thing without getting in each other’s way.`,
        race(
          '1 computer:333|10 computers:33|100 computers:3.3',
          'min',
          '20 TB, each one reads 1 GB a second',
        ),
      ),
      page(
        'Who should travel?',
        `The obvious way: a hundred computers fetch their share from the store. Then 20 TB rush through the network at the same time, and the lines between the racks are full. The computers are waiting for data.

Turn it around. The program has ten megabytes, and the pictures have twenty million of them. The servers that hold the chunks also have processors, which are mostly bored. So send the program there. That’s called [[data locality]].`,
        flip(
          'Fetch the pictures=20 TB go through the network, all of them at once.',
          'Send the program=A few MB go out, and a few small results come back.',
          topo(
            'chunks Disks 1:0:0|chunks Disks 2:0:1|server Computer:1.5:0.5*',
            'Disks 1>Computer:10 TB*|Disks 2>Computer:10 TB*',
          ),
          topo(
            'chunks Disks 1:0:0*|chunks Disks 2:0:1*|server Computer:1.5:0.5',
            'Computer>Disks 1:10 MB|Computer>Disks 2:10 MB',
          ),
        ),
      ),
    ],
    [
      page(
        'Three chances for every chunk',
        `What if exactly the server with the right chunk is busy? Luckily, each chunk exists three times. So there are three machines on which the task could run without fetching anything.

And if all three are busy, it pays to wait for a few seconds. One of them will soon be done with its current task, and fetching the chunk through a full network would take longer.`,
        racks(
          'Rack 1=S1:mira!,S2:vega|Rack 2=S3:mira+,S4:naos|Rack 3=S5:mira,S6:izar',
          'S1 is busy. But S3 has mira, too, and is free',
        ),
      ),
      page(
        'Small results travel light',
        `The trick only works if the answer is smaller than the data. For “how many?”, it’s a single number from each server. For “which are the hundred brightest?”, it’s a hundred lines.

But for “sort all the pictures”, everything has to move somewhere in the end. So before you start, ask yourself how much is left after the first step. That number decides whether it’ll be quick.`,
        choose('How many flashes?|The 100 brightest|Join with the weather|Sort everything', [
          '{}: each server sends **one number**. Almost nothing travels.',
          '{}: each server sends its own 100. A few KB in all.',
          '{}: the weather is small. **Send it to everyone**, and nothing else has to move.',
          '{}: everything moves once. **20 TB**, and there’s no way around it.',
        ]),
      ),
    ],
    [
      page(
        'Is it still true today?',
        `Networks have become faster than disks used to be. In a modern data center, many companies keep storage and computers apart, on purpose. Then they can buy more of one without the other, and switch the computers off at night.

The rule has only become softer: don’t move what you don’t need. Filter where the data is, and only send what’s left. If you do that, it matters much less where the computers stand.`,
        compare(
          ':home: In the same box=Nothing travels. But you always buy disks and processors together.',
          ':cut: Apart=You pay for computers only while you use them. The store has to filter first.',
        ),
      ),
    ],
  ),
  2063: lesson(
    [
      page(
        'Two small functions',
        `In 2004, two engineers at Google described a way to use a thousand machines without thinking about a thousand machines. You write two small functions. The system does everything else: spreading, sending, starting again.

The first one, *map*, looks at one flash and writes a note: a key and a value. The second one, *reduce*, gets all the notes with the same key and turns them into one answer. That’s [[MapReduce]].`,
        code(
          `map(flash):
    write(flash.kind, 1)

reduce(kind, ones):
    write(kind, sum(ones))`,
          [1, 4],
          'Count the flashes of each kind. That’s all you have to write',
        ),
      ),
      page(
        'The big move in the middle',
        `Between the two functions, something large happens, and you don’t see it in the code. All notes with the key “nova” have to end up on the same machine. So every machine sends something to every other one. This is the [[shuffle]].

Map runs without any network, and so does reduce. The shuffle in between is where nearly all jobs lose their time. If a job is slow, look there first.`,
        topo(
          'server Map 1:0:0|server Map 2:0:1|server Map 3:0:2|server nova:2:0.5*|server comet:2:1.5*',
          'Map 1>nova|Map 1>comet|Map 2>nova|Map 2>comet|Map 3>nova|Map 3>comet',
        ),
      ),
    ],
    [
      page(
        'Run it yourself',
        `All of it fits on one screen. The program runs map for every flash, sorts the notes into piles, and runs reduce for every pile. On a thousand machines, exactly the same thing happens, just in many places at once.

Change the key, and you get the answer to a different question. The rest stays as it is.`,
        python(
          `flashes = [("andes", "nova"), ("andes", "comet"),
           ("cape", "nova"), ("cape", "flare"),
           ("hilo", "flare"), ("palma", "nova")]

def mapper(site, kind):
    return (site, 1)              # try (kind, 1)

def reducer(key, values):
    return key, sum(values)

notes = [mapper(*f) for f in flashes]      # map

piles = {}                                 # shuffle
for key, value in notes:
    piles.setdefault(key, []).append(value)
print(piles)

for key in sorted(piles):                  # reduce
    print(*reducer(key, piles[key]))`,
          'Count by kind of flash. Let `mapper` return `(kind, 1)`.',
          'return (site, 1)              # try (kind, 1) ~> return (kind, 1) ',
          'comet 1\nflare 2\nnova 3',
        ),
      ),
      page(
        'Add up before you leave',
        `If a machine has found the kind “nova” five thousand times, it doesn’t have to send five thousand ones. It adds them up at home and sends a single note: nova, 5000.

That works for everything that can be done in parts: sums, counts, the largest, the smallest. It doesn’t work directly for the average. The average of two averages is wrong if the groups aren’t equally large. So send the sum *and* the count.`,
        table(
          'What you want|Each machine sends|Then\nsum|its sum|add up\nlargest|its largest|the largest of these\naverage|its average!!|wrong!\naverage|sum and count|divide at the end',
        ),
      ),
    ],
    [
      page(
        'One after the other',
        `Real questions often take several rounds: first count by star, then find the ten brightest, then join them with their names. In the first systems, each round wrote its result to the disks and the next one read it again.

Later systems, such as Spark, keep the results between two rounds in memory and plan all the rounds together. Map, shuffle and reduce are still in there. You just don’t see them anymore.`,
        steps(
          'Map: flash → star, 1|Shuffle by star|Reduce: count|Map: star → its count|Shuffle into one pile|Reduce: keep the ten largest',
        ),
      ),
    ],
  ),
  2064: lesson(
    [
      page(
        '99 percent done',
        `The bar runs quickly to 99 percent, and then nothing happens for a very long time. You’ve probably seen that before. Of a thousand tasks, 999 are finished, and all the machines are waiting for a single one.

This one runs on a computer whose disk is dying. It isn’t dead, or somebody would have noticed. It’s just ten times slower than all the others. That’s a [[straggler]].`,
        shifts(
          'Machine 1:0-6 works|Machine 2:0-6 works|Machine 3:0-6 works|Machine 4:0-19! still at it|Machine 5:0-6 works',
          'min',
          '6 99%',
          'The whole job takes as long as its slowest task',
        ),
      ),
      page(
        'The more machines, the more certain',
        `Suppose each machine has a bad day only once in a hundred times. If you use one machine, that’s nothing to worry about. If you use a hundred, the chance that *at least one* of them has a bad day is 63 percent. With a thousand, it’s practically certain.

So you can’t avoid stragglers by buying better machines. You have to plan for them.`,
        dial(
          'Machines',
          '1|10|*100|1000',
          (n) =>
            `With {} ${n === 1 ? 'machine' : 'machines'}, somebody has a bad day in **${n === 1 ? '1' : n === 10 ? '10' : n === 100 ? '63' : '99.99'}** of 100 jobs.`,
          (n) =>
            columns(`Jobs with a straggler:${n === 1 ? 1 : n === 10 ? 10 : n === 100 ? 63 : 100}`, '%'),
        ),
      ),
    ],
    [
      page(
        'Do it twice',
        `The idea is so simple that it sounds like cheating. When nearly everything is done and machines are standing around, let one of them do the last tasks *again*. Whoever is finished first wins, and the other one is stopped.

You waste a few percent of work. In Google’s experiments, a large sorting job took 44 percent longer without this trick. These are called [[backup tasks|backup task]].`,
        shifts(
          'Machine 1:0-6 works;6-9* task 4 again|Machine 4:0-9? still at it',
          'min',
          '9 done',
          'Machine 1 needed three minutes for it. Machine 4 is told to stop',
        ),
      ),
      page(
        'Cut it smaller',
        `The second remedy works even earlier. If each machine gets exactly one large piece, the slow one holds up everybody. If there are twenty small pieces for each machine, whoever is quick simply takes the next one from the pile. The slow one ends up doing two or three of them.

Not too small, though. Each task has to be started, and that takes a moment as well. A task should run for a few minutes, not for a few seconds.`,
        compare(
          ':box: One big piece each=The slowest decides when everybody goes home.',
          ':cut: Many small ones=The quick ones help the slow one, without even knowing it.',
          columns('M1:20|M2:20|M3:20|M4, slow:100', ' min'),
          columns('M1:24|M2:24|M3:24|M4, slow:25', ' min'),
        ),
      ),
    ],
    [
      page(
        'When twice would be wrong',
        `Doing a task twice is only allowed if twice does no harm. A task that reads pictures and writes a table can run as often as it likes. A task that sends an email can’t.

So all the work in the middle is without consequences, and everything that has an effect on the outside world comes at the end, once, in one place. How to get there is what the next lesson is about.`,
        parts(
          'row',
          ':check: Fine to repeat=Read, compute, write a file with a fixed name.|:x: Not like this=Send mail, move a mirror, add 1 to a counter.|:flag: So=Collect first. Send once, at the very end.',
        ),
      ),
    ],
  ),
  2065: lesson(
    [
      page(
        'Something’s always breaking',
        `A job runs for six hours on a thousand machines. One of them will certainly break down in that time. If you had to start all over again each time, you’d never be done.

So only the lost tasks run again. But one of them may have been half finished, or even completely finished, and only the message about it got lost. The system can’t tell the difference. It simply starts the task again.`,
        logs(
          'Tasks:1+ 2+ 3! 4+ 5+ 6 7 8',
          'Task 3 has disappeared. All the others can stay as they are',
        ),
      ),
      page(
        'Half a result is worse than none',
        `Task 3 had written half of its file when it died. The new attempt appends its result to it. Now half of the lines are there twice.

The remedy is the sign that you know from the last unit. Each attempt writes into its own temporary file. Only when it’s complete is it renamed, in one step, to its final name. If two attempts get there, the second one replaces the first with the same content.`,
        walk(
          ':disk: Try 1=Writes into part-3.try-1, and dies halfway.|:loop: Try 2=Writes into part-3.try-2, from the beginning.|:check: Complete=The file is whole, and the checksum is right.|:pin: Rename=part-3.try-2 becomes part-3. From now on, everybody can see it.',
          (i) =>
            code(
              [
                'part-3.try-1    half',
                'part-3.try-1    half\npart-3.try-2    growing',
                'part-3.try-1    half\npart-3.try-2    complete',
                'part-3          complete',
              ][i],
              [i === 0 ? 0 : i === 3 ? 0 : 1],
            ),
        ),
      ),
    ],
    [
      page(
        'Same question, same answer',
        `A task may only be repeated if it gives the same result each time. That’s harder than it looks. If it uses the current time, the second attempt has a different one. If it rolls dice, it gets other numbers. If it asks a web service, the answer may have changed.

Such a function is called [[deterministic]] if it depends on nothing but its input. Tap the troublemakers to see how to tame them.`,
        parts(
          'grid',
          ':clock: The time=Fix it when the job starts, and hand it to every task.|:star: Chance=Use the name of the picture as the start of the dice.|:globe: Web service=Ask once, save the answer, and read the saved one.|:list: Order=Sort first. Files don’t always arrive in the same order.',
        ),
      ),
      page(
        'Recompute instead of copying',
        `There’s a second gift in it. If a task always gives the same result, you don’t have to keep three copies of everything in between. If something’s lost, you just compute it again, because you know the recipe and the ingredients.

Spark remembers exactly this: not the result, but how it came about. It’s called [[lineage]]. Only every now and then, when the recipe gets too long, does it save something in between.`,
        steps(
          'Pictures (safe in the store)|→ flashes|→ flashes by star|A machine dies: its part is gone|→ compute only this part again',
        ),
      ),
    ],
    [
      page(
        'The rule for the whole unit',
        `Put it the other way around, and it becomes a design rule: write each task so that it can be stopped at any moment and started again anywhere, without anybody noticing.

Then a crash is only a delay. You can use cheap computers, you can switch machines off for repairs in the middle of the day, and you can sleep at night. All of this comes from one small habit.`,
        tiles(
          ':shield: Crash=Just a delay.|:scissors: Backup=Two attempts can’t hurt each other.|:umbrella: Cheap machines=May be taken away at any time.|:moon: Your night=Nobody calls because of one dead task.',
        ),
      ),
    ],
  ),
  2066: lesson(
    [
      page(
        'Half the sky is one word',
        `You count flashes by galaxy. Mira, Vega, Rigel: a few hundred each. And then there’s the Milky Way, with half of all the flashes. All notes with the same key go to the same machine. So one machine gets half the work, and seven share the other half.

This is called [[skew]]. It’s not a mistake in the system, the world is just like that. There’s always a star customer, a big city, or a video that everybody wants to see.`,
        columns('M1:8|M2:7|M3:52|M4:6|M5:9|M6:5|M7:7|M8:6', '%', 'Machine 3 got the Milky Way'),
      ),
      page(
        'More machines don’t help',
        `The first reflex: take sixteen machines instead of eight. Then the seven that are already waiting are joined by eight more. The Milky Way is *one* key, and one key can’t be split by adding machines.

You see it in the time as well. The job takes exactly as long as its fullest machine, and that one hasn’t changed.`,
        dial(
          'Machines',
          '4|*8|16|100',
          (n) =>
            `With {} machines, the fullest one still has **52 percent** of the work. The other ${n - 1} are done after ${Math.max(1, Math.round((48 / (n - 1)) * 2))} minutes and wait.`,
          (n) =>
            columns(`The fullest:104|All others:${Math.max(1, Math.round((48 / (n - 1)) * 2))}`, ' min'),
        ),
      ),
    ],
    [
      page(
        'A pinch of salt',
        `So you make many keys out of one. “Milky Way” becomes “Milky Way 1” to “Milky Way 8”, by chance. Now eight machines each get an eighth. At the end, someone adds up these eight sums, and that’s hardly any work.

This is called salting. You only do it for the few heavy keys. For all the others, it would just be extra effort.`,
        walk(
          ':scale: One key=“Milky Way”: 4,200 notes for machine 3.|:cut: Salt it=Each note gets a number from 1 to 8 behind its key, by chance.|:users: Spread=Eight keys, about 525 notes each, on eight machines.|:plus: Once more=Eight small sums become one. That takes no time at all.',
          (i) =>
            columns(
              i < 2
                ? 'M1:0|M2:0|M3:4200|M4:0|M5:0'
                : i === 2
                  ? 'M1:525|M2:525|M3:525|M4:525|M5:525'
                  : 'The end:8',
            ),
        ),
      ),
      page(
        'How do you find the heavy ones?',
        `Often, you know them beforehand. If not, look at a small sample: one of a thousand flashes, chosen by chance. A key that makes up half of the data will also make up about half of the sample.

Good systems do this by themselves today. They measure the piles after the shuffle and cut the largest ones, while the job is running. But it doesn’t always work, and then it’s good to know why a single machine is sweating.`,
        python(
          `from random import choices, seed
from collections import Counter

seed(3)
names = ["Milky Way", "Andromeda", "Mira", "Vega", "Rigel"]
flashes = choices(names, [50, 11, 5, 4, 4], k=100_000)

every = 20_000                    # try 200

sample = Counter(flashes[::every])
total = sum(sample.values())
print("looked at", total, "flashes")
for name, n in sample.most_common():
    share = round(100 * n / total)
    if share > 30:
        print(name, "is heavy: about", share, "percent")`,
          'Five flashes are too few for a reliable guess. Look at every 200th: set `every` to `200`.',
          'every = 20_000  ~> every = 200     ',
          'looked at 500 flashes\nMilky Way is heavy',
        ),
      ),
    ],
    [
      page(
        'The same thing everywhere',
        `You’ve now seen the heavy key three times. In the log, Andes filled one lane. In the key-value store, a single star can overload its server. And here, it’s the Milky Way.

It’s always the same question: *what’s the largest single thing, and can one machine cope with it?* If not, you have to split this one thing, not the whole system.`,
        table(
          'Where|The heavy key|What helps\nLog|Andes|use the star as the key\nStore|a famous star|copies, or a cache in front\nLarge jobs|the Milky Way|salt it\nWebsite|the front page|a cache near the visitors',
        ),
      ),
    ],
  ),
  2067: lesson(
    [
      page(
        'Say what, not how',
        `Elin wants to know which universities use the brightest flashes. Written as a list of steps, it goes: read all flashes, join them with the universities, and keep the brightest. That’s correct, and it takes over a minute.

Written as a *wish*, it’s one sentence in SQL. Then the system may think about the best way by itself. And it finds one that takes about a second.`,
        code(
          `SELECT u.name, count(*)
FROM flashes f JOIN universities u ON f.team = u.id
WHERE f.bright > 9
GROUP BY u.name`,
          [2],
          'Nothing here says what to do first',
        ),
      ),
      page(
        'Throw away early',
        `Only one flash in a hundred is brighter than 9. If you filter at the end, you’ve dragged ninety-nine useless ones through the whole network. If you filter right after reading, they never leave the disk.

This is the oldest and most effective trick of all planners: *push the filter down*, as close to the data as possible. The answer is the same. Only the way there changes.`,
        flip(
          'As written=Read 10 million, join 10 million, and keep 100,000.',
          'As planned=Read 10 million, keep 100,000, and join those.',
          columns('Read:10|Joined:10|Kept:0.1', ' million'),
          columns('Read:10|Kept:0.1|Joined:0.1', ' million'),
        ),
      ),
    ],
    [
      page(
        'Only the columns you need',
        `Each flash has fifty properties: position, color, temperature of the camera. Elin needs two of them. If the data is stored row by row, all fifty have to be read, because they’re lying next to each other.

If it’s stored column by column, you only read these two. In addition, similar things lie next to each other, so they can be squeezed well. Nearly all large analysis systems work this way, and it’s called [[columnar|columnar storage]] storage.`,
        flip(
          'Row by row=To get the brightness, you read everything.',
          'Column by column=Brightness and team are in one piece each. The rest stays where it is.',
          logs(
            'File:id#a bright#d color#a temp#a / id#a bright#d color#a temp#a / id#a bright#d color#a temp#a',
          ),
          logs(
            'id:1#a 2#a 3#a|bright:9.1#d 3.4#d 8.8#d|color:red#a blue#a red#a|temp:-80#a -81#a -80#a',
          ),
        ),
      ),
      page(
        'Send the small one around',
        `Now the two tables have to be joined: millions of flashes, and 48 universities. You could sort both by team and shuffle them, so that matching rows meet. That means moving millions of rows.

Or you send the tiny list of universities to *every* machine. Then each one can join its own flashes at home, and nothing large has to move. The planner decides that by looking at the sizes. So it has to know them.`,
        choose('48 rows|10 million rows|1 billion rows', [
          'If the second table has {}, **send it to everyone**. It’s a few KB.',
          'If the second table has {}, it’s 2 GB for each machine. **It depends** on their memory.',
          'If the second table has {}, both have to be **shuffled**. There’s no shortcut.',
        ]),
      ),
    ],
    [
      page(
        'When the planner is wrong',
        `The planner guesses. It believes that “bright > 9” leaves one percent, because that’s what an old statistic says. If a supernova goes off tonight and it’s suddenly thirty percent, the plan is bad, and the job takes an hour instead of a minute.

So it helps to know how to read a plan. Nearly every system can show it to you, usually with the word EXPLAIN. Look for the step where the real number is far from the guess.`,
        table(
          'Step|Guess|Real\nread flashes|10,000,000|10,000,000\nkeep bright > 9|100,000|3,100,000!!\njoin|100,000|3,100,000',
        ),
      ),
    ],
  ),
  2068: lesson(
    [
      page(
        'Everybody wants the machines',
        `The finder needs computers around the clock. Elin wants to count ten years of flashes, by tomorrow if possible. Kai is testing something with a single small task. And at 22:40, a supernova goes off, and everything else becomes unimportant.

Each team could have its own machines. Then most of them would stand around most of the time. It’s much cheaper to share, and then you need someone who gives them out: a [[scheduler]].`,
        lengths(
          'Finder’s machines, busy:55|Elin’s, busy:12|Kai’s, busy:3|All together, shared:78',
          '%',
          'Shared machines are used much better',
        ),
      ),
      page(
        'It’s like packing a suitcase',
        `Each job says what it needs: so many cores, so much memory. Each machine has a certain amount of both. Now you have to put the jobs onto the machines in such a way that little is left over.

That’s harder than it sounds, because of the *two* sizes. A machine with all its cores in use and half of its memory free is still full. The memory is wasted until a core becomes free.`,
        compare(
          ':x: Badly packed=16 of 16 cores, 28 of 64 GB. 36 GB are of no use to anybody.',
          ':check: Well packed=16 of 16 cores, 64 of 64 GB. Something large and something small, side by side.',
          columns('Cores:100|Memory:44', '%'),
          columns('Cores:100|Memory:100', '%'),
        ),
      ),
    ],
    [
      page(
        'First come, first served?',
        `Elin’s job has a million tasks. If they stand in line first, Kai’s single small one waits until tomorrow. That’s orderly, and nobody would call it fair.

So there’s one line for each team, and the scheduler takes turns. Elin gets everything as long as nobody else wants something. As soon as Kai comes along, Kai gets a share, and Elin’s job runs a little slower. This is called [[fair sharing]].`,
        flip(
          'One line=Kai waits behind a million tasks.',
          'A line for each team=Kai’s next. Elin hardly notices.',
          logs('The line:Elin Elin Elin Elin Elin Elin Kai'),
          logs('Elin:Elin Elin Elin Elin Elin Elin|Kai:Kai'),
        ),
      ),
      page(
        'And if it’s urgent?',
        `A supernova. The finder needs a hundred machines, now. All of them are busy with Elin’s job. Then the scheduler is allowed to stop some of these tasks and give their place to the finder. That’s called preemption.

It works because you’ve learned to write tasks that can be stopped and started again. Elin loses a few minutes, not the whole day. Without this habit, nobody would dare to do it.`,
        shifts(
          'Machine 1:0-7 Elin;7-13* supernova;13-20 Elin|Machine 2:0-7 Elin;7-13* supernova;13-20 Elin|Machine 3:0-20 finder',
          'min',
          '7 it explodes',
          'Two of Elin’s tasks are stopped and run again later',
        ),
      ),
    ],
    [
      page(
        'What people ask for, and what they use',
        `When someone has to say how much memory their job needs, they say 32 GB, to be on the safe side. In reality, it uses 9. Multiply that by a thousand jobs, and two thirds of your machines are reserved for nothing.

So good schedulers look at what’s really used and carefully give out a bit more than there is. The alarm clock for that is memory: if it runs out, the least important task has to go.`,
        columns('Asked for:32|Used on average:9|Used at most:14', ' GB', 'One job over a week'),
      ),
    ],
  ),
  2069: lesson(
    [
      page(
        'Ten years in one weekend',
        `Elin has found a better way to measure brightness. Now all pictures of the last ten years have to be computed again: fifteen million. Each one takes a core about two minutes. The machines are free from Friday, 18:00, to Monday, 06:00. The budget is $10,000.

First, the calculation. It tells you what kind of problem you have.`,
        code(
          `pictures     15,000,000
each         2 minutes of one core
together     500,000 core-hours
time         60 hours  ->  8,300 cores
machines     64 cores each  ->  130
budget       $10,000   ->  $0.02 per core-hour`,
          [2, 5],
          'Everything follows from the third line',
        ),
      ),
      page(
        'A normal machine is too expensive',
        `One core costs about four cents an hour. That makes $20,000, twice the budget. But cloud providers also sell what’s left over, for a third of the price. The catch: they may take a machine back at any moment, with a two-minute warning or none at all.

For most programs, that would be a nightmare. For yours, it’s a bargain. You’ve built every task so that it can disappear.`,
        table(
          '|Normal|Leftover\nOne core for an hour|$0.04|$0.012\nCan it be taken away?|no|at any time!!\nThe whole weekend|$20,000|$6,000',
        ),
      ),
    ],
    [
      page(
        'How long should a task be?',
        `If a machine is taken away, its current task is lost. If a task runs for eight hours, you lose four on average. If it runs for a minute, you lose next to nothing, but then the starting takes longer than the work.

In between, there’s a comfortable range. Look for it.`,
        dial(
          'Minutes per task',
          '1|10|*30|480',
          (n) =>
            `With {} ${n === 1 ? 'minute' : 'minutes'} per task, you lose **${n === 1 ? '50 percent to starting' : n === 10 ? '5 percent to starting' : n === 30 ? '4 percent in all' : '40 percent to machines that disappear'}**.`,
          (n) =>
            columns(
              `Starting:${n === 1 ? 50 : n === 10 ? 5 : n === 30 ? 1.7 : 0.1}|Lost with a machine:${n === 1 ? 0.1 : n === 10 ? 0.8 : n === 30 ? 2.5 : 40}`,
              '%',
            ),
        ),
      ),
      page(
        'Don’t start with everything',
        `Before you spend $6,000, spend six. Take 150 pictures, by chance, from all ten years, and let the whole thing run. You’ll find out that the pictures from 2019 have a different format, that a task needs twice the memory, and that two minutes were too optimistic.

Then do one percent. Then the rest. The hours before Friday evening are the cheapest ones of the whole weekend.`,
        walk(
          ':search: 150 pictures=Ten minutes, $0.06. The format from 2019 breaks the program.|:wrench: Fix it=And run the same 150 again. Now they’re right.|:scale: 1 percent=150,000 pictures, $60. Now you know the real time and the real price.|:sun: Everything=Friday, 18:00. You can go home.',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the weekend',
        `Bring the program to the data, cut the work into small pieces, make every piece repeatable, and keep an eye on the heaviest one. With this, a thousand unreliable computers become one reliable one.

But everything here had a beginning and an end. You had all the data, and then you computed. A flash in the sky doesn’t wait for the weekend. What if the data never ends?`,
        cheat(
          'A thousand machines',
          'Move: The program, not the pictures|Shuffle: The only large trip, so make it small|Straggler: Small tasks, and the last ones twice|Repeat: Same input, same output, renamed at the end|Heavy key: Split this one, not the system|Plan: Filter early, read few columns, send the small table|Share: One line for each team, and urgent things first',
        ),
      ),
    ],
  ),
}
