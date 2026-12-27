import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  knots,
  labels,
  lesson,
  note,
  page,
  parts,
  plane,
  runs,
  shifts,
  story,
  strip,
  table,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

const tangled = 'Crown>Ivo is with|Ivo>Sword? wants|Sword>Mara is with|Mara>Crown? wants'

export default {
  1819: lesson(
    [
      page(
        'Everybody has half',
        `In the last scene, everyone needs two things: the crown and the sword. Ivo has already put on the crown and reaches for the sword. But the sword is in Mara’s hand, and Mara is waiting for the crown.

Ivo won’t give back the crown before the scene is over. Mara won’t give back the sword either. So both of them stand there, politely, until somebody turns off the lights. That’s a [[deadlock]].`,
        knots(
          'Ivo|#Sword|Mara|#Crown',
          tangled,
          'Follow the arrows, and you’ll come back to where you started',
        ),
      ),
      page(
        'It takes the wrong moment',
        `The same two people have played this scene two hundred times without any trouble. Look at the clock to see why.`,
        walk(
          'A normal evening=Ivo takes both things, plays, and gives them back. Mara comes a bit later and finds everything in its place.|Mara is early=Mara wants the sword while Ivo still has it. No harm done: Mara waits with empty hands.|The wrong moment=Both start at the same time. Each of them gets one thing, and now nobody can go on.',
          (i) =>
            shifts(
              [
                'Ivo:0-1 crown;1-4* crown and sword|Mara:5-6 sword;6-9* sword and crown',
                'Ivo:0-1 crown;1-4* crown and sword|Mara:2-4? waits;4-5 sword;5-8* sword and crown',
                'Ivo:0-1 crown;1-9! crown, waits for the sword|Mara:0-1 sword;1-9! sword, waits for the crown',
              ][i],
              'min',
              '',
              '',
              9,
            ),
        ),
      ),
    ],
    [
      page(
        'Draw a map of the evening',
        `Edsger Dijkstra liked to draw such situations as a map. To the right, you see how far Ivo is, and upward, how far Mara is. Every step moves the dot by one. In the red areas, two people would hold the same thing, so the dot can’t go there.

Now look at the corner at the bottom left of the red area. The dot can get in, but it only ever moves right and up. The mistake happens at the point where you enter the corner, and not where you finally get stuck.`,
        plane(
          'Ivo:crown|bow|sword|play|back',
          'Mara:sword|bow|crown|play|back',
          '1-4:3-4:crown|3-4:1-4:sword',
          'RUR',
          'In the yellow corner, nothing has happened yet, and still it’s too late',
          true,
        ),
      ),
      page(
        'Same crown, same sword, no trap',
        `One small change makes the corner disappear, although nobody has to wait any longer than before. You’ll see in two lessons why this always works.`,
        flip(
          'Mara takes the sword first=The two red areas stick out in different directions. Between them, there’s a corner.',
          'Mara takes the crown first=Now one area lies inside the other. Whoever gets past the crown gets the sword as well.',
          plane(
            'Ivo:crown|bow|sword|play|back',
            'Mara:sword|bow|crown|play|back',
            '1-4:3-4:crown|3-4:1-4:sword',
            '',
            '',
            true,
          ),
          plane(
            'Ivo:crown|bow|sword|play|back',
            'Mara:crown|bow|sword|play|back',
            '1-4:1-4:crown',
            '',
            '',
            true,
          ),
        ),
        1,
      ),
    ],
    [
      page(
        'How it looks from outside',
        `There’s no error message, because nothing is wrong with any single step. The website simply stops answering. Then somebody restarts it, everything works again, and the trail is gone.

So if a program hangs, look at the processor first. If it’s busy, something runs in circles. If it’s almost idle and nobody gets an answer, then everybody’s probably waiting for each other. Before you restart, ask the program where all of its threads are. You’ll see how in three lessons, in “Who’s waiting for whom?”`,
        compare(
          'Busy=Something calculates without an end.',
          'Stuck=Everyone waits, and nobody works.',
          shifts('Processor:0-8! works, works, works'),
          shifts('Processor:0-0.2!', '', '', '', 8),
        ),
      ),
    ],
  ),
  1820: lesson(
    [
      page(
        'Four cars at a crossing',
        `Four cars arrive at a crossing at the same moment, one from every side. The rule says: whoever comes from the right goes first. So the first driver waits for the second, the second for the third, the third for the fourth, and the fourth for the first.

Everybody follows the rules, and that’s why nobody moves. In real life, somebody waves. Programs don’t wave.`,
        knots(
          'North|East|South|West',
          'North>West!|West>South!|South>East!|East>North!',
          'Everyone waits for the car on their right',
        ),
      ),
      page(
        'What has to come together',
        `In 1971, Edward Coffman, Michael Elphick and Arie Shoshani wrote down when something like this can happen. There are four conditions, and all of them have to hold at the same time.`,
        parts(
          'stack',
          'Only one can have it=Two people can’t wear the same crown. With a poster that everyone only looks at, nobody would ever get stuck.|Hold one, wait for more=Ivo keeps the crown while waiting for the sword. With empty hands, waiting wouldn’t hurt anybody.|Nobody can take it away=Only Ivo can put the crown back. No one comes along and says “that’s enough”.|The waiting makes a circle=Ivo waits for Mara, and Mara waits for Ivo. A line of people who wait is no problem. A ring is.',
        ),
      ),
    ],
    [
      page(
        'You only have to break one',
        `That’s the good news. If a deadlock needs all four, you’re safe as soon as one of them is missing, and you can choose which. Each choice has its price, as you’ve seen at the table.

In programs, the last line is the usual one, because it costs almost nothing. Databases like the third one: they can undo a transaction and start it again, so taking something away doesn’t hurt much.`,
        table(
          'Remove this,And do this instead,For example/Only one can have it,make copies or share it,everybody reads their own snapshot/Hold and wait,take everything at once,book flight and hotel together/Can’t be taken away,give up after a while,a database undoes a transaction/A circle,take things in a fixed order!!,the crown always comes first!!',
        ),
      ),
      page(
        'Which one is missing here?',
        `These four things never get stuck, however many people come. Each of them has got rid of a different leg.`,
        choose(
          'a parking lot|a set menu|a train ticket|a one-way street',
          [
            'In {}, there are many spaces of the same kind. If one is taken, you use another. “Only one can have it” is missing.',
            'With {}, you order everything at once, or you don’t order. Nobody sits there with a soup and waits for a main course that somebody else has. “Hold one, wait for more” is missing.',
            'With {}, your seat is only reserved for fifteen minutes. If you don’t pay, it’s taken away again. “Nobody can take it away” is missing.',
            'In {}, everyone drives in the same direction. You can wait in a line, but never in a ring. “A circle” is missing.',
          ],
          (i) =>
            strip(
              [
                'two swords|hold and wait|no taking|circle',
                'only one|both or none|no taking|circle',
                'only one|hold and wait|time is up|circle',
                'only one|hold and wait|no taking|one direction',
              ][i],
              [i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Or simply hope for the best?',
        `There’s a fifth way, and it’s used more often than anyone admits: do nothing. If something gets stuck once a year and a restart takes ten seconds, the cure might cost more than the illness. Your own computer does it that way with many programs.

For a coffee machine, that’s fine. For a bank or a pacemaker, it isn’t. What matters is that you decide it, and that you don’t just forget about it. And somebody has to notice when it happens.`,
        versus(
          'You can live with it: it’s rare; a restart is quick; nobody loses data',
          'You can’t: people depend on it; a restart takes hours; it happens when it’s busiest',
        ),
      ),
    ],
  ),
  1821: lesson(
    [
      page(
        'A note on the wall',
        `Bo has numbered the props and put up a note: *Whoever needs several things takes them in this order. No exceptions.* Ivo needs the crown and the sword, so the crown comes first. Mara needs the same two, so the crown comes first. It doesn’t matter which one is used first in the scene.

It’s called [[lock ordering]], and it’s the most useful rule in this whole unit. It needs no extra code and no clever library, only that everybody sticks to it.`,
        note('Always from top to bottom', 'First: Crown|Second: Sword|Third: Rope|Fourth: Lantern'),
      ),
      page(
        'Why it can’t get stuck',
        `Imagine that all four have something and wait for something. Then look for the person who holds the highest number.`,
        walk(
          'Everyone has one thing=Ivo has 1, Mara has 2, Pim has 3, and Bo has 4. Everybody wants more.|Look at Bo=Bo has the highest number of all. If Bo still needs something, its number is even higher, and nobody has that.|Bo can finish=So Bo gets it, plays the scene, and gives everything back. Number 4 is free again.|And then the next one=Now Pim holds the highest number. The same goes for Pim, then for Mara, then for Ivo. There’s always somebody who can go on.',
          (i) =>
            strip(
              [
                'Ivo 1|Mara 2|Pim 3|Bo 4',
                'Ivo 1|Mara 2|Pim 3|Bo 4|free 5',
                'Ivo 1|Mara 2|Pim 3|free 4',
                'Ivo 1|Mara 2|free 3|free 4',
              ][i],
              [[0, 1, 2, 3], [3, 4], [3], [2, 3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What if things have no numbers?',
        `Then find something else that they can be sorted by. Two bank accounts have account numbers. Two rows in a table have an ID, two files have a name. Any order will do, as long as it’s the same one everywhere and never changes while the program runs.

If there’s really nothing to go by, give every object a number when it’s made. That costs one line, and you’ll be glad about it later.`,
        code(
          'def send(payer, payee, amount):\n    first, second = sorted([payer, payee], key=number)\n    with first.lock:\n        with second.lock:\n            payer.money -= amount\n            payee.money += amount',
          [1],
          'Sort first, then lock, and then don’t think about it anymore',
        ),
      ),
      page(
        'Where the rule gets broken',
        `Nobody breaks it on purpose. It mostly happens in places where you can’t see the second lock while you’re writing the first one.`,
        choose(
          'a function that you call|a list from outside|one more thing|a library',
          [
            'With {}, you hold the crown, and somewhere deep inside, it takes the rope. The order is there, but it isn’t written anywhere.',
            'With {}, the user decides about the order: “lock these three rows”. Sort them before you start.',
            'With {}, you’ve got the sword and notice that you need the crown. Give back the sword, and then take both from the top.',
            'With {}, you pass in a function of your own, and it’s called while a lock is held that you know nothing about.',
          ],
          (i) =>
            code(
              [
                'with crown:\n    decorate_stage()   # takes the rope inside',
                'for row in sorted(rows):\n    row.lock.acquire()',
                'sword.release()\ncrown.acquire()\nsword.acquire()',
                'cache.get("fox", make=lambda: load(rope))',
              ][i],
              [[1], [0], [0], [0]][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Let a machine watch the order',
        `In a large program, nobody can know all orders by heart. That’s why there are tools that take notes while the program runs: “the crown was held when somebody took the sword”. As soon as they also see it the other way around, they report it, even if nothing got stuck this time.

The Linux kernel has had such a watcher for many years, called lockdep. It doesn’t need the unlucky moment. It’s enough that both orders have happened at some point.`,
        table(
          'Seen today,Noted as,Reported?/crown then sword,crown before sword,no/sword then rope,sword before rope,no/rope then crown,rope before crown,yes: that’s a circle!!',
        ),
      ),
    ],
  ),
  1822: lesson(
    [
      page(
        'Ask everybody where they are',
        `It’s Tuesday, and nothing moves on stage. Before Bo pulls the plug, there’s one useful thing to do: walk past everyone and ask, “What have you got, and what are you waiting for?”

For a running program, that’s called a [[thread dump]]. Nearly every language can print one: a list of all threads, the line each of them is at, and in good ones, the lock it wants and who has it. It takes a second, and it’s often the only evidence you’ll ever get.`,
        code(
          '"Ivo"   waiting for <sword>, held by "Mara"\n        holds <crown>\n"Mara"  waiting for <rope>, held by "Pim"\n        holds <sword>\n"Pim"   waiting for <crown>, held by "Ivo"\n        holds <rope>',
          [0, 2, 4],
          'What a thread dump tells you, slightly simplified',
        ),
      ),
      page(
        'Turn the list into a picture',
        `Take a pen and draw an arrow from everyone who waits to the one who has what they want. You don’t need anything else.`,
        walk(
          'Ivo waits for Mara=One arrow. That alone is nothing special, it happens all day long.|Mara waits for Pim=A line of three. As long as Pim is working, everything will sort itself out.|Bo waits for Pim, too=A second arrow to the same person is fine. Pim is popular today.|Pim waits for Ivo=Now you can walk in a circle. These three will never go on by themselves, and Bo won’t either.',
          (i) =>
            knots(
              'Ivo|Mara|Pim|Bo',
              [
                'Ivo>Mara?',
                'Ivo>Mara?|Mara>Pim?',
                'Ivo>Mara?|Mara>Pim?|Bo>Pim?',
                'Ivo>Mara!|Mara>Pim!|Bo>Pim?|Pim>Ivo!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Databases do this every day',
        `A database can’t ask its users to take their rows in the right order. So it draws the arrows itself. PostgreSQL waits for a second by default, because most waiting ends on its own. If somebody’s still waiting after that, it looks for a circle.

If there is one, one transaction gets canceled with the message “deadlock detected”. Everything it did is undone, and the others go on. Your program’s job is to start the canceled one again. If you know that, such a message isn’t a catastrophe, only a line in the log.`,
        shifts(
          'Transaction A:0-2* row 1;2-3? waits;3-5* row 1 and 2|Transaction B:0-2* row 2;2-3! undone;5-8 again',
          's',
          '3 Circle found',
        ),
      ),
      page(
        'Who has to go?',
        `If you cut any one of the arrows, the circle is broken. So you’re free to choose the one that hurts the least.`,
        choose(
          'the one with the least work|the youngest one|the least important one|always the same one',
          [
            'If you send home {}, little has to be done again. MySQL does it like this and counts the rows that somebody has changed.',
            'If you send home {}, the older ones finish for sure. And everybody gets old at some point, so nobody is sent home forever.',
            'If you send home {}, the nightly report starts over, and the customer at the checkout doesn’t notice anything.',
            'If you send home {}, that one never finishes. That’s starvation, and you’ve made it yourself.',
          ],
          (i) =>
            knots(
              'Ivo|Mara|Pim',
              [
                'Ivo>Mara?|Mara>Pim?',
                'Pim>Ivo?|Mara>Pim?',
                'Ivo>Mara?|Pim>Ivo?',
                'Ivo>Mara!|Mara>Pim!|Pim>Ivo!',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'When it hangs, do this first',
        `Under pressure, everyone wants to restart right away. Take half a minute before you do. Without these notes, you’ll be standing here again next Tuesday, and you won’t be any wiser.

Take two dumps, a few seconds apart. If the same threads are at the same lines in both, they’re really stuck, and not just slow.`,
        cheat(
          'Before the restart',
          'Is the processor busy?: If not, everybody’s waiting|Print all threads: Twice, ten seconds apart|Look for locks: Who has it, who wants it?|Draw the arrows: Any circle?|Save it: And only then restart',
        ),
      ),
    ],
  ),
  1823: lesson(
    [
      page(
        'Left, right, left, right',
        `You know this from narrow corridors. Somebody comes toward you. You step to the left, they step to the left as well. You both smile and step to the right. And so on.

Nobody’s stuck here, everybody’s moving, and still, nobody gets anywhere. In programs, it’s called a [[livelock]]. It mostly appears where somebody wanted to prevent a deadlock: “If I don’t get the second thing, I’ll put back the first one and try again.” If both do that in step, they’ll do it forever.`,
        runs('Ivo:left right left right left right|Mara:left right left right left right', [], true),
      ),
      page(
        'Asleep or running in circles?',
        `From the outside, both look the same: you wait and wait, and there’s no result. On the inside, they’re opposites.`,
        flip(
          'Deadlock=Everybody sleeps. The processor is at zero, and a thread dump shows the same lines every time.',
          'Livelock=Everybody works like mad. The processor is at a hundred percent, and every dump shows different lines.',
          shifts('Ivo:0-1* crown;1-8? waits|Mara:0-1* sword;1-8? waits'),
          shifts(
            'Ivo:0-1* crown;1-1.6!;2-3* crown;3-3.6!;4-5* crown;5-5.6!;6-7* crown;7-7.6!|Mara:0-1* sword;1-1.6!;2-3* sword;3-3.6!;4-5* sword;5-5.6!;6-7* sword;7-7.6!',
          ),
        ),
        1,
      ),
    ],
    [
      page(
        'The most expensive “after you”',
        `On May 18, 2012, Facebook’s shares were sold on the stock exchange for the first time. At Nasdaq, a program calculated the opening price from all orders. When it was done, it checked whether any order had been canceled in the meantime. If so, it started again.

That was a sensible idea, but with so many people changing their minds, there was always another cancellation. The program went around and around.`,
        story(
          '11:11=The calculation is done. Somebody has canceled, so it starts again.|Again=And again. While it calculates, the next cancellations come in.|11:30=A changed version finally opens the trade, 19 minutes behind. More than 38,000 orders are left out.|2013=Nasdaq pays a penalty of 10 million dollars.',
        ),
      ),
      page(
        'Let chance decide',
        `Two people who do exactly the same will never get out of step on their own. So give them something that’s different. Both draw a number of seconds, wait for that long, and try again. How many numbers do you need?`,
        dial(
          'Seconds to choose from',
          '1|2|*4|8|16|32',
          (n) =>
            `If both draw one of {} ${n === 1 ? 'number' : 'numbers'}, they draw the same one in **${Math.round((100 / n) * 10) / 10}%** of all cases. ${n === 1 ? 'That’s the corridor.' : n < 8 ? 'Not bad, but on average, you also wait longer.' : 'A collision is rare now, and you wait for quite a while.'}`,
          (n) =>
            waffle(
              `They collide again:${Math.round(100 / n)}|One goes first:${100 - Math.round(100 / n)}`,
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Longer after every failure',
        `A short nap is good if two people meet. If a thousand meet, it’s much too short. But you don’t know beforehand how many there are. So start small and double the range after every failure. That’s called [[exponential backoff]], and the random part is the jitter.

You’ll find it everywhere: in Wi-Fi, in apps that have lost the network, and in databases that start a transaction again. Two things are often forgotten: an upper limit for the nap, and a point at which you give up and say so.`,
        code(
          'nap = 0.1\nfor attempt in range(8):\n    if try_it():\n        break\n    time.sleep(random.uniform(0, nap))\n    nap = min(nap * 2, 10)\nelse:\n    raise TimeoutError("eight attempts failed")',
          [4, 5],
        ),
      ),
    ],
  ),
  1824: lesson(
    [
      page(
        'Restart, 190 million kilometers away',
        `In July 1997, the Pathfinder probe had landed on Mars and sent pictures. After a few days, its computer started to restart by itself, again and again, and every time, data was lost. It had happened in tests on Earth as well, but so rarely that nobody could reproduce it.

The computer had many jobs, and the more important one was always allowed to go first. That sounds like a sound rule. But it had a hole, and it was in a place where nobody had looked: a lock.`,
        labels(
          'stack',
          'The bus job=Very important. It moves data between all parts, and a watchdog checks that it’s done in time.|The radio job=Important, and sometimes it takes long.|The weather job=Not important. Now and then, it writes its measurements into a list that the bus job reads as well.',
        ),
      ),
      page(
        'How the least important one won',
        `The most important job waits for the least important one, because of a job in the middle that has nothing to do with it.`,
        walk(
          'Weather takes the list=Nobody else is there, so the weather job takes the lock and starts to write.|The bus wants it=The bus job is more important, but the lock is taken. So it waits. It shouldn’t take long.|The radio comes=The radio is more important than the weather, so the weather has to stop, with the lock in its hand.|The watchdog barks=The radio talks and talks. The weather can’t finish, and the bus can’t start. Time’s up, restart.',
          (i) =>
            shifts(
              [
                'Bus:|Radio:|Weather:0-2* list',
                'Bus:2-3? waits|Radio:|Weather:0-3* list',
                'Bus:2-10? waits|Radio:3-10 talks|Weather:0-3* list;3-10? has to stop',
                'Bus:2-20? waits|Radio:3-20 talks|Weather:0-3* list;3-20? has to stop',
              ][i],
              'ms',
              i === 3 ? '20 Restart' : '',
              '',
              22,
            ),
        ),
      ),
    ],
    [
      page(
        'Lend me your importance',
        `This trap is called [[priority inversion]], and there’s an elegant way out. As long as somebody important waits for you, you count as just as important. The weather job is allowed to go first for a moment, finishes its list, gives back the lock, and is unimportant again. It’s called priority inheritance.

The operating system of the probe could do that all along. It was a setting for each lock, and for this one, it was switched off. The engineers found the error with a copy on Earth, and then they flipped the switch on Mars, by radio.`,
        versus(
          'Without lending: the weather has to stop; the radio talks; the bus waits for both',
          'With lending: the weather finishes; the bus gets its turn; the radio talks later',
        ),
      ),
      page(
        'Nobody’s stuck, but somebody’s left out',
        `Priority inversion is one way to wait forever without a deadlock. There are others, and each one has its own remedy.`,
        choose(
          'a line in front of the lock|age counts|a share for everyone|a second door',
          [
            'With {}, whoever comes first is served first. That’s fair, but it’s slower: a lock that can be grabbed by whoever is awake right now wastes less time.',
            'With {}, everybody becomes more important with every minute they wait. In the end, even the plants get their water.',
            'With {}, important jobs get 80 percent of the time, and the rest is reserved for all others. Nobody goes completely without.',
            'With {}, quick and slow jobs don’t meet at all. That’s why supermarkets have a checkout for ten items or fewer.',
          ],
          (i) =>
            shifts(
              [
                'Ivo:0-2* turn|Mara:0.5-2? ;2-4* turn|Pim:1-4? ;4-6* turn',
                'Phone:0-1 ;1-2 ;2-3 ;3-4 ;5-6 |Plants:0-4? 1, 2, 3, 4 …;4-5* 6!',
                'Phone:0-4 ;5-9 |Plants:4-5* ;9-10* ',
                'Door 1:0-1 ;1-2 ;2-3 ;3-4 ;4-5 ;5-6 |Door 2:0-6 a very long job',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'What Mars teaches on Earth',
        `You’ll probably never write software for a spacecraft. But “very important” and “can wait” are everywhere: a phone that has to keep the finger’s movements smooth, while a backup runs. A web server with two kinds of requests that share one connection.

The restarts had been seen in tests, by the way. They were rare, and nobody could explain them, so other things came first. If something strange happens once, it’s worth writing down. It’ll probably come again, and then it might be farther away.`,
        cheat(
          'If somebody never gets a turn',
          'Who holds what they need?: Follow the lock, not the job|Who’s allowed to go first?: And can they block everybody else?|Is there a line?: Or does the quickest one always win?|Do you know the longest wait?: An average hides those who wait forever',
        ),
      ),
    ],
  ),
  1825: lesson(
    [
      page(
        'Dinner after the show',
        `Five puppets sit around a table with a pot of soup. Between every two of them lies one spoon, so there are five. The soup is so thick that you need two spoons to eat it: the left one and the right one.

It’s the most famous puzzle in this field. Edsger Dijkstra used it in an exam for students in 1965, with computers and tape drives. It was Tony Hoare who turned it into five philosophers with a bowl. If all five take the left spoon at the same moment, there’s no right one left for anybody.`,
        knots(
          'Ivo|Mara|Pim|Bo|Ada',
          'Ivo>Mara!|Mara>Pim!|Pim>Bo!|Bo>Ada!|Ada>Ivo!',
          'Everyone waits for the spoon that their neighbor has',
        ),
      ),
      page(
        'Four ways to a full stomach',
        `You know all of the ideas already from the last six lessons. Now here they are together, at one table.`,
        choose(
          'one of them starts on the right|the spoons have numbers|only four may sit down|a waiter hands out pairs',
          [
            'If {}, that person doesn’t join the circle. One exception is enough to break it.',
            'If {}, everybody takes the smaller one first. Four start on the left and one on the right, so it’s the same thing in a tidy rule.',
            'If {}, five spoons lie there for four people. Somebody always gets two.',
            'If {}, nobody ever holds just one spoon. But everything has to go through the waiter, and a waiter can get busy.',
          ],
          (i) =>
            [
              knots('Ivo|Mara|Pim|Bo|Ada', 'Ivo>Mara?|Mara>Pim?|Pim>Bo?|Bo>Ada?|Ivo>Ada?'),
              table('Guest,First,Then/Ivo,1,2/Mara,2,3/Pim,3,4/Bo,4,5/Ada,1!!,5!!'),
              knots('Ivo|Mara|Pim|Bo|#free', 'Ivo>Mara?|Mara>Pim?|Pim>Bo?|Bo>free'),
              knots('#Waiter|Ivo|Mara|Pim|Bo', 'Ivo>Waiter?|Mara>Waiter?|Pim>Waiter?|Bo>Waiter?'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Not stuck isn’t the same as good',
        `At the table, you’ve seen three different things, and it’s worth keeping them apart. Can it freeze? That has to be a clear no. How many bowls get eaten? That’s how well the table is used. And who gets how many? That’s fairness.

The rule with the numbers never freezes, but it isn’t perfectly fair: some seats have it easier than others. Whether that matters depends on whether you’re serving soup or handing out exam results.`,
        {
          art: 'columns',
          unit: '',
          say: 'Bowls per evening in the model, if only the first guest starts on the right',
          bars: [
            ['Ivo', '24'],
            ['Mara', '24'],
            ['Pim', '32'],
            ['Bo', '34'],
            ['Ada', '36'],
          ],
        },
      ),
      page(
        'Where do you meet this table?',
        `Hardly ever with soup. But as soon as something needs two things that others need as well, you’re sitting at it.`,
        parts(
          'grid',
          'Two accounts=A transfer locks the payer and the payee. A thousand transfers per second, and somewhere, two of them cross.|Two services=Service A waits for B, and B asks A for something. All connections are taken by requests that wait for each other.|A pool with ten threads=Ten jobs each start a second job and wait for it. No thread is left to do the second ones.|Two files=One program renames from here to there, another one from there to here.',
        ),
        1,
      ),
    ],
    [
      page(
        'No more tangled strings',
        `Most of this unit fits into one sentence: if you need several things, always take them in the same order. The rest is for the days when that’s not possible, and for finding out what happened if somebody forgot.

So far, everyone who waited has waited for a thing. But often you’re waiting for something to happen: the curtain goes up, the soup’s ready, a letter arrives. For that, a lock is the wrong tool.`,
        cheat(
          'Against tangles',
          'One lock is enough: Then don’t take two|A fixed order: Written down, and sorted by number|A time limit: Give up, put everything back, take a random nap|Short and shallow: Don’t call strangers with a lock in your hand|A thread dump: Before you restart',
        ),
      ),
    ],
  ),
} as Record<number, Told>
