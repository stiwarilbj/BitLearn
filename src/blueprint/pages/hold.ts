import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lengths,
  lesson,
  lines,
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
import { js, python } from '../../run/model.ts'

export default {
  2118: lesson(
    [
      page(
        '“It works” isn’t a sentence',
        `Your design is finished. Kai asks, “Can two people ever get the same telescope at ten o’clock?” You think about it, draw two arrows, and say, “No, I don’t think so.”

That’s honest, but it’s not much. You’ve looked at two or three stories. With four people and one broken line, there are 17,000 different situations. Nobody can go through them in their head, but a small program can, in a tenth of a second.`,
        lengths(
          'Stories you’ve drawn:3|Situations with two people:71|With three:928|With four:17045',
          '',
          'A key that can run out, and one person who disappears',
        ),
      ),
      page(
        'Say what must never happen',
        `Start with a rule you can check after every change. “For the ten o’clock slot, at most one person has a confirmed booking.” That’s an [[invariant]]. Even a moment with two confirmations breaks the rule.

And you need a second one, about what does have to happen: “Everyone who asks gets an answer at some point.” Without it, the best system would be one that never does anything. That would certainly never book twice.`,
        compare(
          ':shield: Nothing bad ever happens=Never two bookings for one hour. One bad moment is enough to break it.',
          ':flag: Something good happens at some point=Everybody gets an answer. Broken only if you can wait forever.',
        ),
      ),
    ],
    [
      page(
        'Try all of them',
        `Then you describe the system as a small game: in which situations can it be, and which moves are possible from each of them? The machine starts at the beginning, tries *every* move, and from there every move again, until there’s nothing new. If it ever stands in front of two bookings, it shows you the way there.

That’s [[model checking]]. It doesn’t test your program. It tests your *idea*, before the first line has been written.`,
        python(
          `one_step = False                 # try True

def moves(state):
    booked, people = state
    for i, at in enumerate(people):
        def to(now, more=0):
            return booked + more, people[:i] + (now,) + people[i+1:]
        if at == "start" and one_step:
            yield to("done", 1 if booked == 0 else 0)
        elif at == "start":
            yield to("done" if booked else "saw it free")
        elif at == "saw it free":
            yield to("done", 1)

todo, seen = [(0, ("start", "start"))], set()
while todo:
    state = todo.pop()
    if state not in seen:
        seen.add(state)
        todo += moves(state)
print(len(seen), "situations")
print("most bookings:", max(booked for booked, _ in seen))`,
          'Let everybody look and book in a single step. Set `one_step` to `True`.',
          'one_step = False                 # try True ~> one_step = True',
          'most bookings: 1',
        ),
      ),
      page(
        'Big companies do this, too',
        `Leslie Lamport, who also gave us Paxos and the logical clocks, invented a language for it: TLA+. Amazon used it to check DynamoDB before it was released. The checker found a mistake that needs 35 steps in just the right order. Nobody would have come up with this by thinking or testing.

You don’t have to know the language for an interview. But the sentence “I’d write down what must never happen, and have all the orders tried out” is worth a lot.`,
        code(
          `Book(p) ==
  /\\ state[p] = "saw it free"
  /\\ bookings' = bookings \\cup {p}
  /\\ state' = [state EXCEPT ![p] = "done"]

NeverTwice == Cardinality(bookings) <= 1`,
          [5],
          'This is what TLA+ looks like. The last line is the promise',
        ),
      ),
    ],
    [
      page(
        'What it can’t do',
        `The checker only knows the world that you’ve described to it. If you forget that a key can run out, it’ll never tell you about it. And it proves the plan, not the program: whoever then types \`>\` in place of \`>=\` still has a mistake.

That’s why there are two more lessons. In the next one, the *real* program goes through a thousand nights. And after that, we pull real cables.`,
        parts(
          'stack',
          ':ruler: The plan=Try all orders there are. Finds mistakes in the idea.|:loop: The program, in a fake world=Thousands of random nights. Finds mistakes in the code.|:bolt: The program, in the real world=Pull cables. Finds mistakes in what you believed about the world.',
        ),
      ),
    ],
  ),
  2119: lesson(
    [
      page(
        'Once every three years',
        `“Last night, an alert was missing.” Elin looks at the logs, but everything’s fine again. You try to repeat it a hundred times, and it won’t happen. So you write “couldn’t be reproduced” and close it.

It’ll come back. The mistake needs a lost answer *and* a crash within the same three milliseconds. In real life, that’s once every three years. On the other hand, there will be exactly one night on which it matters.`,
        lengths(
          'One real night:36000|One night in a fake world:0.05',
          ' s',
          'No waiting: the clock simply jumps to the next event',
        ),
      ),
      page(
        'Everything outside is fake',
        `So build a small stage. The program is real, but the network, the clock, the disks and even chance are made of cardboard, and you’re in control of all of them. “Wait 30 seconds” takes no time, because the clock jumps. The network loses whatever you want it to lose.

The practice servers in this course work the same way. When you press *Run* and 200 evenings go by, that’s exactly what’s happening.`,
        parts(
          'nest',
          ':play: Your program=The real one, not a single line changed.|:mail: Fake network=Loses, delays and doubles messages, whenever it likes.|:clock: Fake clock=Jumps from event to event. Three hours take a millisecond.|:disk: Fake disk=Forgets what wasn’t written down yet when the power goes out.',
        ),
      ),
    ],
    [
      page(
        'One number, one night',
        `The best part: all the chance in this world comes from *one* number, the [[seed]]. Night 4,711 always goes exactly the same way: the same message is lost, the same machine crashes at the same millisecond.

So if a night goes wrong, you don’t need a log. You need the number. You play it again, stop it in the middle, change a line, and play it once more. “Couldn’t be reproduced” no longer exists.`,
        python(
          `from random import seed, random

night = 1                        # try 7

seed(night)
stored = set()
for alert in range(1, 9):
    if random() < 0.15:
        print("alert", alert, "is lost")
        continue
    if random() < 0.10:
        print("alert", alert, "thanked, crash, not stored!")
        continue
    stored.add(alert)
print("night", night, "stored", len(stored), "of 8")`,
          'Play another night, and then run it a few times. Set `night` to `7`.',
          'night = 1                        # try 7 ~> night = 7',
          '/^night 7 stored/',
        ),
      ),
      page(
        'Make it worse than it really is',
        `In the real world, one message in ten thousand gets lost. If you play it like that, nothing happens on most nights. So exaggerate: one in twenty, a crash every minute, clocks that jump. The mistakes that would take years are standing in line now.

FoundationDB was built like this: first the fake world, then the database. For years, it’s been through more bad nights every night than all real machines together.`,
        flip(
          'Gentle=One night in two hundred goes wrong. You need a lot of patience.',
          'Rough=Every third night goes wrong. You’ll find it before your coffee’s ready.',
          logs('Nights:1 2 3 4 5 6 7 8 9 10 11 12', '0.2% of the messages'),
          logs('Nights:1 2! 3 4! 5! 6 7 8! 9 10 11! 12', '5% of the messages'),
        ),
      ),
    ],
    [
      page(
        'What do you ask at the end of a night?',
        `A thousand nights are useless if nobody checks how they went. After each night, ask the simple questions: is anything missing? Is anything there twice? Do all copies say the same? Does the sum add up? These are the invariants from the last lesson.

And then there’s the most important question: if I put a mistake in *on purpose*, will it be found? If all the nights stay green, it’s not the program that’s good. It’s the test that’s blind.`,
        table(
          'Question after the night|Mistake put in on purpose|Found?\nIs anything missing?|don’t send again|yes\nAnything twice?|forget the number|yes\nAll copies equal?|leave out one copy|no!!',
        ),
      ),
    ],
  ),
  2120: lesson(
    [
      page(
        'The leaflet says “consistent”',
        `You’re not writing everything yourself. The database comes from someone else, and its leaflet says, “strongly consistent, even if the network splits.” Is it true?

Kyle Kingsbury wanted to know for sure, and in 2013, the tests began: start five real servers, put a load on them, cut the network with a pair of scissors, and look at what comes out. The project’s called Jepsen, and for many well-known databases, the answer was “no”.`,
        topo(
          'user Clients:0:1x|database A:1.6:0*|database B:1.6:1*|database C:3:0.1|database D:3:1|database E:3:2',
          'Clients-A|Clients-B|A-B|C-D|D-E|A-C:cutx|B-Dx',
        ),
      ),
      page(
        'Write down only what they saw',
        `You don’t look *inside* the database, because you can’t. You only write down what everybody outside experienced: “At 5.0, Kai asked. At 7.0, the answer was 9.4.” Each request has a beginning and an end, and somewhere in between, it happened.

That’s all you need. If there’s a mistake, it can be seen in these lines. If it can’t be seen in them, it isn’t one.`,
        shifts(
          'Pilar writes:0-3 9.1|Elin writes:4-8 9.4|Kai reads:5-7* 9.4|Thabo reads:9-11* 9.4',
          's',
          '',
          'Each bar: from the question to the answer',
          12,
        ),
      ),
    ],
    [
      page(
        'Does any story fit?',
        `Now look for a story. Put one point in each bar, the moment when it “really” happened. Then read the points from left to right, as if there were only a single copy and everybody had come one after the other. Does each one see what was written last?

If there’s *one* order that fits, the database was right. If there’s none, it’s caught. That’s what [[linearizable]] means, and now you can check it.`,
        choose(
          'Kai 9.4, Thabo 9.4|Kai 9.1, Thabo 9.4|Kai 9.4, Thabo 9.1',
          [
            '{}: fits. Elin’s write happened before Kai looked.',
            '{}: fits as well. Then Elin’s write happened after Kai.',
            '{}: **no story**. Kai has already seen the new one, and Thabo came later.',
          ],
          (i) =>
            shifts(
              [
                'Pilar writes:0-3 9.1|Elin writes:4-8 9.4|Kai reads:5-7* 9.4|Thabo reads:9-11* 9.4',
                'Pilar writes:0-3 9.1|Elin writes:4-8 9.4|Kai reads:5-7* 9.1|Thabo reads:9-11* 9.4',
                'Pilar writes:0-3 9.1|Elin writes:4-8 9.4|Kai reads:5-7 9.4|Thabo reads:9-11! 9.1',
              ][i],
              's',
              '',
              '',
              12,
            ),
        ),
      ),
      page(
        '“No answer” isn’t a “no”',
        `A trap that nearly everybody steps into: Elin’s write gets no answer. Did it work? You don’t know. Maybe it never arrived, or maybe only the “thanks” got lost. So the bar has *no end*. It may happen at any time, even in ten minutes, or never.

Whoever writes it down as “failed” will later find a mistake that isn’t one. And whoever builds a program that way will book twice.`,
        table(
          'Answer|What do you know?|The bar\n“Done”|it happened|has an end\n“Refused”|it didn’t happen|take it out\nNothing at all|nothing!!|is open',
        ),
      ),
    ],
    [
      page(
        'A day for breaking things',
        `Do it with your own system, too. Choose a day on which everybody’s awake, and a mountain that isn’t observing. Write down *beforehand* what you expect: “If we pull the line in Palma, Hilo takes over within 30 seconds, and no alert is missing.” Then pull it.

If it goes as expected, you know something that you only believed yesterday. If it doesn’t, be glad about it: it’s Tuesday, 11 a.m., and everybody’s there.`,
        steps(
          'Say what you expect, in one sentence|Set a limit for when you’ll stop|Pull one cable, on one mountain|Look at what the people outside see|Write down what was different, and repair it',
        ),
      ),
    ],
  ),
  2121: lesson(
    [
      page(
        'Everything’s repaired, and it’s still down',
        `At 02:14, somebody restarts the cache. For one second, it’s empty. At 02:15, it’s back, and everything’s as it was. Only the catalog isn’t: it’s down. At 02:30, still. At 03:00, still. The cause has been gone for 45 minutes.

Usually, a system falls over because something’s broken, and it gets up when that’s repaired. This one stays down *by itself*. It’s called a [[metastable failure]].`,
        lines('Answers:100 100 0 0 0 0 0 0 0 0|The cause:0 0 100 0 0 0 0 0 0 0', '45 minutes', '%'),
      ),
      page(
        'The circle',
        `Why? Follow it around once. The cache is empty, so all 3,000 questions a second go to the database. It can do 1,000. So each answer takes ten seconds, but after one second, the visitors have already given up. The answer arrives, and nobody’s there to take it, so it doesn’t get into the cache either.

So the cache stays empty. The effect has become its own cause, and it doesn’t need the first one anymore.`,
        states(
          'empty:0:0|flooded:2.4:0|late:2.4:1.6|unused:0:1.6',
          'empty>flooded all ask|flooded>late slow|late>unused given up|unused>empty no fill',
          'empty',
        ),
      ),
    ],
    [
      page(
        'Two resting places',
        `The same system, with the same number of visitors, has two states in which it can stay. Up there, it’s fine: the cache is full, and the database is bored. Down there, it’s stuck. A small push isn’t enough to tip it over. A large one is, and then it stays down, even if the push is over.

The nasty thing about it is that it all looks healthy beforehand. 3,000 a second have been running for a year, without a problem. You just never saw how close you were to the edge.`,
        dial(
          'Questions per second',
          '800|2000|*3000|5000',
          (n) =>
            `With {} questions, the database could manage ${n <= 1000 ? '**all of them by itself**. An empty cache is just a slow minute' : `only **${Math.round(100000 / n)}%** without the cache. After a push, it stays down`}.`,
          (n) =>
            columns(
              `With a full cache:${Math.round(n * 0.08)}|With an empty one:${n}|What it can do:1000`,
              '',
            ),
        ),
      ),
      page(
        'The people who only want to help',
        `The loop often runs through something that was built in with good intentions. Whoever gets no answer asks again, three times: now it’s 9,000 a second. A machine that’s too slow is taken out by the watchman, and the others get its load on top. A line that’s building up is worked off in order, oldest first, although nobody’s been waiting for those for a long time.

Retrying helps against bad luck. Against overload, it’s gasoline.`,
        js(
          `const tries = 3                    // try 1.1
const canDo = 1000, visitors = 850

let failed = 0
for (let second = 1; second <= 8; second++) {
  // second 2: a hiccup, half of the power is missing
  const power = second === 2 ? canDo / 2 : canDo
  // everybody who failed asks again, up to the limit
  const again = Math.min(failed * tries, visitors * (tries - 1))
  const asked = visitors + again
  // overload: most of the answers come too late
  const good = asked <= power ? asked : power ** 2 / asked / 2
  failed = asked - good
  console.log(second, "asked", Math.round(asked),
    "answered", Math.round(good))
}
console.log(failed < 1 ? "back on its feet" : "still down")`,
          'Allow only one retry for every ten questions. Set `tries` to `1.1`.',
          'const tries = 3                    // try 1.1 ~> const tries = 1.1',
          'back on its feet',
        ),
      ),
    ],
    [
      page(
        'How do you get back up?',
        `Not by repairing the cause, because that’s long gone. You have to break the circle. Let in only as many as can be served, and tell the rest right away, “come back in a minute.” Then a few get an answer, the cache fills up, and after twelve seconds, you can open the door again.

It’s even better if the door is always there. Then nobody has to be awake for it. Ask yourself for each loop in your picture: “And what if this one turns the wrong way?”`,
        tiles(
          ':shield: A door in front of it=Only as many as can be served. The rest gets a quick no.|:loop: A budget for retries=One for every ten questions, not three each.|:bolt: Newest first=When there’s a backlog, help those who are still waiting.|:disk: Never waste an answer=Even a late one goes into the cache.',
        ),
      ),
    ],
  ),
  2122: lesson(
    [
      page(
        'The plan was: “then we’ll order more”',
        `Palma goes dark. That’s in the plan: as soon as a place is missing, twenty new machines are ordered in the cloud, and they’re there after six minutes. You’ve even tested it.

But tonight, it isn’t only *your* machines that are gone. Half of southern Europe is ordering replacements at the same moment, from the same order desk. And the desk itself had been running in Palma.`,
        shifts(
          'Palma:0-5 on;5-30! dark|Order:5-6 sent;6-30? no answer|Hilo:0-5 half busy;5-30! overrun',
          'min',
          '',
          '',
          30,
        ),
      ),
      page(
        'Already there',
        `The calmer plan: the spare machines are already running. If one of three places goes dark, the other two are large enough to carry everything. Nobody has to notice it, decide anything, or order. The system just goes on doing what it was doing before.

That’s called [[static stability]]: when it matters, nothing has to *change*. The fewer things have to happen in an emergency, the fewer can go wrong.`,
        flip(
          'Order when it happens=Cheap for 364 days. On day 365, five things have to work that you hardly ever use.',
          'Already there=Costs more, every day. On day 365, nothing has to happen.',
          columns('Palma:0|Hilo:20|Cape:20|Needed:60', ''),
          columns('Palma:0|Hilo:30|Cape:30|Needed:60', ''),
        ),
      ),
    ],
    [
      page(
        'What does calm cost?',
        `With two places, each one has to be able to carry everything alone: you’re paying twice. With three, each one has half of the load, so 50 percent more. With five, it’s only 25 percent more, because the missing part is spread over four.

So more and smaller places are cheaper, up to a point. Each one needs a building, a line, and somebody with a key.`,
        python(
          `needed = 60                      # machines, for tonight
dark = 1                         # try 2

for places in range(2, 8):
    left = places - dark
    if left < 1:
        print(places, "places: nobody's left")
        continue
    each = -(-needed // left)    # rounded up
    total = places * each
    more = round(100 * (total / needed - 1))
    print(f"{places} places x {each} = {total}, {more}% more")`,
          'Be ready for two dark places at once. Set `dark` to `2`.',
          'dark = 1                         # try 2 ~> dark = 2',
          "2 places: nobody's left",
        ),
      ),
      page(
        'Two kinds of work',
        `Look at your system, and separate two things. There’s the work itself: receive flashes, answer questions, sound the alarm. It’s simple, and it has to go on *always*. And there’s managing: start machines, change settings, move ranges. That’s complicated, and it breaks more often.

Build it so that the work can go on without the management. Each machine keeps the last map it knows in its own memory. If the office is closed, it carries on with yesterday’s map.`,
        parts(
          'row',
          ':wrench: The office=Starts machines, moves ranges, changes settings. May be down for an hour.|:globe: The last map=Every machine has a copy of it, on its own disk.|:bolt: The work=Flashes come in, alarms go out. Never waits for the office.',
        ),
      ),
    ],
    [
      page(
        'Something that’s never used is broken',
        `Hilo has been the reserve for two years. Nobody has ever really used it. So the password has expired, the version is old, and the disk is half full. You’ll notice all of that in the night when you need it.

Use the reserve *every day*: half of the questions always go to Hilo. Then you know that it works, because it’s working right now. Whoever wants to be sure turns one place off on purpose once a month. And yes, on a Tuesday.`,
        ladder(
          'Questions|Palma|Hilo',
          '0>1:4:12:half|0>2:18:32:half|0>1:40:46:!|0>2:60:76:all|2>0:80:94:fine',
          '1:48:dark',
        ),
      ),
    ],
  ),
  2123: lesson(
    [
      page(
        'Leilani’s mother asks',
        `“So what are you building there?” You take a deep breath and say, “We have a partitioned log with asynchronous consumers.” Friendly nodding. End of the conversation.

But if you say, “Five telescopes, and when a star explodes, all the others have to know within a minute,” there’s a question: “And if there’s no internet up there?” That’s *the* question. It’s the core of the whole system, and it came from somebody who’s never written a program.`,
        compare(
          ':box: Beginning with the parts=“We have Kafka, Cassandra and Kubernetes.” And what does it do?',
          ':telescope: Beginning with the purpose=“When a star explodes, everybody knows within a minute.” And how?',
        ),
      ),
      page(
        'Six sentences for any system',
        `What’s it for? How big is it? What are the four most important boxes? What way does *one* thing take through them? What happens when something breaks? And what was the hardest decision?

This order works for your grandmother, for a new colleague, and in an interview. Every sentence only needs what came before. If you start with the third one, the first two are missing.`,
        steps(
          'What’s it for?|How big is it? Three numbers|Four boxes and their arrows|The way of one flash|One bad night|One decision, and what it costs',
        ),
      ),
    ],
    [
      page(
        'Four boxes, not forty',
        `Your drawing has 23 programs in it, and all of them are important. For *you*. But anyone who’s seeing it for the first time can hold about four things in their head. If you show more, they won’t see more. They’ll see nothing.

So draw it like a map: first the continent, then the country, then the town. Always stay on *one* level, and only zoom in where somebody asks. Then you’ll still be on time.`,
        choose(
          'Continent|Country|Town',
          [
            'The {}: four boxes. Everyone understands it, in one minute.',
            'The {}: what’s inside the log? For those who’ll be building it.',
            'The {}: tables and fields. Only for the person who’s sitting next to you.',
          ],
          (i) =>
            topo(
              [
                'dome Mountain:0:0.5x|log Log:1.2:0.5*|database Catalog:2.4:0|speaker Alarm:2.4:1',
                'log Part A:0:0*|log Part B:0:1*|server Leader:1.4:0.5x|disk Copy A:2.8:0|disk Copy B:2.8:1',
                'chunks Segment:0:0.5*|index Index:1.4:0.5|disk File:2.8:0.5x',
              ][i],
              [
                'Mountain>Log|Log>Catalog|Log>Alarm*',
                'Part A-Leader|Part B-Leader|Leader>Copy A|Leader>Copy B',
                'Segment>Index:where|Index>File',
              ][i],
            ),
        ),
      ),
      page(
        'Write down why',
        `In two years, somebody will be standing in front of the log and asking, “Why on earth did they do it like this?” The code only says *what*. Nobody remembers the *why*, and so it’s torn out, and the old problem’s back.

Half a page per decision is enough: what was the situation? What have we decided? What else did we look at? What does it cost us? It’s called a [[decision record]]. You never change one. If you decide differently, you write a new one that points to the old one.`,
        code(
          `# 7. One log for all flashes
## Situation
2,800 a second, four readers
## Decision
One log, 3 copies, for 7 days
## Looked at
A table as a queue
## Price
One more system to run,
an alarm is 40 ms later`,
          [7, 8, 9],
          'The price is what makes it honest',
        ),
      ),
    ],
    [
      page(
        '“I’m not sure about this” is a good sentence',
        `At the end, name two things that you aren’t sure about. “I don’t know how long the election takes when half of the lines are slow. I’d measure that first.” That doesn’t sound weak. It sounds like someone who’s already been through a few bad nights.

In an interview, it also shows the other person where the interesting conversation is. Whoever claims that everything’s perfect hasn’t looked for long enough.`,
        story(
          ':quote: What you say=“The part I trust least is the switch to Hilo.”|:eye: Why=“It’s only been tried twice, and never under full load.”|:ruler: What you’d do=“Next Tuesday, we’ll send half of the traffic there for an hour.”|:check: What they’ll think=This person will tell me when something’s wrong.',
        ),
      ),
    ],
  ),
  2124: lesson(
    [
      page(
        'First light',
        `That’s what astronomers call the first night on which a new telescope looks at the sky. Everything’s been tested, and still, everyone’s on their feet. Pilar in the Andes, Thabo at the Cape, Leilani in Hilo, Elin in Palma, Kai in Alice. And you.

It’s 19:50. In ten minutes, the domes will open, for the first time all five on *your* system. And you know that something’s going to go wrong tonight. It always does.`,
        topo(
          'dome Andes:0:0|dome Cape:1.1:0|dome Hilo:2.2:0*|dome Palma:3.3:0|dome Alice:4.4:0|log Log:2.2:1.1x|database Catalog:0.9:2.1|speaker Alarm:3.5:2.1*',
          'Andes>Log|Cape>Log|Hilo>Log|Palma>Log|Alice>Log|Log>Catalog|Log>Alarm*',
        ),
      ),
      page(
        'Go through the night beforehand',
        `Take your drawing, and point at each box: “What if this one’s gone?” Then at each arrow: “What if this one’s slow? What if something comes twice, or never?” Then at each clock, each password, each number that you’ve guessed.

For each question, there are three good answers: it doesn’t matter; it repairs itself; or somebody’s called, and here’s what they’ll do. Only one answer isn’t allowed: “That won’t happen.”`,
        table(
          'If this one’s gone|then|Who’s woken up?\nOne camera|the next picture’s missing|nobody\nThe line in the Andes|the outbox fills up|nobody\nThe leader in Palma|2 s of silence|nobody\nPalma as a whole|Hilo takes over|Elin',
        ),
      ),
    ],
    [
      page(
        '00:30',
        `It’s been quiet up to now. Two messages came twice, and nobody noticed. At the Cape, the line was gone, and the outbox was full to the brim and then empty again.

Then, at half past twelve, a swarm of new satellites crosses the sky over Hilo. 40,000 flashes a second, fourteen times as many as ever before. The line grows. But at the very front, there’s a flash with an importance of 0.98, and it overtakes them all.`,
        logs(
          'The line:sat sat sat sat 0.98! sat sat|What goes first:0.98#c sat sat sat sat',
          'One star among the satellites',
        ),
      ),
      page(
        '41 seconds',
        `Hilo’s camera sees it at 00:31:07. The small program next to it cuts it out and gives it a number. The log keeps it, three times. The sifter finds that nothing has ever been there. The alarm goes off, once. And at the Cape, on the other side of the world, a telescope begins to turn.

41 seconds. It’s a star that exploded 60 million years ago, and you’re among the first five people to see it.`,
        walk(
          ':camera: 0 s=Hilo sees something that wasn’t there yesterday.|:scissors: 9 s=Cut out, numbered, into the outbox.|:list: 10 s=In the log. Two of three copies have it.|:search: 14 s=The catalog says: there’s never been anything here.|:bell: 15 s=An alarm to everyone. With a number, so it’s given only once.|:telescope: 41 s=At the Cape, the telescope has turned.',
        ),
      ),
    ],
    [
      page(
        'What stays with you',
        `You haven’t learned a list of products. You’ve learned questions: what must never happen? What if it comes twice? Who decides? What’s allowed to be old? How do we get back? With them, you can build something that nobody’s ever built before, and you can hold your own in any interview.

In the interview room, fourteen of them are waiting for you. The sun’s rising over Alice. Kai’s closing the dome. Good night.`,
        cheat(
          'Night Watch, in ten lines',
          'Purpose: One sentence, and three numbers|Shape: Four boxes, one log in the middle|Copies: Three, and two have to agree|Twice: Everything has a number|Order: Counters, not clocks|Far away: Nearby for reading, one place for deciding|No line: Write it down here, send it later|Change: Two steps, small waves, a way back|Too much: Important first, a door in front|Proof: Say it, try all orders, pull a cable',
        ),
      ),
    ],
  ),
}
