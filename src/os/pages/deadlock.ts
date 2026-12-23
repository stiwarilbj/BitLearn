import { python } from '../../run/model.ts'
import {
  branch,
  chips,
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  loop,
  map,
  note,
  page,
  runs,
  sim,
  stack,
  steps,
  story,
  strip,
  table,
  tiles,
  walk,
} from '../../read/model.ts'

export const deadlock = [
  lesson(
    [
      page(
        'Four cars, one crossing',
        `Four cars reach a crossing at the same moment, one from each side. Each lets the one on its right go first. Everyone’s polite, everyone follows the rule, and nobody ever drives again.

That’s a [[deadlock]]. Nothing is broken. Each one is just waiting for the next, and the last one waits for the first.`,
        loop('North|West|South|East'),
      ),
      page(
        'Draw the arrows',
        `If you suspect a deadlock, take a pen. For each thread that’s waiting, draw an arrow to the one that has what it needs. The result is a [[wait-for graph]].

It’s a drawing for a napkin, and it solves problems that have cost people whole weekends.`,
        choose(
          'a line|a circle',
          [
            'If the arrows form {}, somebody at the end is still working. **It will resolve.**',
            'If the arrows form {}, everybody’s waiting. **It will never resolve.**',
          ],
          (i) => map('A:2:3|B:8:3|C:5:8', ['A>B|B>C', 'A>B|B>C|C>A'][i]),
        ),
      ),
    ],
    [
      page(
        'Two locks are enough',
        `How does this happen in a program? You need no crossing for it, just two [[locks|lock]] and a bit of bad luck. Thread A takes them in one order, and thread B in the other.

In a test, it goes well a thousand times. The switch has to come exactly between the first and the second line. Then each holds what the other one needs, and neither will ever let go.`,
        sim(
          'threads',
          { program: 'swap' },
          'Choose the steps so that both threads get stuck forever.',
          'wrong=1',
        ),
      ),
      page(
        'What does it look like from outside?',
        `There’s no error message. The program just stands there, and the processor is at 0%.

A hanging program at full load is probably in a loop. A hanging program at zero load is probably waiting for something that will never come.`,
        python(
          `state = "waiting"  # try "working"

for second in range(3):
    # Someone who waits for a lock doesn't use the core at all.
    busy = 100 if state == "working" else 0
    print("second", second, "- core:", busy, "%")`,
          'Let it compute instead: `state = "working"`.',
          'state = "waiting" ~> state = "working"',
          '100 %',
        ),
      ),
    ],
    [],
    [
      '',
      'A line has an end, and a circle doesn’t. Give each of the two something that the other one needs.',
    ],
    [
      'It’s the circle that’s dangerous, not the waiting. A chain ends with somebody who can still move.',
      'Two threads are enough for a circle, if each one wants what the other has.',
    ],
    'A waits for B, and B waits for A.|Three in a row, and the row closes.|B is still working and will finish.|C works, and then both can go on.',
  ),
  lesson(
    [
      page(
        'Four ingredients',
        `A cake needs flour, sugar, eggs and butter. If one is missing, there’s no cake. With a [[deadlock]], it’s the same, except that we’re happy when it doesn’t work out.

All four have to be there together. This list is from 1971, and it’s still in every textbook, because it’s so practical: it tells you where to start.`,
        chips('Only one may have it|Hold and wait|No taking away|A circle'),
      ),
      page(
        'What does each one mean?',
        `As you read each one, picture the four cars at the crossing.

Each of these rules is reasonable by itself. It’s only together that they become a trap.`,
        labels(
          'grid',
          'Only one may have it=Two cars can’t stand on the same spot.|Hold and wait=Each car keeps its spot while it waits for the next one.|No taking away=Nobody can lift a car off the crossing.|A circle=Everyone waits for the next, all the way around.',
        ),
      ),
    ],
    [
      page(
        'Which one can you do without?',
        `Five guests, five forks, and everyone needs two of them to eat. Each guest takes the left fork first and then waits for the right one. Tap the guests to let them move one at a time.

All four ingredients are on this table. Take away one, and the trap is gone. If a waiter lets only four guests reach for a fork, there's no circle. The most popular solution is a fixed order. It costs nothing while the program runs.`,
        sim(
          'dine',
          { n: 5, rule: 'left' },
          'Let the guests starve in the most polite way: bring them into a deadlock.',
          'stuck=1',
        ),
      ),
      page(
        'Or just let it happen',
        `There’s one more way: do nothing and look from time to time whether there’s a circle. Databases do that. If they find one, they choose a victim, undo its work and let the others go on.

That works because a database *can* undo things. A program that has already sent half a letter can’t.`,
        branch('Circle found?{yes~Undo one of them;no~Look again later}'),
      ),
    ],
    [
      page(
        'And your laptop?',
        `What do Windows, macOS and Linux do about deadlocks between your programs?

It isn’t laziness. A kernel can’t know whether a program is stuck or simply patient.`,
        python(
          `hours = 1  # try 24

stuck = ["app 1", "app 2"]
for hour in range(hours):
    # Most systems don't look for circles. You have to step in.
    if "you" in stuck:
        stuck.clear()
print("after", hours, "h:", "still stuck" if hours > 1 else "stuck")`,
          'Watch for a whole day: `24` hours.',
          'hours = 1 ~> hours = 24',
          'still stuck',
        ),
      ),
    ],
    [
      '',
      'For each condition, ask yourself: if it were missing, could somebody still get out? How busy the machine is doesn’t matter.',
    ],
    [
      'It’s enough to break one of the four conditions, and you can choose which one.',
      'All four conditions are about who holds what. None of them is about speed.',
    ],
    'Then nobody waits with something in hand.|Then the arrows can’t form a circle.|Then a lock isn’t held forever.',
  ),
  lesson(
    [
      page(
        'One-way street',
        `Two cars meet in a narrow lane, and neither can pass. If the lane were a one-way street, this could never happen.

A fixed [[lock order]] is a one-way street for threads. Everyone takes the locks in the same sequence. Then you may still have to wait, but never for someone who’s waiting for you.`,
        strip('1|2|3|4', [], 'first|then|then|last'),
      ),
      page(
        'Why it works',
        `Suppose there were a circle anyway. Look at the thread that holds the lock with the *highest* number in it.

It’s one of the nicest short proofs in the field: whoever stands at the top can always go on.`,
        python(
          `b_takes = (2, 5)  # try (5, 2)
a_holds = 2

# A has the smaller one. Whoever follows the rule stops right here.
if b_takes[0] == a_holds:
    print("B holds nothing yet, so A can finish")
else:
    print("B holds", b_takes[0], "and A will need it: circle!")`,
          'Break the rule for one: use `(5, 2)`.',
          '(2, 5) ~> (5, 2)',
          'B holds 5',
        ),
      ),
    ],
    [
      page(
        'Which order?',
        `Any order will do, as long as it's the same for all. Give the forks numbers, and everybody takes the one with the *smaller* number first. For four guests, that's the left one. For the last guest, it's the right one, and that breaks the circle.

For two bank accounts, take the smaller account number first, no matter who's paying whom. You sort *before* you lock. That single line prevents the deadlock from the first lesson of this unit.`,
        sim(
          'dine',
          { n: 5, rule: 'left' },
          'Change the rule, and let the table run until everyone has eaten at least twice.',
          'least>=2 stuck=0',
        ),
      ),
      page(
        'The hard part is the discipline',
        `In a small program, that’s easy. In a large one, you take a lock and call a function that takes another one, somewhere deep inside, written by somebody else.

The Linux kernel has thousands of locks. It has a tool that watches the order in which they’re taken. If it ever sees both *A before B* and *B before A*, it complains, even if nothing got stuck.`,
        note('Seen so far', 'A before B: 5120|B before C: 311|B before A: 1'),
      ),
    ],
    [],
    [
      'If everybody takes locks in the same order, no circle can form. Going up is fine, even if you skip a number.',
      'Look up the rank of each lock and start with the smallest. The names themselves mean nothing.',
    ],
    [
      'A step backward in the order is all it takes to make a circle possible again.',
      'If everyone climbs in the same direction, nobody can wait for someone further down.',
    ],
    'Upward, so it’s fine.|Upward as well.|From 3 back to 1.|Skipping is allowed.|From 2 back to 1.',
  ),
  lesson(
    [
      page(
        'The careful banker',
        `A bank has 10 coins. Three builders each have a credit line. They don’t take everything at once, but step by step, and they pay it all back only when their house is finished.

The banker has to be careful. If everyone has a bit and nobody has enough, no house gets finished and no coin comes back.`,
        table('Builder,Has,Still needs/Ana,3,4/Ben,2,1/Cal,3,5'),
      ),
      page(
        'Is there a way out?',
        `Two coins are left in the bank. Can everybody still finish?

There’s one order in which everybody finishes, and one is enough. So this is a [[safe state]], and the banker can sleep.`,
        story(
          'Look=2 coins are left. Ana needs 4, Cal needs 5, and Ben needs only 1.|Ben=Ben gets 1, finishes and gives back 3. Now there are 4.|Ana=Ana gets 4, finishes and gives back 7. Now there are 7.|Cal=Cal gets 5 and finishes. All 10 coins are back.',
        ),
      ),
    ],
    [
      page(
        'Say no, although there’s enough',
        `Now Cal comes and asks for one of the two coins. There are enough. Should the banker agree?

The banker first *imagines* saying yes and checks whether there’s still an order. If not, Cal has to wait, even though the coins are right there.`,
        python(
          `lend = 3  # try 1
free, ben_needs = 4, 2

# There was enough. But who can still finish afterward?
left = free - lend
print("left:", left)
print("Ben can finish" if left >= ben_needs else "nobody can finish")`,
          'Lend only `1`.',
          'lend = 3 ~> lend = 1',
          'Ben can finish',
        ),
      ),
      page(
        'Unsafe isn’t stuck',
        `*Unsafe* sounds as if it had already happened. It only means: there’s no longer a guarantee. Perhaps someone gives back a coin early, and all goes well.

Think of driving without a spare tire. Most of the time, you’ll arrive. You just can’t promise it anymore.`,
        table(
          'State,What you can say/Safe,everybody will finish/Unsafe,probably everybody will/Stuck,nobody will',
        ),
      ),
    ],
    [
      page(
        'Who really does this?',
        `The method is beautiful, and you’ll hardly find it in an ordinary system. It needs to know in advance how much everyone could *ever* want.

But the thought behind it lives on. It’s the same as in [[admission control]]: check before you promise.`,
        tiles(
          'A general computer=Programs don’t say what they’ll need. The method **doesn’t fit**.|A machine with fixed tasks=Everything is known in advance. It **can work**.|A cloud provider=Reserves the maximum before it starts something. **Same idea**, simpler.',
        ),
      ),
    ],
    [
      'A plan on paper is a proof that it *can* work. It isn’t a promise about the next minute.',
      'One unit is free. Look for someone who needs no more than that, and take back what they give you when they’re done.',
    ],
    [
      'If there’s one order in which everyone gets done, nobody has to get stuck.',
      'Each one who finishes returns what they had, and that makes the next one possible.',
    ],
  ),
  lesson(
    [
      page(
        'Always somebody more important',
        `At the airport, there’s a line for frequent flyers. As long as someone’s in it, the others wait. On a busy day, the normal line doesn’t move for an hour.

There’s no circle here, and no [[deadlock]]. The counter works without a break. It just never works for *you*. That’s [[starvation]].`,
        runs('Priority:P P P P P P P P|Normal:- - - - - - - -'),
      ),
      page(
        'Waiting makes you more important',
        `The remedy is simple: for every minute that you wait, you get a point. Sooner or later, you’re ahead of anyone who’s just arrived.

It’s called [[aging]]. For once, getting older is an advantage.`,
        dial(
          'Minutes',
          [0, 12, 0],
          (n) =>
            'After {} minute' +
            (n === 1 ? '' : 's') +
            ', you have ' +
            n +
            ' points. New frequent flyers start with 8. ' +
            (n > 8
              ? '**You’re next.**'
              : n === 8
                ? 'A tie. **Just a moment more.**'
                : '**You’re still waiting.**'),
        ),
      ),
    ],
    [
      page(
        'Deadlock or starvation?',
        `Both feel the same if you’re the one who’s waiting. The cause and the cure are different.

A quick test: is *anyone* getting something done? If so, it’s not a deadlock.`,
        tiles(
          'Nobody moves=**Deadlock.** The cure: break the circle.|All the others move=**Starvation.** The cure: let waiting count.|Everyone moves, nobody arrives=A third kind. It’s coming up in the **next lesson**.',
        ),
      ),
      page(
        'How quickly should it rise?',
        `If the points grow slowly, unimportant jobs wait for a long time, but the important ones get what they need. If they grow quickly, everything is soon equally important, and you could do without priorities.

There’s no right number. There’s only the question: how long may the least important job wait at most? From that, you can work it out.`,
        lines('Fast:0 2 4 6 8 10|Slow:0 0.5 1 1.5 2 2.5', 'Minutes', 'Points'),
      ),
    ],
    [],
    [
      'The system is busy and work gets done. Just never yours. Think about what each minute of waiting should be worth.',
      'At the beginning, the waiting job is behind. It gains one point per tick, and a tie isn’t enough.',
    ],
    [
      'If waiting counts, everybody’s turn comes at some point.',
      'The gap is closed one tick at a time, so you can calculate when the job will run.',
    ],
  ),
  lesson(
    [
      page(
        'After you',
        `Two people meet in a hallway. Both step to the left. *Sorry!* Both step to the right. *Sorry!* And again.

Nobody’s standing still, both are friendly, and neither gets past. In computing, this is a [[livelock]]. The processor is at 100%, and nothing gets done.`,
        runs('A:left right left right left|B:left right left right left'),
      ),
      page(
        'Too polite',
        `It often starts with a well-meant repair. Someone has a [[deadlock]] and builds in: *if I can’t get the second lock, I’ll give back the first and try again.*

In reality, tiny differences usually break the pattern after a while. But *usually* and *after a while* aren’t words you’d like to read about your bank.`,
        story(
          'Grab=Both take their first lock.|Fail=Both want the other’s lock. It’s taken.|Give back=Both politely release what they have.|Again=Both try again, at the same moment. We’re back at the start.',
        ),
      ),
    ],
    [
      page(
        'A bit of chance',
        `How do people in a hallway solve it? One of them hesitates by accident. Programs can do that on purpose.

You’ve probably seen this idea before, with computers that all want to reach the same server again after an outage.`,
        choose('the same time|a random time', [
          'If both wait for {}, they **collide again**, exactly as before.',
          'If both wait for {}, one of them is **almost surely first** and gets through.',
        ]),
      ),
      page(
        'A look at the gauges',
        `From the outside, a livelock is easily confused with hard work. The processor is busy, the log is full of messages, and the fan is running.

So don’t ask *is it doing something?* Ask *is anything getting finished?* A counter for finished jobs is worth more than any number of load charts.`,
        lines('Attempts:0 40 80 120 160 200|Finished:0 0 0 0 0 0', 'Seconds', 'Count'),
      ),
    ],
    [],
    [
      'The two are awake, react and try again. It isn’t a deadlock, since nobody’s asleep. What do you call something that lives but doesn’t move forward?',
      'As long as both do the same at the same time, nothing changes. Which plan makes them different?',
    ],
    [
      'Being busy isn’t the same as making progress.',
      'One of them has to behave differently from the other. Then the problem dissolves.',
    ],
  ),
  lesson(
    [
      page(
        'The boss and the intern',
        `The boss needs the only key to the archive. The intern has it and is just putting it back. But then a colleague comes along and sends the intern off to make copies. For hours.

The boss is waiting for the colleague, without either of them knowing. The order of importance has been turned upside down. That’s a [[priority inversion]].`,
        stack('Boss: waits for the key|Colleague: gives out other work|Intern: has the key', 0),
      ),
      page(
        'A sensible scheduler gets it wrong',
        `Three tasks and one [[lock]]. Watch how a perfectly sensible scheduler does the wrong thing.

The scheduler has made no mistake. It always chose the most important task that was *ready*.`,
        walk(
          'Low works=Low takes the lock.|High arrives=High wants the lock and has to wait.|Medium arrives=Medium needs no lock. It’s more important than Low, so it runs.|Stuck=Low can’t release the lock because it never gets the core. High waits for Medium.',
          (i) =>
            stack(
              [
                'High: not there yet|Medium: not there yet|Low: has the lock, runs',
                'High: waits for the lock|Medium: not there yet|Low: has the lock, runs',
                'High: waits for the lock|Medium: runs|Low: has the lock, waits',
                'High: waits for the lock|Medium: runs and runs|Low: has the lock, waits',
              ][i],
              [2, 2, 1, 1][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Borrowed importance',
        `The solution is elegant: as long as the intern has the key that the boss is waiting for, the intern is as important as the boss.

It’s called [[priority inheritance]]. As soon as the lock is given back, the loan ends.`,
        compare(
          'Without inheritance=Medium pushes Low aside. High waits for as long as Medium likes.',
          'With inheritance=Low counts as High for a moment, finishes quickly and releases the lock. High waits only briefly.',
          runs('High:- - - - - - H H|Medium:- - M M M M - -|Low:L L - - - - L -', [6]),
          runs('High:- - - H H - - -|Medium:- - - - - M M M|Low:L L L - - - - -', [2]),
        ),
      ),
      page(
        'A true story from Mars',
        `In 1997, the Pathfinder probe landed on Mars. After a few days, it began to restart itself again and again. An important task was waiting for a lock, an unimportant one had it, and one in the middle kept the core busy.

A watchdog noticed that the important task was late and pulled the emergency brake: restart. The engineers found the cause on Earth, with an identical copy, and turned on priority inheritance by radio.`,
        lanes('Earth|Mars', '1 Restart|1>0 Data|0 Find the cause|0>1 New setting|1 Runs well'),
      ),
    ],
    [],
    [
      '',
      'Medium has a 5. Who has to be faster than Medium so that High can go on, and how much does that take?',
    ],
    [
      'Whoever holds up an important task is important for that moment.',
      'The borrowed priority only has to be enough to get past the ones in the middle.',
    ],
    'Now nobody in the middle can push in.|It can work without interruption.|The lock is free, and High is the most important.|Now nobody more important is left.',
  ),
  lesson(
    [
      page(
        'Be the detective',
        `It’s three in the morning, and a server isn’t answering. You have a list: which thread has which lock, and which one is it waiting for?

This is all you need. From each waiting thread, draw an arrow to the lock’s owner. Then put your finger on any thread and follow the arrows.`,
        table('Thread,Has,Waits for/T1,Lock A,Lock B/T2,Lock B,Lock C/T3,Lock C,nothing'),
      ),
      page(
        'One arrow too many',
        `In the list, T3 isn’t waiting for anything. So everything’s fine for now. Then things go on.

Look at T4. It waits forever and isn’t to blame. If you wanted to end a thread to solve the problem, T4 would be the wrong one.`,
        walk(
          'T1 → T2=T1 waits, T2 works.|T2 → T3=A chain of three. T3 works.|T4 → T1=T4 gets in line behind them. Still a chain.|T3 → T1=T3 needs lock A. Now the circle is closed.',
          (i) =>
            map(
              'T1:2:6|T2:5:2|T3:8:6|T4:2:9.5',
              ['T1>T2', 'T1>T2|T2>T3', 'T1>T2|T2>T3|T4>T1', 'T1>T2|T2>T3|T4>T1|T3>T1'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Let the computer do it',
        `For four threads, a finger is enough. For four thousand, you need a program. It does just what you did, a [[thread]] at a time.

You may recognize this from the course on algorithms: finding a circle in a graph. It’s one search, and it’s quick.`,
        code(
          'def stuck(t):\n    seen = set()\n    while t in waits_for:\n        if t in seen:\n            return True\n        seen.add(t)\n        t = waits_for[t]\n    return False',
          [3, 4],
          'Been here before? A circle.',
        ),
        python(
          `waits_for = {"T1": "T2", "T2": "T3", "T3": "T1", "T4": "T1"}

def stuck(who):
    seen = set()
    while who in waits_for and who not in seen:
        seen.add(who)
        who = waits_for[who]
    # Did the walk end, or did we run in a circle?
    return who in seen

print("T4:", stuck("T4"))`,
          'Let T4 wait for nobody: remove `"T4": "T1"`.',
          '"T3": "T1", "T4": "T1"} ~> "T3": "T1"}',
          'T4: False',
        ),
      ),
      page(
        'What do you do now?',
        `A circle has to be broken by somebody. The kernel can’t do that gently. Whoever loses a lock in the middle of its work leaves behind half-changed data.

So after the first shock, the real work begins: find the two places in the code that take the locks in different orders, and agree on one [[lock order]]. Otherwise you’ll be woken up again tomorrow night.`,
        steps('Draw the arrows|Find the circle|Restart one of them|Fix the order'),
      ),
    ],
    [
      page(
        'What this unit was about',
        `Four ways of not getting anywhere, and they all look alike from a distance.

If you can name what you see, you’re halfway to the solution.`,
        tiles(
          'Everyone sleeps, in a circle=**Deadlock**: agree on an order.|Everyone’s busy, nothing gets done=**Livelock**: add some chance.|One is always passed over=**Starvation**: let waiting count.|An important one waits for an unimportant one=**Priority inversion**: lend the priority.',
        ),
      ),
    ],
    [
      'Follow the arrows to the end. Is there somebody who can still work, or do you get back to the beginning?',
      'Add one arrow at a time and look for a closed circle. Someone waiting *in front of* a circle isn’t part of it.',
    ],
    [
      'A chain with someone who’s still working at the end resolves itself.',
      'The circle closes with a single arrow. Everything that comes later only gets stuck behind it.',
    ],
  ),
]
