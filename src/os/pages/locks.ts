import { python } from '../../run/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  machine,
  note,
  page,
  runs,
  sim,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const locks = [
  lesson(
    [
      page(
        'How do you build a lock?',
        `A simple idea: a variable that’s 0 if the door is open, and 1 if it’s locked. If you want to go in, look whether it’s 0, and then set it to 1.

Do you see the problem? It’s the cookie jar again. Two threads look, both see 0, and both walk in. To build a [[lock]], you’d already need one.`,
        code(
          'while locked == 1:\n    pass          # wait\nlocked = 1        # too late?',
          [0, 2],
          'There’s a gap between these two lines',
        ),
      ),
      page(
        'Help from the hardware',
        `A lock can't be built with ordinary instructions alone, at least not nicely. So processors have a special one: [[test-and-set]]. It looks at the lock and takes it in a single step. If both cores do this in the same nanosecond, the hardware puts them in some order.

Try to break it. As soon as one thread is in, the other one can't take another step. Out of twenty possible orders without the lock, only two are left, and both are right.`,
        sim(
          'threads',
          { program: 'locked' },
          "Try every order that's still possible.",
          'tried>=2 broken=0',
        ),
      ),
    ],
    [
      page(
        'A lock in three lines',
        `Now it’s easy. Write a 1 and look at what was there before. If it was a 1, somebody’s inside. Try again.

Notice how B overwrites a 1 with a 1. That changes nothing, so B may do it as often as it likes.`,
        code(
          'def lock():\n    while test_and_set(door) == 1:\n        pass\n\ndef unlock():\n    door = 0',
          [1, 5],
          'Get a 0, and you’re in',
        ),
      ),
      page(
        'Is it fair?',
        `Three threads are waiting at the door. Who’s next?

There are fairer locks, in which everyone pulls a number like at the bakery. They cost a little more.`,
        python(
          `asks = {"A": 1, "B": 1}  # tries per moment, try 10 for A

# There's no line. Whoever asks right after the release wins.
total = sum(asks.values())
for name in asks:
    print(name, round(100 * asks[name] / total), "% of the wins")`,
          'Let A ask more often: set its speed to `10`.',
          '"A": 1 ~> "A": 10',
          'A 91',
        ),
      ),
    ],
    [],
    ['', 'Give B the key first. When B is done with it, A gets its chance.'],
    [
      'Exactly one of them sees the zero, because reading and writing are a single step.',
      'A lock changes hands only when the one who holds it gives it back.',
    ],
    'It was free, so A sees a 0.|A was faster and left a 1.|A has put back the 0.',
  ),
  lesson(
    [
      page(
        'Only if nothing has changed',
        `You’re editing a shared shopping list. You’d like to say: *replace the list with my version, but only if nobody else has changed it since I read it.*

This is what [[compare-and-swap]] does, for a single number. You say what you expect and what you want. If the expectation is wrong, nothing happens, and you find out.`,
        branch('Is it still 5?{yes~Write 6;no~Do nothing, say so}'),
      ),
      page(
        'Try, fail, try again',
        `With this one instruction, you can count without any [[lock]]. The recipe is: read, calculate, try. If it fails, start over with the new value.

Failure isn’t a disaster here. It’s useful news.`,
        code(
          'while True:\n    old = count\n    if cas(count, old, old + 1):\n        break',
          [2],
          'Change it only if it’s still old',
        ),
        story(
          'Read=You read 5.|Meanwhile=Someone else makes it a 6.|Try=“If it’s 5, make it 6.” It isn’t 5. Nothing happens.|Again=You read 6 and try “if it’s 6, make it 7”. It works.',
        ),
      ),
    ],
    [
      page(
        'Nobody has to wait',
        `With a lock, everybody stands still if the one inside falls asleep. Here, nobody is ever *inside*. If your attempt fails, it’s because somebody else’s has worked.

So the whole group always moves forward, even if a single thread is unlucky. Experts call this *lock-free*.`,
        versus(
          'With a lock: Wait until you’re in; Someone asleep inside stops all',
          'With compare-and-swap: Just try; A failure means someone else got ahead',
        ),
      ),
      page(
        'The same value, a different story',
        `You read an A. Then someone changes it to B and back to A. Your attempt succeeds, as it’s still an A. Is everything all right?

The usual cure is a version number next to the value. It only ever goes up.`,
        python(
          `count = False  # try True
history = ["A", "B", "A"]  # changed, and changed back

seen = (history[0], 0)
now = (history[-1], len(history) - 1)
# The letter is the same. The number of changes isn't.
same = seen == now if count else seen[0] == now[0]
print("looks untouched" if same else "noticed, it was changed twice")`,
          'Count the changes as well: set `count` to `True`.',
          'count = False ~> count = True',
          'noticed',
        ),
      ),
    ],
    [],
    [
      'Compare-and-swap says: change this to 8, but only if it’s still 5. Look at what’s really in memory first.',
      'The write happens only if your guess about the old value is right. What’s in there at the moment?',
    ],
    [
      'If the value isn’t what you expected, somebody else was there, and nothing gets overwritten.',
      'Comparing and writing are one single step, so nobody can slip in between.',
    ],
    'The expectation is right.|Right again, and the new value is up to you.|There’s no 5 in memory anymore.|It isn’t an 8 yet.',
  ),
  lesson(
    [
      page(
        'The bathroom door',
        `The bathroom is occupied. If your brother is only washing his hands, you wait outside the door. If he’s taking a bath, you go back to your room and ask him to call you.

A thread in front of a [[lock]] has the same choice. Waiting at the door is called [[spinning]]. It keeps the core busy, but it notices at once when the door opens.`,
        versus('Spin: Ready at once; Uses the core', 'Sleep: Frees the core; Getting up takes time'),
      ),
      page(
        'What does the trip cost?',
        `To fall asleep, the thread has to go into the kernel, and somebody else gets the core. Later, everything happens in reverse. Together, that takes perhaps 5 microseconds.

If the lock is free again after 0.1 microseconds, the trip was fifty times longer than the wait.`,
        dial(
          'Wait',
          '0.1|*1|5|20|1000',
          (n) =>
            'If the lock is free after {} μs, spinning costs ' +
            n +
            ' μs and sleeping about 5. Better: **' +
            (n < 5 ? 'spin' : n > 5 ? 'sleep' : 'it doesn’t matter') +
            '**.',
        ),
      ),
    ],
    [
      page(
        'You don’t know in advance',
        `The annoying part: you can’t see how long it’s going to take. So how do you decide?

This is how most modern locks work. In the best case, you save the trip. In the worst case, you’ve paid double, but never more.`,
        python(
          `wait = 4  # try 900
sleep_cost = 5

best = min(wait, sleep_cost)  # if you knew it beforehand
# Stand for as long as a nap costs, and only then lie down.
mine = wait if wait <= sleep_cost else 2 * sleep_cost
print("best", best, "mine", mine)
if mine > best:
    print("never more than twice as bad")`,
          'Let it take very long: `900`.',
          'wait = 4 ~> wait = 900',
          'never more than twice',
        ),
      ),
      page(
        'On one core, never spin',
        `Imagine a computer with only one core. You’re at the door, asking again and again. The one inside would like to finish, but needs the core. And who has it? You.

You’re waiting for somebody whom you’re keeping from working. It only ends when the kernel takes the core away from you.`,
        runs('Core:B B S S S S S S B', [2, 3, 4, 5, 6, 7]),
      ),
    ],
    [],
    [
      '',
      'Going to sleep has a fixed price, and spinning costs one unit per tick. From when on is the fixed price lower?',
    ],
    [
      'For a very short wait, going to sleep would cost more than the wait itself.',
      'There’s a point where both cost the same. Beyond it, sleeping always wins.',
    ],
    'It’s over before you could fall asleep.|Still shorter than the trip.|An eternity compared with 5 μs.|People are even slower than disks.',
  ),
  lesson(
    [
      page(
        'The parking garage',
        `At the entrance to a parking garage, there’s a sign: *12 free*. Each car that enters lowers the number, and each car that leaves raises it. At 0, the barrier stays down.

That’s a [[semaphore]]. A [[lock]] lets one in. A semaphore lets in as many as there are places.`,
        strip('car|car|car|-|-', [3, 4]),
      ),
      page(
        'Watch the counter',
        `A small garage with two places. Four cars arrive, and later two leave.

Many books let the number go below zero. Then −2 means that two are waiting.`,
        walk(
          'Empty=2 places free.|Two arrive=0 free. Both are in.|Two more=Still 0 free. They wait at the barrier.|One leaves=The first in line drives in. Again 0 free.|One leaves=The second one gets in as well. Nobody’s waiting.',
          (i) => strip(['-|-', 'A|B', 'A|B', 'C|B', 'C|D'][i], [], 'place 1|place 2'),
        ),
      ),
    ],
    [
      page(
        'What do you need it for?',
        `Whenever something exists a few times and not just once.

You could count by hand, with a number and a lock. A semaphore does it for you and puts those who wait to sleep.`,
        tiles(
          'Ten connections to the database=Whoever wants an eleventh waits until one comes back.|At most four downloads at once=The others wait in line and don’t clog the network.|A signal=Start with **0**. One waits, and the other adds a token when something is ready.',
        ),
      ),
      page(
        'Whose token is it?',
        `There’s one important difference from a lock. A lock belongs to whoever locked it. Only that thread may unlock it.

That’s useful for signals, and dangerous if you mix it up. A thread that gives back a token it never had creates a parking space out of thin air.`,
        compare(
          'Lock=A took it, so A has to give it back. If B tries to, that’s an error.',
          'Semaphore=A takes a token. B may put one in, even if B never had one.',
        ),
      ),
    ],
    [],
    [
      '',
      'All four permits are taken, and two more people are at the door. How many have come in total?',
    ],
    [
      'The number of tokens is the number of people who may still enter.',
      'If more arrive than there are permits, the rest wait, and nobody gets lost.',
    ],
  ),
  lesson(
    [
      page(
        'Wake me when there’s bread',
        `You’re at the bakery, and the shelf is empty. You could look every second. Or you sit down and say: *call me when there’s bread*.

For threads, there’s a tool for that, the [[condition variable]]. One sleeps, and another calls out when something has changed.`,
        lanes(
          'Guest|Baker',
          '0 Shelf empty|0>1 Wake me, please|1 Put out bread|1>0 Bread!|0 Look again',
        ),
      ),
      page(
        'Letting go while you sleep',
        `You look at the shelf while holding the key to the store. If you fell asleep with the key in your hand, the baker couldn’t get in, and there’d never be any bread.

So *put down the key* and *fall asleep* have to be a single step. Otherwise, the call could come exactly in between, and you’d sleep through it.`,
        story(
          'Lock=You take the key and go in.|Look=The shelf is empty.|Wait=In one step, you give back the key and fall asleep.|Call=The baker has put out bread and calls.|Awake=You wake up, and you have the key again.',
        ),
      ),
    ],
    [
      page(
        'While, not if',
        `You wake up. Do you take the bread? Look first.

That’s why it says \`while\` and not \`if\` in the program. It’s a single word, and without it, the program is wrong.`,
        code(
          'with lock:\n    while not shelf:\n        condition.wait()\n    bread = shelf.pop()',
          [1],
          'Look again after every wake-up',
        ),
        python(
          `wake = 3  # sleepers who hear the bell, try 1
loaves = 1

# Everyone who wakes up runs to the shelf.
print("empty-handed:", max(0, wake - loaves))`,
          'Wake up only one: set `wake` to `1`.',
          'wake = 3 ~> wake = 1',
          'empty-handed: 0',
        ),
      ),
      page(
        'Wake one or all?',
        `You can wake *one* sleeper or *all* of them. If a single loaf is ready, one is enough. The others would only get up, look, and lie down again.

If you’re not sure who’s waiting for what, wake them all. It’s slower, but nobody is forgotten. Thanks to the \`while\`, no harm is done.`,
        versus(
          'Wake one: One loaf is ready; All want the same thing',
          'Wake all: The store opens; Each waits for something else',
        ),
      ),
    ],
    [],
    [
      'The signal says *look again*. It doesn’t say *it’s yours*. What may have happened between the signal and your turn?',
      'Look first, then sleep, then look again. And you may only look while you hold the lock.',
    ],
    [
      'A signal is a hint, not a promise. Somebody else may have been quicker.',
      'The check comes before the sleep and after it, always with the lock in hand.',
    ],
  ),
  lesson(
    [
      page(
        'The counter between kitchen and dining room',
        `In a restaurant, there’s a counter between the kitchen and the dining room. The cooks put plates on it, and the waiters take them away. Nobody has to wait for the other, as long as there’s something on it and it isn’t full.

The cooks are [[producers|producer]], the waiters are [[consumers|consumer]], and the counter is a [[buffer]].`,
        machine('cook|cook', 'COUNTER', 'waiter|waiter'),
      ),
      page(
        'Two reasons to wait',
        `The counter has room for three plates.

Both sides can wait, but never at the same time. A counter can’t be full and empty at once.`,
        dial(
          'Plates',
          [0, 3, 1],
          (n) =>
            'There ' +
            (n === 1 ? 'is' : 'are') +
            ' {} on it. ' +
            (n === 0 ? '**The waiters wait.**' : n === 3 ? '**The cooks wait.**' : '**Nobody waits.**'),
          (n) => strip([0, 1, 2].map((i) => (i < n ? 'plate' : '-')).join('|')),
        ),
      ),
    ],
    [
      page(
        'Three things to take care of',
        `For a correct counter, you need exactly the tools from the last lessons.

In most languages, there’s a finished *queue* that does all this. Use it. It’s still good to know what’s inside.`,
        labels(
          'stack',
          'Lock=Only one person at a time may reach onto the counter.|“There’s room” signal=The cooks sleep if it’s full and get woken up.|“There’s something” signal=The waiters sleep if it’s empty and get woken up.',
        ),
      ),
      page(
        'How large should it be?',
        `A large counter hides fluctuations. If ten guests order at once, the kitchen can work it off in peace.

But it doesn’t cure a kitchen that’s *always* too slow. Then every counter will be empty, whatever its size. And if the waiters are too slow, a large counter only means that the food gets cold.`,
        lines('Plates:2 4 6 7 5 3 2 1 2 3 2 1', 'Time', 'On the counter'),
      ),
    ],
    [
      page(
        'Backward pressure',
        `A full counter isn’t an accident. It’s a message: *slow down, please*.

Without a limit, the plates would pile up to the ceiling. In a computer, this means that the memory fills up until something crashes.`,
        python(
          `limit = None  # try 100
in_memory = 0

for second in range(3600):
    in_memory += 5  # new messages
    in_memory -= 3  # messages dealt with
    if limit and in_memory > limit:
        in_memory = limit  # the sender has to wait
print("in memory:", in_memory)`,
          'Set a limit: `limit = 100`.',
          'limit = None ~> limit = 100',
          'in memory: 100',
        ),
      ),
    ],
    [
      '',
      'In the end, three new ones have come in, and one of the six slots is free. So how many may be in there before?',
    ],
    [
      'A full buffer slows down one side, and an empty one slows down the other.',
      'You have to make room for the new items and for the reserve, before the items come.',
    ],
    'There’s no room for more.|There’s nothing to take.|Room to put, and something to take.|One item is enough for the consumer.',
  ),
  lesson(
    [
      page(
        'The museum and the painter',
        `A hundred visitors can look at a painting together. If it’s being restored, the room is closed. Then there’s only one person in it, with a brush.

Many programs read far more often than they write. An ordinary [[lock]] would let the visitors in one by one. A *reader-writer lock* knows the difference.`,
        versus(
          'Reading: As many as you like; Nobody may write',
          'Writing: Exactly one; Nobody may read',
        ),
      ),
      page(
        'Who may join?',
        `Somebody is already inside, and somebody else is at the door.

There’s only one combination that’s allowed. But it’s by far the most common one.`,
        choose('two readers|a reader and a writer|two writers', [
          'Together in the room: {}. **Allowed.** Nobody changes anything.',
          'Together in the room: {}. **Not allowed.** The reader might see half a change.',
          'Together in the room: {}. **Not allowed.** They’d paint over each other.',
        ]),
      ),
    ],
    [
      page(
        'The painter who never gets in',
        `Visitors keep coming. Whenever one leaves, two more have come in. The painter is standing outside with the brush. When’s their turn?

The other way around, a constant stream of writers could lock out the readers. A good lock lets both sides have a turn.`,
        python(
          `painter_next = False  # try True
stay = 5  # minutes each visitor stays, one comes every minute

minute = 0
visitors = [stay]
while visitors and minute < 60:
    minute += 1
    visitors = [v - 1 for v in visitors if v > 1]
    if not painter_next:
        visitors.append(stay)
print("gets in after", minute if not visitors else "more than an hour")`,
          'Close the door for new visitors: set `painter_next` to `True`.',
          'painter_next = False ~> painter_next = True',
          'gets in after 5',
        ),
      ),
      page(
        'Is it worth it?',
        `Such a lock has more to keep track of than a simple one. If the visits are very short, this bookkeeping takes longer than the looking.

It pays off when reading takes a while and is much more common than writing. For a few short accesses, the plain lock often wins. Measure it.`,
        table(
          'Situation,Better choice/Long reads and few writes,Reader-writer lock/Very short reads,Plain lock/Many writes,Plain lock',
        ),
      ),
    ],
    [],
    [
      'Reading changes nothing. So who could disturb whom, as long as nobody in the room is holding a brush?',
      'Go through each group and ask yourself: could somebody in it see a change that’s only half finished?',
    ],
    [
      'Readers don’t disturb each other, so there’s no reason to keep them apart.',
      'As soon as a writer is in the group, it has to be alone.',
    ],
  ),
  lesson(
    [
      page(
        'The hiking group',
        `Four people hike to a hut. They agree: *we meet at every signpost, and nobody goes on before we’re all there.* The fast ones sit down in the grass.

In a program, this is called a [[barrier]]. You need it if the next step uses everyone’s results from this one.`,
        runs('Ana:1 1 - - 2 2|Ben:1 1 1 1 2 2|Cal:1 1 1 - 2 2', [4]),
      ),
      page(
        'Counting arrivals',
        `How do you build one? From the tools you already have: a counter, a [[lock]] and a [[condition variable]].

You’ve used three tools, and each had its own job. That’s how nearly all larger things are built in this field.`,
        code(
          'with lock:\n    here += 1\n    if here == 4:\n        condition.notify_all()\n    while here < 4:\n        condition.wait()',
          [2, 3],
          'The last one wakes all the others',
        ),
        story(
          'First=here is 1. Not enough, so the thread sleeps.|Second=here is 2. It sleeps, too.|Third=here is 3. Three are asleep.|Fourth=here is 4. It wakes everybody, and they go on.',
        ),
      ),
    ],
    [
      page(
        'The second signpost',
        `It works once. But what about the next signpost? The counter is still at 4, and the first one to arrive would walk right through.

If you simply set it back to 0, a slow sleeper might wake up, see 0, and fall asleep again. So good barriers number their rounds. You wait until *your* round is over, not until a counter has some value.`,
        note('Barrier', 'Round: 2|Arrived: 1|Waiting for: 3'),
      ),
      page(
        'The slowest sets the pace',
        `Four threads need 3, 3, 3 and 9 ms per round. There are 100 rounds.

If there’s a barrier, a single slow worker costs you more than ten fast ones can bring.`,
        dial(
          'Slowest',
          [3, 12, 9, 3],
          (n) =>
            'If the slowest needs {} ms, all the rounds together take **' +
            n * 100 +
            ' ms**. The three fast ones wait ' +
            (n - 3) * 100 +
            ' ms of that.',
        ),
      ),
    ],
    [
      page(
        'Where you’ll find it',
        `Weather simulations calculate the entire map for 12:00, then for 12:01. Each region needs its neighbors’ values from the step before. Nobody may run ahead.

You’ve now got a small toolbox. Before you use it, there’s one danger you should know: threads that wait for each other forever.`,
        tiles(
          'One at a time?=A **lock**.|A few at a time?=A **semaphore**.|Wait for a change?=A **condition variable**.|All together?=A **barrier**.',
        ),
      ),
    ],
    [
      'A barrier is for people who want to go on *together*. Who decides when that is?',
      'The arrival times are 2, 7, 3 and 5. Nobody goes on before the last one is there.',
    ],
    [
      'At a barrier, everyone waits for the slowest.',
      'The release time is the latest arrival. The others’ head start is lost.',
    ],
  ),
]
