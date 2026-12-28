import {
  racks,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  ladder,
  lengths,
  lesson,
  logs,
  page,
  parts,
  race,
  shifts,
  states,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'

export default {
  2046: lesson(
    [
      page(
        'Two bosses for one mirror',
        `The telescope in Palma can only look in one direction. Two programs are allowed to steer it, one in the Andes, one at the Cape. If one of them dies, the other takes over.

One evening, the line between the two is cut. Each thinks that the other is dead, and each takes over. The mirror turns to Mira, then to Vega, then back to Mira, until a motor burns out.`,
        topo(
          'worker Andes:0:0*|worker Cape:2:0*|telescope Palma:1:1',
          'Andes-Cape:cutx|Andes>Palma:to Mira!|Cape>Palma:to Vega!',
        ),
      ),
      page(
        'Some questions need one answer',
        `Most things in Night Watch can live with two opinions for a while. A brightness that’s a second old hurts nobody. But a few questions are different. Who’s steering? Who leads this lane? Which version of the settings is valid?

Here, a wrong answer is worse than no answer. For these few questions, you build a place that’s asked by everyone, and that can never say two things at once.`,
        table(
          'Question|Two answers for a minute?\nHow bright is Mira?|fine\nHow many flashes tonight?|fine\nWho’s steering the mirror?|never!!\nWho leads lane 7?|never!!\nWhich settings are valid?|better not',
        ),
      ),
    ],
    [
      page(
        'A council that votes',
        `One computer could give the answers, but it could die. Two could disagree. So you take three or five and let them vote. Whatever more than half have agreed on is decided, and it stays decided.

The trick is in the word “half”. Two groups can’t both have more than half of the members. So even if the network is torn in two, at most one side can decide anything. This is a [[consensus]] group, and you may think of it as a small council.`,
        compare(
          ':check: Three of five=They can decide. The other two are missing, and that’s fine.',
          ':x: Two of five=They know that they’re too few. So they don’t decide anything.',
          racks('This side goes on=Seats:A* B* C*'),
          racks('This side waits=Seats:D E'),
        ),
      ),
      page(
        'Why always odd?',
        `Three seats survive the loss of one. Four seats also survive only one, because you now need three votes. So the fourth seat has cost money and a little time, and gained you nothing.

Three, five, sometimes seven. More seats don’t make a council quicker, because the leader has to wait for more votes. They only make it harder to kill.`,
        dial(
          'Seats',
          '1|3|4|*5|6|7',
          (n) =>
            `With {} ${n === 1 ? 'seat' : 'seats'}, you need **${Math.floor(n / 2) + 1}** for a decision, and **${n - Math.floor(n / 2) - 1}** may be gone.`,
          (n) => columns(`Needed:${Math.floor(n / 2) + 1}|May be gone:${n - Math.floor(n / 2) - 1}`),
        ),
      ),
    ],
    [
      page(
        'Keep it small',
        `It’s tempting to let the council decide everything. But each decision needs a trip to several seats, and there’s just one line in which they all stand. It manages thousands of small decisions a second, not millions.

So you use a lever. The council says *once* who leads lane 7. After that, this leader accepts a million flashes without asking anybody. Google’s Chubby, ZooKeeper and etcd are such councils, and behind each of them there’s a much larger system.`,
        topo(
          'crown Council:1:0*|worker Lane 1:0:1|worker Lane 2:1:1|worker Lane 3:2:1|user Millions:0:2|user of:1:2|user flashes:2:2',
          'Council>Lane 1:you lead|Council>Lane 2:you lead|Council>Lane 3:you lead|Millions>Lane 1|of>Lane 2|flashes>Lane 3',
        ),
      ),
    ],
  ),
  2047: lesson(
    [
      page(
        'It looks like a folder',
        `What does such a council remember? Not much: a few hundred names, arranged like folders, and a small value for each. Who belongs to which mirror, what’s on tonight’s plan, which programs are alive.

Every seat holds the whole tree in memory. That’s why reading is quick, and why it has to stay small.`,
        code(
          `/night-watch
  /mirrors
    /palma     "belongs to Elin's program"
    /andes     "belongs to Pilar's program"
  /plan
    /tonight   "Mira, Vega, Algol"
  /alive
    /finder-1
    /finder-2`,
          [2, 5],
          'Everything Night Watch has to agree on fits on a page',
        ),
      ),
      page(
        'All changes in one line',
        `Inside, the tree is built from something you know well by now: a log. Each change is a line, the council votes on it, and it’s only valid when more than half have it. Every seat plays the lines in the same order, so every seat has the same tree.

That’s also why there’s never “at the same time” here. Of two changes, one always comes first, and all agree on which.`,
        logs(
          'Seat 1:palma=Elin plan=Mira +finder_1 andes=Pilar|Seat 2:palma=Elin plan=Mira +finder_1 andes=Pilar|Seat 3:palma=Elin plan=Mira +finder_1'.replaceAll(
            '=',
            '_',
          ),
          'Seat 3 is a line behind. The change is valid anyway',
        ),
      ),
    ],
    [
      page(
        'Each value has a version',
        `Pilar reads the plan, thinks for a minute, and writes it back with one more star. In that minute, Elin has done the same. Without any protection, Elin’s star would vanish, and nobody would be told.

So every value has a version. You don’t say “write this”, you say “write this if it’s still version 7”. If not, you get a no, read again, and try again. It’s the same trick as in your key-value store.`,
        ladder(
          'Pilar|Council|Elin',
          '1>0:0:12:version 7|1>2:4:16:version 7|0>1:30:42:mine, if 7|1>0:42:54:ok, now 8|2>1:50:62:mine, if 7|1>2:62:74:no, it’s 8',
          '1:42:8',
        ),
      ),
      page(
        'Notes that vanish with you',
        `One kind of entry is particularly useful. A program can leave a note that only exists as long as the program does. It sends a sign of life every few seconds, and if that stops, the council removes the note. ZooKeeper calls this an [[ephemeral node]].

With that, a list of all finders who are alive writes itself. Nobody has to clean up after a crash, least of all the one who crashed.`,
        choose(
          'is running|crashes|is cut off for 3 s|is cut off for 5 minutes',
          [
            'Finder 2 {}, sends its sign of life, and **its note stays**.',
            'Finder 2 {}, and a few seconds later, **its note is gone**. The others see that.',
            'Finder 2 {}. That’s shorter than the limit, so **nothing** happens.',
            'Finder 2 {}. Its note is **gone, although it’s alive**. It has to notice that, too.',
          ],
          (i) =>
            logs(
              [
                'Alive:finder_1 finder_2 finder_3',
                'Alive:finder_1 finder_2~ finder_3',
                'Alive:finder_1 finder_2 finder_3',
                'Alive:finder_1 finder_2! finder_3',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Reading isn’t free of traps',
        `Writes go to the leader. Reads are often answered by the seat next to you, which is quicker. But this seat might be a line behind. If Pilar changes the plan and calls Elin, Elin might read the old one from another seat.

Most councils let you choose. A quick read may be a moment old. A strict one first makes sure that it knows the latest state, and costs an extra trip.`,
        flip(
          'Ask the nearest seat=1 ms, and perhaps a line behind.',
          'Ask the council=A trip to the others, and certainly the latest.',
          topo(
            'user Elin:0:1|server Near:1:1*|crown Leader:2:0|server Far:2:2',
            'Elin>Near:1 ms*|Leader-Near~|Leader-Far~',
          ),
          topo(
            'user Elin:0:1|server Near:1:1|crown Leader:2:0*|server Far:2:2',
            'Elin>Near*|Near>Leader:what’s new?*|Leader>Far*',
          ),
        ),
      ),
    ],
  ),
  2048: lesson(
    [
      page(
        'The one with the key fell off the mountain',
        `A lock is easy: one takes it, the others wait, and when it’s done, it gives it back. On a single computer, that’s all there is to it.

But here, whoever holds the lock may be gone forever, with the lock in its pocket. The others can’t know that. They stand in front of a closed door behind which there’s nobody left. So no lock in a distributed system may last forever.`,
        shifts(
          'A:0-3 works;3-4! crashes|The lock:0-20* belongs to A|B:4-20? waits|C:9-20? waits',
          's',
          '',
          'A is gone, and B and C are still waiting politely',
        ),
      ),
      page(
        'A lock that runs out',
        `So you only lend it: this belongs to you for ten seconds. If you need it for longer, ask again before the time is up. That’s a [[lease]].

If A is alive, it extends its lease every few seconds and can work all night. If it’s dead, nobody extends anything, and after ten seconds at most, the door opens by itself. Nobody has to decide whether A is really dead.`,
        shifts(
          'A:0-8 works;8-9! dies|Lease:0-3 +10 s;3-6 +10 s;6-16 +10 s|B:0-16? waits;16-24* works',
          's',
          '8 A dies',
          'The last extension was at 6, so the lease ends at 16',
        ),
      ),
    ],
    [
      page(
        'How long is long enough?',
        `A long lease means a long wait after a crash. A short one means that a small hiccup in the network is enough to lose it. There’s no perfect number, just a good habit: extend it three or four times before it could run out. Then a lost message or two don’t matter.

Turn the length, and see what one crash costs.`,
        dial(
          'Lease',
          '2|5|*12|60',
          (n) =>
            `A lease of {} seconds: after a crash, up to **${n} s** of standstill. A hiccup of 3 s ${n < 4 ? '**takes the lock away** from a healthy program' : 'does no harm'}.`,
          (n) => columns(`Lease:${n}|A hiccup:3`, ' s'),
        ),
      ),
      page(
        'Whose clock is it?',
        `The lease ends after ten seconds, but by whose clock? A’s clock might be slow. Then A thinks that it still has a second, and the council has already given the lock to B.

So both sides are careful, each in its own direction. A counts from the moment in which it *asked*, not when the answer arrived. And the council waits a little longer than it said. This way, a small difference between the clocks doesn’t matter.`,
        shifts(
          'A thinks:0-9 mine;9-20? gone|Council thinks:1-12 A has it;12-20* free',
          's',
          '',
          'A stops early, the council opens late, and in between lies the safety margin',
        ),
      ),
    ],
    [
      page(
        'Where you’ll meet it',
        `Leases are everywhere, once you look for them. Tap a few. Your computer has its address in the network only on loan. A leader in a database is a leader until its lease ends. And a reserved seat in a cinema is yours for eight minutes, while you type in your card number.

The idea behind all of them is the same: if you can’t be sure that somebody will give something back, only lend it.`,
        parts(
          'grid',
          ':home: Network address=Yours for a day. If you leave, it’s free again.|:crown: Leader of a range=For a few seconds, extended again and again.|:clock: Seat in the cinema=Eight minutes to pay.|:lock: Lock on a file=Half a minute, and the editor extends it.',
        ),
      ),
    ],
  ),
  2049: lesson(
    [
      page(
        'Just checked. Really.',
        `Program A is careful. Before each command, it checks whether the lease is still valid. Yes, four more seconds. Then its computer freezes, because the memory is being cleaned up. For twelve seconds, nothing moves.

Then it goes on as if nothing had happened. The next line in the program says “turn the mirror”. It has checked, after all. But that was twelve seconds ago, and the mirror has belonged to B for a while now.`,
        shifts(
          'A:0-4 works;4-5 checks;5-17? frozen;17-19! turns|Lease:0-9 A;9-24 B|B:9-24 works',
          's',
          '9 runs out',
          'Between checking and doing lie twelve seconds that A knows nothing about',
        ),
      ),
      page(
        'You can’t check your way out',
        `Couldn’t A check again, right before the command? Of course. Then the pause just happens between *that* check and the command. However close you move them together, there’s always a gap, and a program doesn’t notice that it’s been asleep.

So the one who wants to do something can’t be the one who guarantees it. Somebody else has to look: the mirror itself.`,
        steps(
          'A checks: the lease is valid|A gap, as small as you like|A turns the mirror|Did anything happen in the gap? A can’t know',
        ),
      ),
    ],
    [
      page(
        'A number on every lock',
        `Each time the council gives out the lock, it also gives out a number, one higher than the last. A had number 33. B got 34. Every command to the mirror has to carry its number.

The mirror remembers only one thing: the highest number it’s ever seen. If a 33 comes after a 34, it’s a command from yesterday’s boss, and the mirror refuses. This is a [[fencing token]].`,
        ladder(
          'A|Mirror|B',
          '0>1:0:12:Mira, 33|2>1:30:42:Vega, 34|0>1:58:70:Mira, 33|1>0:70:82:too old',
          '1:12:33|1:42:34',
        ),
      ),
      page(
        'The mirror has to join in',
        `There’s a catch, and it’s an honest one: whatever you want to protect must be able to compare two numbers. A database can do it with a condition in the write. A store for files often can, too. An old motor controller can’t.

Then you put something in front of it that can: a tiny service that alone may talk to the motor, and that knows the last number.`,
        choose(
          'A database|A file store|An old motor',
          [
            '{} can help: `WHERE token <= 34`. If no row changes, you were **too late**.',
            '{} can help: “write only if the version is still this one”. Many have that **built in**.',
            '{} knows nothing about numbers. So a **small guard** in front of it checks them, and nobody else has the cable.',
          ],
          (i) =>
            topo(
              [
                'worker A:0:0|worker B:0:1|database Table:1:0.5*',
                'worker A:0:0|worker B:0:1|chunks Files:1:0.5*',
                'worker A:0:0|worker B:0:1|shield Guard:1:0.5*|telescope Motor:2:0.5',
              ][i],
              ['A>Table:33|B>Table:34', 'A>Files:33|B>Files:34', 'A>Guard:33|B>Guard:34|Guard>Motor'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two kinds of locks',
        `Ask yourself what happens if two programs do have the lock at the same time for once. If it only means that some work is done twice, a simple lock is fine. You just want to save effort.

If it means that data gets destroyed or a motor burns, then the lock alone is never enough. It keeps the peace nearly always. The number takes care of the rest.`,
        compare(
          ':wrench: To save work=Two programs make the same small picture. Annoying, and harmless.',
          ':shield: To be right=Two programs turn one mirror. Here, you need the number.',
        ),
      ),
    ],
  ),
  2050: lesson(
    [
      page(
        'Is it time yet? And now?',
        `The settings change three or four times a day. A thousand programs want to know about it as soon as possible. The simple way: each of them asks once a second.

That’s 86 million questions a day, and four of them have an interesting answer. And if you ask less often, the programs believe something old for longer. You pay on one side or on the other.`,
        columns(
          'Questions a day:86400000|Changes a day:4',
          '',
          'A thousand programs, one question each second',
        ),
      ),
      page(
        'Don’t call us, we’ll call you',
        `So you turn it around. A program says once: “Tell me when this changes.” The council remembers that, and sends a short note when it happens. That’s a [[watch]].

Now there’s silence as long as nothing happens. And if something does, everybody knows within milliseconds. It’s both cheaper and quicker, which doesn’t happen often.`,
        flip(
          'Ask every second=A thousand questions a second, all day long.',
          'Be told=Silence. And then one note to everybody.',
          ladder(
            'Program|Council',
            '0>1:0:8:new?|1>0:8:16:no|0>1:22:30:new?|1>0:30:38:no|0>1:44:52:new?|1>0:52:60:yes!',
          ),
          ladder('Program|Council', '0>1:0:8:tell me|1>0:44:52:changed!', '1:44:!'),
        ),
      ),
    ],
    [
      page(
        'The note that never came',
        `Then the network has a hiccup, just when a note is on its way. Now the program is calm and wrong, possibly for weeks. That’s worse than asking every second, because then at least the next question would have helped.

So after every interruption, the program has to say what it saw last: “I’m at change 41.” Then the council sends 42 and 43. You know this idea from the log. It’s a bookmark.`,
        walk(
          ':check: Connected=Change 41 arrives. The program remembers: 41.|:network: Gone=The line is down for eight seconds. Meanwhile, 42 and 43 happen.|:play: Back=“I’m at 41. What did I miss?”|:mail: Caught up=42 and 43 arrive, in the right order.',
          (i) =>
            logs(
              [
                'Council:39 40 41|Program:39 40 41',
                'Council:39 40 41 42 43|Program:39 40 41',
                'Council:39 40 41 42 43:3 41!|Program:39 40 41',
                'Council:39 40 41 42 43|Program:39 40 41 42+ 43+',
              ][i],
            ),
        ),
      ),
      page(
        'That it changed, not how often',
        `Some councils only tell you *that* something has changed. If the plan changes three times in quick succession, you may get one note and read the third version. You’ll never see the second.

For settings, that’s perfect, because only the last one counts. For an account to which money is added, it would be a disaster. So: states are fine with a watch. Events belong in a log.`,
        table(
          'You want to know|Use\nwhich settings are valid now|a watch\nwho’s leading at the moment|a watch\nevery flash that came in|a log\nevery change to an account|a log',
        ),
      ),
    ],
    [
      page(
        'A thousand at the same moment',
        `A change is announced, and a thousand programs read the new settings within the same ten milliseconds. Then they all restart their connections, all at once. A tool against load has just created one.

Two habits help. Send the new value along with the note, so that nobody has to ask. And let each program wait for a small random time before it does anything expensive.`,
        compare(
          ':bolt: All at once=A thousand restarts in one second.',
          ':wait: With a little chance=A thousand restarts, spread over a minute.',
          columns('0 s:1000|20 s:0|40 s:0|60 s:0'),
          columns('0 s:250|20 s:250|40 s:250|60 s:250'),
        ),
      ),
    ],
  ),
  2051: lesson(
    [
      page(
        'A hundred candidates',
        `Night Watch has a job that must run exactly once: every hour, somebody has to sum up the night. A hundred programs could do it. They agree on it with the council: whoever is the first in line leads. The others wait until it’s their turn.

Each one puts a note into the same folder, and the council numbers the notes. If a program dies, its note vanishes by itself. So the line is always correct.`,
        logs(
          '/leader:001_Ada 002_Bo 003_Cy 004_Dee 005_Eva 006_Finn',
          'The lowest number leads. The others are next in line',
        ),
      ),
      page(
        'Everybody up!',
        `Ada is done and leaves. How do the others find out? The first idea: everyone watches the leader. Then 99 programs wake up, 99 ask who’s first, and 98 go back to sleep.

It gets worse if the leader leaves often. The council is busy with nothing but waking and asking, although only one of them had to know. People call this the [[thundering herd]].`,
        topo(
          'crown Ada:1.5:0|worker Bo:0:1*|worker Cy:1:1*|worker Dee:2:1*|worker Eva:3:1*',
          'Ada-Bo|Ada-Cy|Ada-Dee|Ada-Eva',
        ),
      ),
    ],
    [
      page(
        'Just watch the one in front',
        `At a bakery, nobody watches the counter all the time. You watch the person in front of you. When they’re served, you’re next.

The programs do the same. Number 3 watches number 2, and number 2 watches number 1. If Ada leaves, only Bo gets a note. It’s one message, whether there are ten in line or ten thousand.`,
        walk(
          ':list: In line=Everyone watches the one in front.|:play: Ada leaves=Only Bo wakes up, looks at the line, and sees: I’m first.|:x: Cy crashes=Dee wakes up. It isn’t first, so it now watches Bo.|:check: Quiet=Two notes for two events. Everyone else slept through it.',
          (i) =>
            topo(
              [
                'worker Bo:1:0|worker Cy:2:0|worker Dee:3:0|crown Ada:0:0*',
                'crown Bo:1:0*|worker Cy:2:0|worker Dee:3:0',
                'crown Bo:1:0|worker Dee:3:0*',
                'crown Bo:1:0|worker Dee:3:0',
              ][i],
              ['Bo>Ada|Cy>Bo|Dee>Cy', 'Cy>Bo|Dee>Cy', 'Dee>Bo*', 'Dee>Bo'][i],
            ),
        ),
      ),
      page(
        'Leading is also just a lease',
        `Bo leads now. But “leading” isn’t a feature of Bo. It’s a note in the council that runs out if Bo stops sending signs of life. So everything from the last two lessons applies: Bo has to extend it, has to stop if it can’t, and has to send its number with everything it does.

A leader who can’t reach the council must assume that it’s no longer one.`,
        states(
          'waits:0:0|leads:1:0|unsure:2:0|stops:1:1',
          'waits>leads first|leads>unsure no answer|unsure>leads answer|unsure>stops lease over|stops>waits back in line',
          'leads',
        ),
      ),
    ],
    [
      page(
        'Do you need a leader at all?',
        `A leader is convenient, and it’s also a bottleneck and a small standstill whenever it changes. So ask first whether the work could simply be split up. If each of the hundred programs sums up its own stars, nobody has to lead.

And sometimes, twice does no harm. If two programs write the same sum into the same row, you’ve wasted a second of computing time, and saved yourself a whole council.`,
        parts(
          'row',
          ':cut: Split it=Each one takes its own stars. The most comfortable way, if it’s possible.|:copy: Let it happen twice=If the result is the same, nobody’s hurt.|:crown: Choose a leader=If there’s one mirror, one order, or one hand on the lever.',
        ),
      ),
    ],
  ),
  2052: lesson(
    [
      page(
        'It’s so reliable, let’s put more in',
        `The council hasn’t failed for two years. That gets around. First, somebody saves the settings there, which is fine. Then a counter. Then signs of life from every device, and last week, small pictures. After all, it’s the safest place in the house.

And it’s the narrowest. Each change goes to every seat, is written to every disk, and stands in one single line. More seats make that slower, not faster.`,
        shifts(
          'Year 1:0-2 leaders|Year 2:0-2 leaders;2-4 settings|Year 3:0-2 leaders;2-4 settings;4-9 a counter|Year 4:0-2 leaders;2-4 settings;4-9 a counter;9-20! signs of life, pictures',
          '',
          '10 its limit',
          'Nobody decided this. It grew',
        ),
      ),
      page(
        'When the smallest thing falls',
        `One evening, there are 5,000 new sensors, and each sends a sign of life every second. The council gets slower. A program can’t extend its lease in time. It loses the lock, reports that, tries again, and causes even more load. A minute later, nobody has a lock anymore.

The sensors weren’t important at all. But they stood in the same line as the most important thing you have.`,
        walk(
          ':phone: 20:00=5,000 sensors begin to report every second.|:snail: 20:04=One decision takes 80 ms instead of 2.|:clock: 20:05=The first leases run out, although everyone’s alive.|:loop: 20:06=Everyone tries again at once. Even more load.|:x: 20:07=No leaders, no locks, no telescope.',
          (i) =>
            columns(
              ['At 8 pm:2', '4 minutes later:80', '5 minutes:400', '6 minutes:2000']
                .slice(0, i + 1)
                .join('|'),
              ' ms',
              'How long one decision takes',
            ),
        ),
      ),
    ],
    [
      page(
        'Three questions at the door',
        `Before something goes in, you ask three questions. Is it small? Does it rarely change? Would it be a disaster if two places had different opinions? If all three get a yes, it belongs there.

Usually, only the *pointer* has to go in. Not the picture, but the address of the store that holds it. Not the counter, but who keeps it.`,
        choose(
          'Who leads lane 7|A small picture|Signs of life|A flash counter',
          [
            '{}: small, rare, and two answers would be bad. **Come in.**',
            '{}: 200 KB, and new ones all the time. **Keep the address** here, and the picture elsewhere.',
            '{}: 5,000 a second. Let each site watch its own devices, and **only report changes**.',
            '{}: 2,800 a second, and nobody minds if it’s a second old. Count **in the log**.',
          ],
          (i) =>
            table(
              [
                'Small|Rare|One answer\nyes|yes|yes',
                'Small|Rare|One answer\nno!!|no!!|no',
                'Small|Rare|One answer\nyes|no!!|no',
                'Small|Rare|One answer\nyes|no!!|no',
              ][i],
            ),
        ),
      ),
      page(
        'What if it’s gone for a while?',
        `Good systems use the council, but they don’t need it every second. If it’s silent, everyone goes on with what was last decided. The leader of lane 7 still leads it until its lease ends. The settings are in memory.

You just can’t change anything: no new leaders, no new settings. That’s a pause you can live with for a few minutes. So test it. Switch the council off on a quiet afternoon and see who falls over.`,
        table(
          'The council is silent|Still works|Doesn’t\nLogs|writing and reading|a new leader\nMirrors|whoever has the lease|a change of program\nSettings|the last ones|new ones\nThe new sensor list|nothing!!|it asked for every message',
        ),
      ),
    ],
    [
      page(
        'One council, many tenants',
        `If ten teams share a council, one of them can ruin it for all the others. So give each a limit: so many writes a second, so many megabytes. Or give the most important ones a council of their own. It’s only three small machines.

And measure. Who writes how much? If you can answer that within a minute, the evening with the sensors will be a short one.`,
        lengths(
          'Log:4|Telescopes:10|Settings:1|Sensors:5000',
          'writes per second',
          'Who’s the noisy one? One look is enough',
        ),
      ),
    ],
  ),
  2053: lesson(
    [
      page(
        'One mirror, many hands',
        `Now you put it together. The mirror in Palma may only be steered by one program at a time. There are two of them on different continents, and either can fail. The line across the Atlantic is cut four times a year.

What you promise the astronomers: the mirror never gets commands from two programs. And if a program dies, the other one takes over within half a minute.`,
        topo(
          'worker Andes:0:0|worker Cape:2:0|crown Council:1:0.6*|shield Guard:1:1.5|telescope Mirror:1:2.4',
          'Andes-Council|Cape-Council~|Andes>Guard:33|Cape>Guard~|Guard>Mirror',
        ),
      ),
      page(
        'One turn of the mirror, step by step',
        `Follow a command from the wish to the motor. There are three independent safeguards in it. The council makes sure that there’s usually only one boss. The lease makes sure that a dead one doesn’t block it. And the number makes sure that even a confused one can’t do any harm.`,
        walk(
          ':crown: Ask=The program in the Andes asks the council for the mirror. It gets it for 12 seconds, with number 33.|:loop: Extend=It asks again every 3 seconds, and counts from the moment of the question.|:telescope: Command=“To Mira, number 33.” Only if its lease lasts for at least 2 more seconds.|:shield: Compare=The guard in Palma has seen 33 so far. Fine, go on.|:pin: Turn=The motor turns. The guard writes down who gave the command.',
        ),
      ),
    ],
    [
      page(
        'Where does the council sit?',
        `Three seats in Palma would decide in a millisecond. But if Palma goes dark, there’d be no council for the other telescopes, either. So the seats are spread across mountains, and each decision takes a trip across an ocean.

That’s all right here. A lease is extended every three seconds, and 80 milliseconds don’t matter. You’d never put the flashes through it, though.`,
        race(
          '3 seats in Palma:2|Palma, Andes, Cape:80|All five mountains:84',
          'ms',
          'One decision. The first one is quick and dies with Palma',
        ),
      ),
      page(
        'Go through the bad night',
        `Four accidents in one night. For each of them, you know which safeguard helps, and how long the mirror stands still.

Look at the last row. If the *guard* in Palma dies, nothing helps, because there’s only one mirror and one guard. The mirror stands still, and that’s what should happen. Standing still is safe.`,
        table(
          'What happens|What helps|Standstill\nA program freezes|the number|up to 12 s\nThe line is cut|its lease ends|up to 12 s\nA seat dies|the others vote|none\nA program crashes|its lease ends|up to 12 s\nThe guard dies|nothing, and that’s right|until it’s back!!',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the council',
        `A small group that votes, a lock that runs out, and a number that only goes up. With these three, you can answer the question “who’s in charge?” in nearly every system.

And you’ve learned to leave the council alone. It decides rarely, and that’s its strength. The large things come now: pictures of four gigabytes each, a thousand a night, from five mountains.`,
        cheat(
          'Who’s in charge?',
          'Council: 3 or 5 seats, more than half decides|Tree: Small values, each with a version|Lease: Lend it, extend it 3 or 4 times|Number: Whoever comes with an old one is refused|Watch: Be told, and ask what you missed|In line: Watch the one in front of you|Not in here: Large things, frequent things, and counters',
        ),
      ),
    ],
  ),
}
