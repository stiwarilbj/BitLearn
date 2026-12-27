import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  knots,
  lanes,
  lesson,
  links,
  note,
  page,
  parts,
  plane,
  runs,
  shifts,
  stage,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
  waffle,
  type Told,
} from '../../read/model.ts'

export default {
  1812: lesson(
    [
      page(
        'A paper crown in a box',
        `Bo’s new rule is short: you only speak with the crown on your head. There’s one crown, and it lies in a box above the stage. If the box is empty, you wait until somebody puts it back.

In a program, the crown is called a [[lock]], or a mutex, for mutual exclusion. Taking it and putting it back are the only two things you can do with it. What happens in between is called the [[critical section]].`,
        stage('fox:Ivo:…|king:Mara:My turn!', 'Mara has the crown, so the fox stays quiet'),
      ),
      page(
        'What waiting looks like',
        `Two people come to the wall at the same moment, and this time there’s a crown. Nobody is quicker than the other in a way that matters.`,
        walk(
          'Ivo takes it=The box was full, so Ivo can start right away.|Mara comes=The box is empty. Mara stops here, without having read anything.|Ivo works=Read 56, write 57. Nobody can get in between, because everyone else has to wait at the box.|Ivo puts it back=Mara gets the crown and reads the wall only now. It says 57, and that’s still true when the 58 goes up.',
          (i) =>
            shifts(
              [
                'Ivo:0-1* read|Mara:0-0.02',
                'Ivo:0-1* read|Mara:0.6-1? ',
                'Ivo:0-1* read;1-2* write|Mara:0.6-2? waits',
                'Ivo:0-1* read;1-2* write|Mara:0.6-2? waits;2-3* read;3-4* write',
              ][i],
              '',
              '',
              '',
              4,
            ),
        ),
      ),
    ],
    [
      page(
        'What does the crown protect?',
        `Not the line of code. A lock protects a promise about your data, an [[invariant]]. Here, it’s this one: *the number on the wall equals the number of people inside.*

While you wear the crown, you may break that promise for a moment. You’ve let somebody in, and the wall is still wrong. That’s fine, nobody’s allowed to look. But before you put the crown back, the promise has to hold again. If you think of locks this way, it’s easy to see where they should start and end.`,
        steps('The promise holds|Crown on|It’s broken for a moment|It holds again|Crown off'),
      ),
      page(
        'It only works if everyone plays along',
        `A lock doesn’t guard anything by itself. It’s a paper crown. If somebody changes the wall without it, nothing will stop them, and nothing will complain.`,
        flip(
          'Everyone uses it=Both functions take the same crown before they touch the number. All orders are fine.',
          'One doesn’t=Reading “only quickly” without the crown is enough to see something half-done, or to build on an old value.',
          code(
            'def come():\n    with crown:\n        visitors += 1\n\ndef go():\n    with crown:\n        visitors -= 1',
            [1, 5],
          ),
          code(
            'def come():\n    with crown:\n        visitors += 1\n\ndef go():\n    visitors -= 1   # only quickly',
            [5],
          ),
        ),
        1,
      ),
    ],
    [
      page(
        'Four habits of good crown bearers',
        `Most trouble with locks comes from two things: somebody forgets one, or somebody keeps one for too long. Both can be avoided with habits, and you don’t even have to think about them after a while.

The last one sounds odd, but it’s important. If you call someone else’s function with the crown on, you don’t know how long it’ll take, or which crown it wants.`,
        cheat(
          'With a lock in your hand',
          'One promise, one lock: Write next to the lock what it protects|Use “with”: Then it’s given back even if something goes wrong|Be quick: No files, no network, no naps inside|Don’t call strangers: Finish, put it back, and then call them',
        ),
      ),
    ],
  ),
  1813: lesson(
    [
      page(
        'Can’t we just be polite?',
        `The crown has gone missing, the show starts in five minutes, and Ivo has an idea: “We’re adults. We’ll watch out for each other.” All they have is paper. Everybody can put up a note, and everybody can read the other one’s note. That’s all.

In a computer, it’s the same question: can two threads share something if they can only read and write memory, without any lock? People worked on that in the early sixties, and most of the first ideas were wrong.`,
        stage('fox:Ivo:After you!|king:Mara:After you!'),
      ),
      page(
        'What good manners have to promise',
        `Before you try out an idea, you should know what you want from it. It’s three things, and it’s easy to get two of them.`,
        parts(
          'stack',
          'Never two at once=That’s what it’s all about. An order in which both are on stage is a failure, however rare it is.|Somebody gets in=If both want to go, one of them does. “After you” forever would be safe, but not much of a show.|Nobody depends on the other=If Mara stays at home today, Ivo can still play, as often as the script says.',
        ),
      ),
    ],
    [
      page(
        'Three notes that do the trick',
        `The version that survived is from Gary Peterson, and it was published in 1981, on barely two pages. It mixes two bad ideas into a good one.

Put up your note: “I want to go”. Then turn the sign to the other name: “but you first”. Now only wait if the other one wants to go *and* the sign shows their name. If both arrive together, the sign can only show one name in the end. Whoever turned it last was the more polite one, and waits.`,
        code(
          'wants[me] = True\nsign = other\nwhile wants[other] and sign == other:\n    pass\n# on stage\nwants[me] = False',
          [1, 2],
          'The whole agreement, for two people',
        ),
      ),
      page(
        'Both come at the same moment',
        `This is the hard case, so let’s go through it slowly. Watch the sign: both write on it, and the second one wins.`,
        walk(
          'Both notes go up=“Ivo wants to go” and “Mara wants to go”. From here on, both know that they’re not alone.|Ivo turns the sign=It says “Mara”. If nothing else happened, Ivo would wait now.|Mara turns the sign=It says “Ivo”. Mara was the last one, so Mara is the one who waits.|Ivo plays=The sign shows Ivo’s name. When the note comes down afterward, Mara stops waiting and goes on stage.',
          (i) =>
            table(
              [
                'Note,Says/Ivo,up!!/Mara,up!!/Sign,–',
                'Note,Says/Ivo,up/Mara,up/Sign,Mara first!!',
                'Note,Says/Ivo,up/Mara,up/Sign,Ivo first!!',
                'Note,Says/Ivo,down!!/Mara,up/Sign,Ivo first',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Why you’ll never write this',
        `It’s beautiful, and nobody uses it. While you wait, you look at the notes again and again, and you do nothing else. For three people, it gets complicated. And there’s a nastier problem: today’s processors may show Mara’s note to Ivo a little late. The proof assumes that everybody sees the notes in the same order, and that’s not a given. You’ll meet that in unit 7.

What remains is something more useful than a recipe: you can prove that a few lines work, for every order there is.`,
        story(
          '1965=Edsger Dijkstra shows a solution for any number of threads. For two, there was already one by Theodorus Dekker.|1974=Leslie Lamport’s bakery: everybody draws a number, like at the counter.|1981=Gary Peterson needs three notes and a few lines.|Today=The processor has a special move for it. That’s the next lesson.',
        ),
      ),
    ],
  ),
  1814: lesson(
    [
      page(
        'Who guards the crown box?',
        `A lock makes sure that nobody gets in between. But a lock has to be taken, and that means: look whether it’s free, and then take it. Do you see the problem? That’s “check, then grab” again, inside the very thing that should protect us from it.

So locks can’t be made of ordinary moves, or at least not easily. Somewhere at the bottom, there has to be a single move that looks and takes at once, and that nobody can split. It’s called [[atomic]], after the Greek word for “can’t be cut”.`,
        lanes('Ivo|Box|Mara', '1>0 it’s there|1>2 it’s there|0>1 take|2>1 take'),
      ),
      page(
        'Give one, get one',
        `The simplest such move is a swap. Everybody carries a sign that says “taken”. You hold it to the hook, and in one single move, your sign hangs there and the old one is in your hand. Then you look at what you’ve got.`,
        walk(
          'At first=The hook says “free”. Ivo and Mara both hold a “taken”.|Ivo swaps=Now there’s a “taken” on the hook, and Ivo holds “free”. That means: go ahead.|Mara swaps=A “taken” goes out, and a “taken” comes back. Nothing has changed, so Mara tries again.|Ivo is done=Ivo hangs “free” back on the hook. The next swap will catch it.',
          (i) =>
            strip(
              ['taken|free|taken', 'free|taken|taken', 'free|taken|taken', 'taken|free|taken'][i],
              [i === 1 ? 0 : i === 2 ? 2 : 1],
              'Ivo|the hook|Mara',
            ),
        ),
      ),
    ],
    [
      page(
        'Your processor can do that',
        `It’s not something a programming language can make up. The hardware has to offer it, and every modern processor does. While one core swaps, it keeps that piece of memory to itself, and all the others have to wait for a moment.

There’s a small family of such moves. All of them read something, change it, and tell you what was there before.`,
        table(
          'Move,What it does at once,Good for/swap,put in a new value and get the old one,simple locks/test and set,the same but only with “taken”,simple locks/fetch and add,add something and get the old value,counters and tickets/compare and swap,write only if the old value is still there,nearly everything else',
        ),
      ),
      page(
        'Same family, different jobs',
        `You’ll rarely use these moves yourself, but it helps to know what a language gives you. Each of these is a single move, no matter how many threads there are.`,
        choose(
          'a counter|a ticket machine|a lock|the highest score',
          [
            'For {}, you want to add one and don’t care what it was before. No visitor gets lost.',
            'For {}, you want the old value as well. Everybody gets a different number, even in the same instant.',
            'For {}, a swap is enough. If the old value was “free”, you’re in.',
            'For {}, you compare first: only write 90 if there’s still an 80. If somebody was quicker, you look again.',
          ],
          (i) =>
            code(
              [
                'visitors.fetch_add(1)',
                'my_number = next_ticket.fetch_add(1)',
                'while hook.swap("taken") == "taken":\n    pass',
                'old = best.load()\nwhile score > old and not best.compare_and_swap(old, score):\n    old = best.load()',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Not free of charge',
        `Atomic moves are quick, but they aren’t ordinary moves. A core has to fetch the piece of memory for itself, and all other cores lose their copy. If one thread does that now and then, you won’t notice. If 32 threads pull at the same counter, they mostly wait for each other.

So the rule from the last lesson stays: the best thing to do with something shared is to share it less. How to build bigger things from atomic moves alone, without any lock, is the topic of unit 7.`,
        compare(
          'One thread, one counter=The piece of memory stays where it is. Every move is short.',
          'Many threads, one counter=The memory travels from core to core, and everybody waits for its arrival.',
          runs('Core 1:+1 +1 +1 +1 +1 +1', [], true),
          runs('Core 1:+1 - - +1 - -|Core 2:- +1 - - +1 -|Core 3:- - +1 - - +1', [], true),
        ),
      ),
    ],
  ),
  1815: lesson(
    [
      page(
        'Two ways to wait',
        `Bo’s office is locked, and you need a signature. You could stand at the door and try the handle every second. The moment it opens, you’re in. But you can’t do anything else, and your hand gets tired.

Or you sit down, close your eyes, and ask somebody to wake you. Now you can rest, and others can use your spot. But falling asleep, being woken and finding your papers again takes a while. If the door opens after three seconds, that was a lot of effort for nothing.`,
        versus(
          'Try the handle: you’re in at once; you can’t do anything else; good for short waits',
          'Take a nap: others can work; waking up takes time; good for long waits',
        ),
      ),
      page(
        'What does a nap cost?',
        `Trying the handle all the time is called a [[spinlock]]. In a computer, a core runs in a tiny circle and burns power. Sleeping means that the operating system puts something else on that core and brings you back later. That’s two switches, a few microseconds each, with caches that have to warm up again.`,
        dial(
          'The door is locked for',
          '0.1|1|*10|100|1000',
          (n) =>
            `If the door is locked for {} µs, looking costs **${n} µs** of work, and a nap costs about **10 µs**. ${n < 10 ? 'Keep looking.' : n === 10 ? 'That’s a draw.' : `The nap is ${n / 10} times cheaper.`}`,
          (n) =>
            shifts(
              n <= 1
                ? 'Look:0-1!|Nap:0-1? sleep;1-10! waking up'
                : n === 10
                  ? 'Look:0-10!|Nap:0-5!;5-10? sleep;10-15!'
                  : 'Look:0-100!|Nap:0-5!;5-95? sleep;95-100!',
              n <= 10 ? 'µs' : '% of the wait',
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody asks unless they have to',
        `Here’s a detail that made locks a lot cheaper. In most programs, a lock is free when you want it. Waking up the operating system just to hear “sure, go ahead” would be a waste.

In 2002, three developers showed how Linux avoids that, with the [[futex]], a fast lock in user space. Taking a free lock is a single atomic move in your own memory. The system is only called if somebody really has to wait, and when giving it back, only if somebody is asleep in front of it.`,
        table(
          'The lock says,Meaning,To take it,To give it back/0,free,one atomic move!!,–/1,taken and nobody waits,go to sleep,one atomic move!!/2,taken and somebody sleeps,go to sleep,wake somebody up',
        ),
      ),
      page(
        'It depends on where you are',
        `So what’s better? As so often, it depends on how long things take, and on who else needs the core.`,
        choose(
          'a tiny job on another core|only one single core|a lock during a disk read|a phone on battery',
          [
            'With {}, keep looking. The lock comes back in a few dozen nanoseconds, and a nap would cost a hundred times that.',
            'With {}, never keep looking. The one who has the lock needs your core to finish. You’re waiting for somebody that you’re blocking.',
            'With {}, take a nap. A disk needs thousands of times longer than waking up. Better yet: don’t read from a disk with a lock in your hand.',
            'With {}, take a nap. A core that runs in circles needs as much power as one that does something useful.',
          ],
          (i) =>
            shifts(
              [
                'Core 1:0-1* lock;1-6|Core 2:0.3-1!;1-2* lock;2-6',
                'Core:0-1* lock;1-5! looks and looks;5-6* lock',
                'Disk:0-6* lock|You:0.5-1!;1-6? sleep',
                'Core 1:0-3* lock;3-6|Core 2:0.5-1!;1-3? sleep;3-3.6!;3.6-5* lock',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Good locks do both',
        `You don’t have to choose, and mostly you can’t. Many locks look for a short while and then go to sleep, the way you did in the model. The mutex inside the Linux kernel does it, and so does the one in Go. Some even look only as long as the owner of the lock is really running on another core.

The rule behind it is worth remembering, because it fits everywhere: if you don’t know how long it will take, do the cheap thing until you’ve spent as much as the expensive one would cost. Then switch.`,
        strip('look|look|look|sleep|sleep|sleep|in', [0, 1, 2], '1 µs|5 µs|10 µs||||'),
      ),
    ],
  ),
  1816: lesson(
    [
      page(
        'One key for the whole cabinet',
        `The prop cabinet has twelve drawers and one key. Ivo needs the sword from drawer 3. Mara needs the lantern from drawer 9. They don’t want the same thing at all, and still, Mara stands behind Ivo and looks at the clock.

A single lock for everything is called [[coarse|coarse lock]]. It’s easy to get right, and a good place to start. But it makes people wait who have nothing to do with each other.`,
        shifts('Ivo:0-3* drawer 3|Mara:0-3? waits;3-6* drawer 9|Pim:0-6? waits;6-9* drawer 5', 'min'),
      ),
      page(
        'How often do two people meet?',
        `Now hang several keys next to the cabinet, and give each one a few drawers. Five people come at the same moment, and everybody wants some drawer. What’s the chance that nobody has to wait?`,
        dial(
          'Keys',
          '1|2|*4|6|12|50|100',
          (n) => {
            let p = 1
            for (let i = 0; i < 5; i++) p *= Math.max(0, 1 - i / n)
            return `With {} ${n === 1 ? 'key' : 'keys'} and five people, the chance that nobody has to wait is **${p === 0 ? 0 : Math.round(p * 100)}%**.${n === 12 ? ' That’s less than most people would guess.' : n < 5 ? ' With fewer keys than people, somebody always waits.' : ''}`
          },
          (n) => {
            let p = 1
            for (let i = 0; i < 5; i++) p *= Math.max(0, 1 - i / n)
            const k = Math.round(p * 100)
            return waffle(`Nobody waits:${k}|Somebody waits:${100 - k}`)
          },
        ),
      ),
    ],
    [
      page(
        'The biggest key in Python',
        `The most famous big lock sits inside Python itself. For more than thirty years, the usual Python has let only one thread at a time run Python code. It’s called the global interpreter lock, or [[GIL|gil]]. It made the inside simple and quick for a single thread, and it meant that eight threads on eight cores calculated no faster than one.

Replacing it took years of work, with many small locks and clever counters in its place. Version 3.13 had it as an experiment. Since 3.14, the build without the big lock is officially supported, although it’s still a separate one.`,
        compare(
          'With the big lock=Two threads take turns, even if there are two cores.',
          'Without it=Both really run at once. Now your own locks have to be right.',
          runs('Core 1:A - A -|Core 2:- B - B', [], true),
          runs('Core 1:A A A A|Core 2:B B B B', [], true),
        ),
      ),
      page(
        'How small is small enough?',
        `The more keys there are, the fewer people meet. But every key has to be taken, given back and remembered. Whoever needs two of them can get into trouble, and that’s all of unit 3.`,
        choose(
          'the whole table|one page|one row|one single cell',
          [
            'A database can lock {}. It costs almost nothing, and everybody else has to wait.',
            'A database can lock {}, with a few dozen rows on it. That’s less waiting, but strangers can still meet.',
            'A database can lock {}. That’s what most of them do when you change something, so two customers don’t notice each other.',
            'A database could even lock {}. Hardly anyone does: millions of locks would need more care than the data.',
          ],
          (i) =>
            strip(
              ['lock', 'lock|·|·|·', 'lock|·|·|·|·|·|·|·', 'lock|·|·|·|·|·|·|·|·|·|·|·|·|·|·|·'][i],
              [0],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Start big, split later',
        `It’s tempting to begin with a lock for every little thing. Please don’t. Twelve locks have many more ways to go wrong than one, and most programs never get to the point where one lock is the problem.

So start with one. Measure how long people stand in front of it. If it’s little, you’re done. If it’s a lot, first try to hold it for a shorter time. And only then, cut it into pieces, along lines that almost nobody has to cross.`,
        steps(
          'One lock|Measure the waiting|Hold it for a shorter time|Split what’s never needed together',
        ),
      ),
    ],
  ),
  1817: lesson(
    [
      page(
        'Ten people and a poster',
        `A poster hangs in the foyer. Ten people can stand in front of it and read, and nobody disturbs anybody. Now Bo comes with a brush to change the date. For that moment, nobody should read: they’d see half a date.

The crown treats everybody the same, whether they only want to look or to change something. That’s safe, but it’s a pity. In many programs, there’s a painter for every hundred lookers.`,
        stage('fox:Ada:Eight o’clock|king:Ben:Eight o’clock|dragon:Cleo:Eight o’clock'),
      ),
      page(
        'Who gets along with whom?',
        `A [[read-write lock]] has two kinds of keys. You say beforehand what you’re going to do, and the lock decides who fits together.`,
        choose(
          'two lookers|a looker and a painter|two painters',
          [
            'It’s fine to let in {} at once. Nobody changes anything, so everybody sees the same.',
            'It’s not fine to let in {} at once. The looker might see “ni” of “nine”, or one half of a pair that belongs together.',
            'It’s not fine to let in {} at once. That’s the lost update again, with a brush this time.',
          ],
          (i) =>
            shifts(
              [
                'Ada:0-3 looks|Ben:1-4 looks',
                'Ada:0-3 looks|Bo:1-3? waits;3-5* paints',
                'Bo:0-2* paints|Pim:1-2? waits;2-4* paints',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The kindness that locks somebody out',
        `“Lookers may always come in, as long as nobody is painting.” That sounds friendly. On a busy evening, somebody’s always looking. Before the last one leaves, the next one has arrived, and Bo stands there with a dry brush until midnight.

Waiting forever without anybody being at fault is called [[starvation]]. The cure is a small bit of order: once a painter waits, new lookers get in line behind.`,
        shifts(
          'Ada:0-3 looks|Ben:2-5 looks|Cleo:4-7 looks|Dan:6-9 looks|Bo:1-9? waits and waits',
          'min',
          '',
          'There’s always somebody in front of the poster',
        ),
      ),
      page(
        'Is it worth the trouble?',
        `A read-write lock has more to remember than a simple one, so taking it costs more. It only pays off if people really look at the same time, and if looking takes a while.`,
        dial(
          'Lookers for every painter',
          '1|3|*10|100',
          (n) => {
            const plain = n + 1,
              rw = 1 + Math.ceil(n / 8) * 1.3
            return `With {} ${n === 1 ? 'looker' : 'lookers'} for every painter and eight cores, a simple lock needs ${plain} rounds, and a read-write lock about **${rw.toFixed(1)}**. ${n === 1 ? 'Don’t bother.' : n === 3 ? 'It helps a bit.' : 'That’s worth it, if looking takes long enough.'}`
          },
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Rounds until everyone is done, with a third more effort for the clever lock',
            bars: [
              ['Simple lock', String(n + 1)],
              ['Read-write lock', (1 + Math.ceil(n / 8) * 1.3).toFixed(1)],
            ],
          }),
        ),
        1,
      ),
    ],
    [
      page(
        'Two lookers who want to paint',
        `One trap is left. Ada looks at the poster and finds a typo. That calls for the brush, so Ada waits until all other lookers are gone. Ben has found the same typo and waits as well. And both of them are still lookers.

Nobody will ever leave. Many libraries therefore don’t let you turn a looker’s key into a painter’s key at all. Give yours back, take the other one, and then look again: the poster may have changed in between.`,
        knots(
          'Ada|Ben',
          'Ada>Ben?! waits for|Ben>Ada?! waits for',
          'Both look, both want to paint, and both wait for the other one to stop looking',
        ),
      ),
    ],
  ),
  1818: lesson(
    [
      page(
        'Saturday, a quarter to eight',
        `The theater has grown. There are eight puppeteers now, a cabinet with sixteen drawers, and one key. On Saturdays, everyone comes at the same time, and the line goes all the way to the bus stop.

Bo has bought three more keys and has given one to each row. It’s hardly better. Why? Because the crown, the sword, the fox mask and the lantern are all in the first row.`,
        note('What people ask for', 'Crown: 24|Sword: 16|Fox mask: 12|Lantern: 10|Everything else: 38'),
      ),
      page(
        'Cut into stripes',
        `So the question isn’t only how many keys there are. It’s which drawers share one. Neighbors are often popular together, and therefore, you don’t want them on the same key. Dealing the drawers out like cards is called [[lock striping]].`,
        flip(
          'Key by row=Drawers 1 to 4 share a key. If the first row is popular, everybody meets there.',
          'Key by turns=Drawers 1, 5, 9 and 13 share a key. Neighbors now have different ones.',
          links('Drawer 1|Drawer 2|Drawer 3|Drawer 4', 'Key 1|Key 2|Key 3|Key 4', '0>0|1>0|2>0|3>0'),
          links('Drawer 1|Drawer 2|Drawer 3|Drawer 4', 'Key 1|Key 2|Key 3|Key 4', '0>0|1>1|2>2|3>3'),
        ),
      ),
    ],
    [
      page(
        'The busiest key sets the pace',
        `Let’s say one key is needed for half of all jobs. Then two people can work at most, on average, even if there are a hundred other keys and a hundred people. The same goes for shards of a database, for checkouts in a store, and for servers behind a load balancer.

And no clever distribution can split a single drawer. If everybody wants the crown, you need another idea: a second crown, or a list on which it’s reserved for later.`,
        {
          art: 'columns',
          unit: '',
          say: 'How many people can work at once, if the busiest key gets this share of all jobs',
          bars: [
            ['62%', '1.6'],
            ['50%', '2'],
            ['36%', '2.8'],
            ['25%', '4'],
          ],
        },
      ),
      page(
        'When one thing is too popular',
        `Every big system has its crown: a celebrity’s account, the product of the day, the counter for all visitors. These are the usual ways out.`,
        parts(
          'grid',
          'Make copies=If people mostly look, give everybody their own picture of it. It’s slightly old, and that’s often fine.|Split it=A counter can be ten counters that are added up when somebody asks.|Collect first=Everybody gathers ten changes on their own and then takes the key once instead of ten times.|Hand it to one person=One thread owns it. All others send letters. That’s unit 6.',
        ),
        1,
      ),
    ],
    [
      page(
        'Which lock for what?',
        `You’ve seen a paper crown, three polite notes, a swap, a nap, many keys and a brush. In everyday work, you’ll mostly need the first line of this card. It’s good to know the others for the day when the first one is too slow.

One question is still open. What if you need two keys at once, and somebody else needs the same two?`,
        cheat(
          'Pick a lock',
          'Normally: One lock, held briefly, with “with”|A single counter: An atomic add, no lock at all|Many look, few change: A read-write lock, if looking takes a while|Many unrelated things: One lock per stripe|Waiting for less than a nap: A lock that looks first and then sleeps',
        ),
      ),
    ],
  ),
} as Record<number, Told>
