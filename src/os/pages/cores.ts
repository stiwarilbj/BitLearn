import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  compare,
  dial,
  labels,
  lengths,
  lesson,
  lines,
  links,
  map,
  page,
  ruler,
  runs,
  shelf,
  steps,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const cores = [
  lesson(
    [
      page(
        'One juggler or two',
        `A juggler keeps three balls in the air. At each moment, only one ball is in their hand. It still looks as if all three were moving.

Now a second juggler joins in. This time, two balls really are caught at the same moment. The first is called [[concurrency]], and the second is [[parallelism]].`,
        runs('One core:A B A B A B A B|Core 1:A A A A - - - -|Core 2:B B B B - - - -'),
      ),
      page(
        'Two words, two questions',
        `People often mix up the two words. They answer different questions.

You can have either one without the other. That’s why it’s worth having two words.`,
        tiles(
          'Concurrency asks:=Can several things be **in progress** together? A chat that stays usable while a file is loading.|Parallelism asks:=Do several things happen at the **same instant**? Four cores that work on four parts of a picture.',
        ),
      ),
    ],
    [
      page(
        'When does one core suffice?',
        `You’re loading twenty pictures from the internet. Each one takes 200 ms, nearly all of it waiting. Would twenty cores help?

So ask first what a program is short of: hands, or answers.`,
        python(
          `at_once = False  # try True
pages = 10
answer_takes = 2  # seconds, and most of it is waiting

# Waiting doesn't need a core, so all of them can wait together.
time = answer_takes if at_once else pages * answer_takes
print("done after", time, "s, with one core")`,
          'Ask for all of them at once: set `at_once` to `True`.',
          'at_once = False ~> at_once = True',
          'after 2 s',
        ),
      ),
      page(
        'A second core has to be used',
        `A program that does everything in a row runs on one core, no matter how many there are. The other seven stand around and watch.

Somebody has to split up the work: you, a library or the system that runs several programs. Splitting is easy for a pile of photos. For a recipe in which each step needs the one before, it’s impossible.`,
        versus(
          'Easy to split: A thousand photos; Many visitors',
          'Hard to split: A recipe; One long story',
        ),
      ),
    ],
    [],
    [
      '',
      'By time four, every tick of both jobs has to be done. How many cores must work from the very first moment?',
    ],
    [
      'Taking turns doesn’t make anything finish sooner. Only a second worker does.',
      'A second core helps only from the moment when it gets something to do.',
    ],
    'Four and then another four.|The same eight ticks, just shuffled.|Both can start at once.',
  ),
  lesson(
    [
      page(
        'Nine women, one month',
        `A child takes nine months. Nine women don’t make it in one. Programmers like to quote this when a manager wants to add people to a project.

Most jobs have a part that can be shared and one that can’t. Tables can be laid by many. The soup needs its hour.`,
        balance('Can be shared', 'Can’t be shared', 1),
      ),
      page(
        'What remains',
        `A job takes 100 minutes. 90 of them can be shared, 10 can’t.

You can add cores forever, and it won’t get below 10 minutes. This is [[Amdahl’s law]], and it has ruined many a business plan.`,
        dial(
          'Cores',
          '1|2|*4|10|100|1000',
          (n) =>
            'With {} core' +
            (n > 1 ? 's' : '') +
            ', the job takes ' +
            fmt(10 + 90 / n) +
            ' minutes. That’s **' +
            fmt(100 / (10 + 90 / n)) +
            ' times** as fast as with one.',
        ),
      ),
    ],
    [
      page(
        'Where to put your effort',
        `Here’s the practical lesson. Your program has a serial part of 10% and runs on ten cores.

It’s often more useful to look for what’s holding everyone up than to buy more helpers.`,
        choose('twice the cores|half the serial part', [
          'With {}, the job takes 14.5 minutes instead of 19. **Fine, and expensive.**',
          'With {}, since the other half can now be shared, it takes 14.5 minutes as well. **Same machine, same gain.**',
        ]),
      ),
      page(
        'There’s another way to look at it',
        `The law assumes that the job stays the same size. In practice, people with more computers rarely solve the same problem faster. They solve a *bigger* one.

A weather forecast has to be ready by the evening. With a hundred times the cores, it isn’t ready a hundred times sooner. It gets finer, with a hundred times more points on the map. The serial part hardly grows, so it matters less.`,
        versus('Same job: The serial part sets the limit', 'Bigger job: Everyone has enough to do'),
      ),
    ],
    [
      page(
        'Helpers get in each other’s way',
        `Real programs often do worse than the law says. The workers have to talk to each other, wait for each other, and share the memory.

Somewhere there’s a number of cores that’s best. You find it by measuring and not by hoping.`,
        compare(
          'In theory=The curve rises more and more slowly and approaches a limit.',
          'In practice=At some point it goes *down*. The additional helpers create more meetings than work.',
          lines('Speed:1 1.8 3.1 4.7 6.4 7.8', 'Cores', 'Speed'),
          lines('Speed:1 1.7 2.8 3.6 3.4 2.6', 'Cores', 'Speed'),
        ),
      ),
    ],
    [
      '',
      'Four ticks can’t be shared. So look at the rest: how many workers bring twelve ticks down to three?',
    ],
    [
      'The curve flattens because the part that can’t be shared stays the same size.',
      'The serial ticks are always added in full, however many cores you have.',
    ],
  ),
  lesson(
    [
      page(
        'Your own desk',
        `In the morning, you sit down at your desk. The cup, the notes, the half-finished letter: it’s all there. At another desk, you’d first have to carry everything over.

A processor core has a desk, too. It’s the *cache*, a small and very fast memory for what was used last.`,
        shelf('Cache:3|Main memory:10'),
      ),
      page(
        'Warm and cold',
        `If a task returns to the core where it was before, it finds much of its data in the cache. We say the cache is *warm*.

That’s why the scheduler likes to leave a task where it was. This preference is called [[affinity]].`,
        lengths(
          'Warm cache:1|Cold cache:80',
          'ns',
          'The first accesses on a new core have to go to main memory, one after another.',
        ),
      ),
    ],
    [
      page(
        'But not at any price',
        `Your desk is taken. Somebody will be there for another two hours. Do you wait, or do you take the free one next to it?

Being faithful is good. Being stubborn isn’t.`,
        dial(
          'Wait',
          [0, 10, 2],
          (n) =>
            'You’d wait {} ms at the old core. Moving costs 3 ms. So it’s better to **' +
            (n < 3 ? 'wait' : n > 3 ? 'move' : 'toss a coin') +
            '**.',
        ),
      ),
      page(
        'Near and far',
        `Not every move is equally expensive. Two cores on one chip often share a larger cache, and some of your things are still within reach.

A core on another chip has nothing in common with the old one. That’s the difference between the next desk and another building.`,
        labels(
          'nest',
          'Whole computer=A move from chip to chip. Everything has to come from main memory.|One chip=The cores share a large cache. A move costs little.|One core=No move at all. The small caches are warm.',
        ),
      ),
    ],
    [],
    [
      'The thread ran on that core only a moment ago. What might still be lying around there?',
      'Add up for each plan what happens before the useful work starts: waiting in the queue plus fetching the data again.',
    ],
    [
      'The old core may still have the thread’s data close at hand.',
      'The best core is the one with the smallest total delay, not always the old one.',
    ],
  ),
  lesson(
    [
      page(
        'Pick another line',
        `Five registers, and at one of them there’s a long line. The others are empty. In a supermarket, somebody calls *register three is free*, and people spread out.

With one line for all, this could never happen. But if a hundred cores had to take their tasks from a *single* queue, they’d stand in line for the queue itself. So each core has its own.`,
        links('Queue 0|Queue 1|Queue 2', 'Core 0|Core 1|Core 2', '0>0|1>1|2>2'),
      ),
      page(
        'Who moves the tasks?',
        `There are two ways to restore the balance, and they differ in who takes the initiative.

Stealing has a beautiful property: only cores that have nothing to do spend time on it.`,
        compare(
          'Push=A busy core notices that its line is too long and hands tasks over. But it’s busy, and now it has even more to do.',
          'Steal=A core without work looks at the others’ lines and takes something. It has the time for it.',
        ),
      ),
    ],
    [
      page(
        'How many should you take?',
        `Core 0 has twelve equal jobs, and core 1 has two.

The end is always decided by the longer line. So the goal isn’t to be generous. It’s to be even.`,
        dial(
          'Moved',
          [0, 10, 0],
          (n) =>
            'If {} job' +
            (n === 1 ? ' moves' : 's move') +
            ', there are ' +
            (12 - n) +
            ' and ' +
            (2 + n) +
            '. Everything’s done after **' +
            Math.max(12 - n, 2 + n) +
            ' ticks**.',
        ),
      ),
      page(
        'From which end?',
        `A thief must be clever. At which end of the queue should it take something?

So many systems use a queue with two ends. The owner works at the front, and thieves come in at the back. They rarely get in each other’s way.`,
        python(
          `queue = ["old 1", "old 2", "new, still warm"]

stolen = queue.pop(0)  # the front, try queue.pop()
print("stolen:", stolen)
# The newest one still has its data close to the old core.
print("data to fetch again:", "yes" if "warm" in stolen else "no")`,
          'Steal from the other end: use `queue.pop()`.',
          'queue.pop(0) ~> queue.pop()',
          'data to fetch again: yes',
        ),
      ),
    ],
    [
      page(
        'It isn’t always worth it',
        `Moving takes time, and the task leaves its warm cache behind. If a queue has just one more job than the other, the best thing is often to do nothing.

Real schedulers therefore check only now and then, and tolerate small differences. Perfect balance costs more than it brings.`,
        balance('Even queues', 'Moves and cold caches', 0),
      ),
    ],
    [
      '',
      'Both queues should run empty at the same time. If one is still working while the other has stopped, move another job.',
    ],
    [
      'The work is done when the slower core is done. Equal shares end soonest.',
      'The longest queue decides, so every job on the wrong side delays the end.',
    ],
  ),
  lesson(
    [
      page(
        'Two kitchens',
        `Large servers have two processors, and each has its own memory right beside it. Imagine an apartment with two kitchens. The milk in your own fridge is close. If it’s in the other kitchen, you have to walk down the hall.

It’s all one apartment, and you may use everything. It just takes longer. Such a computer is called [[NUMA]], for *non-uniform memory access*.`,
        map(
          'CPU 0:2:3|Memory 0:2:8|CPU 1:8:3|Memory 1:8:8',
          'CPU 0>Memory 0|CPU 1>Memory 1|CPU 0>CPU 1',
        ),
      ),
      page(
        'How much is it?',
        `A nearby access takes around 80 ns and one across the hall about 140.

It’s not dramatic for a single access. For a database with billions of them, it’s the difference between a good and a bad server.`,
        dial(
          'Share',
          [0, 100, 50, 10],
          (n) =>
            'If {}% of the accesses go to the other side, the average is **' +
            fmt(80 + 0.6 * n) +
            ' ns**.',
        ),
      ),
    ],
    [
      page(
        'Who touches it first?',
        `When a program asks for memory, the kernel doesn’t give it any yet. Only when somebody touches a page does it choose a place, and it takes one close to *that* core.

It’s a classic trap. The program is correct, uses all the cores, and is still strangely slow.`,
        python(
          `fill_by = "one"  # try "each"
threads = ["left", "left", "right", "right"]

far = 0
for side in threads:
    # Memory lands on the side of whoever writes to it first.
    data = "left" if fill_by == "one" else side
    far += data != side
print("far reads:", far, "of", len(threads))`,
          'Let every thread fill its own part: set `fill_by` to `"each"`.',
          'fill_by = "one" ~> fill_by = "each"',
          'far reads: 0',
        ),
      ),
      page(
        'Keep work and data together',
        `The cure is simple to say: the one who’ll work with the data should be the first to touch it.

If you split a big list among eight threads, let each of them fill its own part. Then the pages end up where they’re needed, without a word to the kernel.`,
        links('Thread on CPU 0|Thread on CPU 1', 'Memory 0|Memory 1', '0>0|1>1'),
      ),
    ],
    [],
    [
      'All memory in such a computer is ordinary memory. The difference is the way that a request has to travel.',
      'Start with ten nearby accesses at 80 ns. Then see how much every faraway one adds, and how much is left.',
    ],
    [
      'Memory isn’t slower because it’s different, but because it’s connected to the other processor.',
      'A few faraway accesses are bearable. Many of them ruin the total.',
    ],
  ),
  lesson(
    [
      page(
        'Late is worthless',
        `An airbag that opens perfectly, but a second too late, is useless. For most programs, faster is nicer. For some, there’s a moment after which the result has no value.

This moment is the [[deadline]]. Systems that have to keep such promises are called *real-time* systems. Notice that this doesn’t mean *fast*. It means *reliably on time*.`,
        ruler('0:Crash|10:Sensor|30:Airbag open|60:Too late', 'ms'),
      ),
      page(
        'What’s due first?',
        `You have three assignments. One is due tomorrow, one on Friday, one in three weeks. You don’t need a book to know where to start.

[[Earliest deadline first]] does just that. When a new job arrives, it compares again and switches if necessary.`,
        walk(
          'Monday=A is due on Friday. You start with it.|Tuesday=B arrives and is due tomorrow. You put A aside.|Wednesday=B is done, just in time. Back to A.|Friday=A is done as well. Both on time.',
          (i) =>
            strip(
              ['A|-|-|-|-', 'A|B|-|-|-', 'A|B|B|A|-', 'A|B|B|A|A'][i],
              [[0], [1], [2], [4]][i],
              'Mon|Tue|Wed|Thu|Fri',
            ),
        ),
      ),
    ],
    [
      page(
        'Urgent isn’t important',
        `The rule looks only at the clock. It has no idea what’s at stake.

So this rule is excellent as long as there’s enough time for everything. When there isn’t, you need a different one.`,
        python(
          `jobs = [("A", 4, 4), ("B", 4, 5), ("C", 4, 6)]  # keep only A

time, missed = 0, 0
for name, takes, due in jobs:
    time += takes
    missed += time > due  # one after another tips over
print("missed:", missed)`,
          'Take one job off the list: drop `("C", 4, 6)`.',
          '[("A", 4, 4), ("B", 4, 5), ("C", 4, 6)] ~> [("A", 4, 4)]',
          'missed: 0',
        ),
      ),
      page(
        'Same work, wrong order',
        `Two jobs of 2 ticks. A is due at 4, B is due at 2. If A goes first, B finishes at 4, which is two ticks late. The other way around, both are on time.

Nothing about the machine has changed, only the order. That’s why you can save an overloaded plan by sorting, as long as it isn’t *really* overloaded.`,
        runs('A first:A A B B|B first:B B A A', [1]),
      ),
    ],
    [],
    [
      'Earliest deadline first does what it says: run whichever job is due soonest. How long a job has been waiting doesn’t matter.',
      'All three run for the same time. So only one number is left that can decide about the order.',
    ],
    [
      'If the most urgent job goes first, no other order could do better on a single core.',
      'Neither the letter nor the arrival matters. Only the moment when it’s due counts.',
    ],
    'It has the least time.|Still some room, but less than the rest.|It can wait for two others.|Plenty of time.',
  ),
  lesson(
    [
      page(
        'The honest restaurant',
        `A good restaurant says at the door: *I’m sorry, we’re full tonight.* A bad one lets everybody in, and then all the guests wait two hours.

A system with [[deadlines|deadline]] has to be a good restaurant. Before it accepts a new job, it does the math. This is called [[admission control]].`,
        branch('New job. Still room?{yes~Accept and keep the promise;no~Decline right away}'),
      ),
      page(
        'Doing the math',
        `Many real-time jobs come back again and again. *Read the sensor, 2 ms, every 10 ms.* So the job needs 20% of the core.

Add up the percentages. As long as the sum stays at 100 or below, [[earliest deadline first]] meets every deadline.`,
        labels(
          'row',
          'Sensor=2 ms in every 10 ms. That’s 20%.|Motor=5 ms in every 20 ms. That’s 25%.|Display=10 ms in every 50 ms. That’s 20%.|Free=35% is left. There’s room for another job.',
        ),
      ),
    ],
    [
      page(
        'Leave some air',
        `The math assumes that switching costs nothing and no job ever takes longer than it said. Both are too good to be true.

Those who plan for 100% have planned for a perfect day.`,
        dial(
          'Load',
          [50, 100, 70, 10],
          (n) =>
            'At a planned load of {}%, a job may take **' +
            fmt((100 / n - 1) * 100) +
            '% longer** than expected before something is late.',
        ),
      ),
      page(
        'No is an answer',
        `It feels unfriendly to turn a job down. But think about the alternatives.

You can deal with an early *no*. You can try another machine, lower the quality or come back later. You can’t do anything with a late *sorry*.`,
        compare(
          'Turned down at the door=One job is told no, immediately. All the others are on time.',
          'Accept everybody=The load is 120%. Everyone gets slower, and in the end nobody is on time.',
        ),
      ),
    ],
    [],
    [
      'Before you accept another regular job, check whether there’s still room for it. Turn each job into a percentage first.',
      'Of every ten ticks, six are taken. A promise to someone new can only use what’s left.',
    ],
    [
      'The shares of all jobs may add up to 100%, and not to a bit more.',
      'Someone who checks before promising never has to break a promise.',
    ],
    'Ticks in every five, so 40%.|A quarter, which doesn’t fit with the others.|That’s 60%, exactly what is missing.|Only 10%, too little to fill the core.',
  ),
  lesson(
    [
      page(
        'Too much for one oven',
        `Two cakes, each needs an hour, and guests come in ninety minutes. You can think about the order for as long as you like. With one oven, it won’t work.

First ask whether it’s possible *at all*. Only then ask how. Many hours are lost with clever plans for impossible tasks.`,
        balance('90 minutes', '120 minutes of baking', 4),
      ),
      page(
        'The latest possible start',
        `From the [[deadline]], count backward. A job that takes 5 ticks and is due at 12 has to start at 7 or before.

The time between now and that moment is your *slack*. When it’s used up, waiting is no longer an option.`,
        dial(
          'Now',
          [0, 10, 3],
          (n) =>
            'It’s {}. ' +
            (n < 7
              ? 'You can still wait **' + (7 - n) + ' tick' + (n === 6 ? '' : 's') + '**.'
              : n === 7
                ? 'Start **right now**.'
                : '**Too late**, by ' + (n - 7) + ' tick' + (n === 8 ? '' : 's') + '.'),
        ),
      ),
    ],
    [
      page(
        'A second oven',
        `Now the neighbor offers you their oven. Problem solved?

Two cores give you twice the time. But only if both jobs start soon enough. After 30 minutes, the second oven is just an oven.`,
        walk(
          'On time=Both cakes go in at once. Both are done after an hour.|Late=You hesitate for 20 minutes. Still fine: 80 minutes.|Too late=You hesitate for 40 minutes. The second one would be done after 100.',
          (i) =>
            runs(
              [
                'Oven 1:A A A A A A - - -|Oven 2:B B B B B B - - -',
                'Oven 1:A A A A A A - - -|Oven 2:- - B B B B B B -',
                'Oven 1:A A A A A A - - -|Oven 2:- - - - B B B B B',
              ][i],
            ),
        ),
      ),
      page(
        'Three questions, in this order',
        `This unit had many rules. If you’re facing a real problem, three questions get you quite far.

Is there enough time in total? Can every single job start early enough? And only then: which order? The first two take a minute with pen and paper, and they often settle the matter.`,
        steps('Enough time in total?|Early enough for each one?|Which order?'),
      ),
    ],
    [],
    [
      'Forget the order for a moment. Just add up how much work has to be done by time four, and compare it with the time that’s there.',
      'A core can be free and still come too late. When must B start at the latest if it needs three ticks?',
    ],
    [
      'No order can squeeze six ticks of work into four ticks of time.',
      'Help that comes after the last possible start is no help anymore.',
    ],
  ),
]
