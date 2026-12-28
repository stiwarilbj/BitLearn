import {
  bands,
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
  logs,
  page,
  parts,
  race,
  racks,
  shifts,
  states,
  steps,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2078: lesson(
    [
      page(
        'Too much for one kingdom',
        `The catalog has forty billion entries. That’s about 4 TB, and one leader in Palma has to approve every single change. The council from unit 5 works well, but it’s one council for everything. It’s like a country in which the queen signs every parking ticket.

So the catalog is cut up. Not by mountain this time, but by name: A to C, D to H, and so on.`,
        bands(
          'Catalog:0-20 A to C,20-40 D to H,40-46 Mi*,46-70 Mu to S,70-100 T to Z',
          100,
          '0 A|100 Z',
          'Each piece is about 512 MB. There are 8,000 of them',
        ),
      ),
      page(
        'Each piece governs itself',
        `Such a piece is called a [[range]]. It has three copies on three machines, one of them is its leader, and together they keep a small log. It’s exactly the council you know, only 8,000 times, and each one is responsible for a tiny part of the world.

If a machine dies, a few hundred ranges need a new leader. All the others don’t even notice.`,
        racks(
          'Machine 1=copies:A* D M|Machine 2=copies:A D* M|Machine 3=copies:A D M*',
          'Three ranges, three copies each. The marked ones lead',
        ),
      ),
    ],
    [
      page(
        'Who has “Mira”?',
        `The entries are sorted by name, so there’s a small table that says where each range begins. Whoever looks for Mira searches this table, finds the right range, and asks its leader.

It’s the index server from the large store, once again. And because the table is small and rarely changes, everyone keeps a copy of it. If the copy is out of date, the machine that’s asked says, “not here anymore, look it up again.”`,
        python(
          `from bisect import bisect_right

starts = ["A", "D", "Mi", "Mu", "T"]    # sorted
server = [1, 2, 3, 1, 2]                # who leads it

def find(star):
    i = bisect_right(starts, star) - 1
    return f"{star}: range {starts[i]}.., server {server[i]}"

print(find("Mira"))
print(find("Vega"))

# cut the range T.. in two
# starts.insert(5, "V"); server.insert(5, 3)
print("later:")
print(find("Vega"))`,
          'Cut off a new range that begins with V. Remove the first `#` in front of `starts.insert`.',
          '# starts.insert(5 ~> starts.insert(5',
          '/later:\\nVega: range V.., server 3$/',
        ),
      ),
      page(
        'Too large? Cut. Too busy? Cut as well.',
        `If a range grows beyond 512 MB, it’s cut in the middle. That takes a moment, because nothing has to be copied: both halves already are on the same three machines. Only then does one of them move, quietly, to a machine with more room.

A range can also be cut because it’s *busy*. If everybody looks at Mira tonight, Mira gets a range of its own.`,
        flip(
          'Before=One range, and half of all writes.',
          'After=Mira’s neighbors live somewhere else now.',
          columns('A to L:22|M:53|N to Z:25', '% of writes'),
          columns('A to L:22|Ma:12|Mi:30|Mu:11|N to Z:25', '% of writes'),
        ),
      ),
    ],
    [
      page(
        'Why sorted, and not scattered?',
        `In unit 3, you scattered the keys with a hash. Then the load is even all by itself. Here, they stay in order, and you have to cut and move things yourself. Why the effort?

Because of questions like “all stars from Mira to Mizar”, or “all flashes from last night”. In a sorted table, they’re lying next to each other. Scattered, you’d have to ask all the machines.`,
        table(
          '|Scattered|Sorted\nLoad|even by itself|has to be balanced\nOne star|one machine|one machine\nA to C|all machines!!|one machine\nWell known from|key-value stores|Spanner, CockroachDB',
        ),
      ),
    ],
  ),
  2079: lesson(
    [
      page(
        'Every write visits the leader',
        `Pilar enters something in the Andes. The leader of this range is in Palma, so the message travels there: 86 ms, there and back. The leader asks its copies, and with five of them on five mountains, it has to wait for the second nearest one: another 86 ms.

So one tiny change takes 172 ms, although everybody hurried. Nothing about it is broken. It’s only geography.`,
        ladder(
          'Andes|Palma|Cape',
          '0>1:0:43:write|1>2:43:83:copy|2>1:83:122:have it|1>0:129:172:done!',
          '1:129:2 of 4 are enough',
        ),
      ),
      page(
        'Move the leader, not the data',
        `All five mountains already have a copy. So making another one the leader is just an announcement, and no data has to travel. If the leader for the Andes rows is *in* the Andes, then the first trip is gone. The write takes 86 ms, half as long.

The other trip stays. If a whole mountain may go dark without losing anything, then at least two others have to know about each write, and light takes the time it takes.`,
        choose(
          'Palma|the Andes|Hilo',
          [
            'With a leader in {}, a write from the Andes takes **172 ms**.',
            'With a leader in {}, a write from the Andes takes **86 ms**.',
            'With a leader in {}, a write from the Andes takes **212 ms**.',
          ],
          (i) =>
            topo(
              `telescope Andes:0:1.4${i === 1 ? '*' : ''}|database Palma:1.6:0.3${i === 0 ? '*' : ''}|database Hilo:0:0${i === 2 ? '*' : ''}|database Cape:2.4:1.6`,
              [
                'Andes>Palma:86 ms*|Palma>Cape',
                'Andes>Palma|Andes>Cape',
                'Andes>Hilo:106 ms*|Hilo>Palma',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Each row knows where it lives',
        `Most rows belong to a place. The Andes schedule is written in the Andes, and nowhere else. So the table gets a column “mountain”, and the database places the leader of these rows accordingly. It’s still *one* table, and Elin can ask questions about all of it.

If you can find such a column in your data, take it. A customer’s country, a store, a city. It’s the best thing that can happen to you.`,
        table(
          'Mountain|Night|Whose?|Leader in\nAndes|Dec 28|Pilar|Andes\nCape|Dec 28|Thabo|Cape\nHilo|Dec 28|Leilani|Hilo\nAndes|Dec 29|Pilar|Andes',
        ),
      ),
      page(
        'Follow the sun, or the night',
        `Some rows don’t belong anywhere. Everybody writes to the notes about Mira, but not at the same time: only where it’s night. So the leader could travel along with the darkness, from the Andes to Hilo to Alice to Palma.

The database can do this by itself. It counts where the writes are coming from, and when most of them come from one place for a while, it moves the leader there. But not after every single one, or it would never sit still.`,
        shifts(
          'Andes:0-10 writes|Hilo:6-16 writes|Alice:10-20 writes|Cape:0-4 writes;18-24 writes|Leader:0-8* Andes;8-18* Hilo;18-24* Cape',
          'h',
          '8 it moves',
          'One day in universal time',
        ),
      ),
    ],
    [
      page(
        'What if a whole mountain goes dark?',
        `You decide how much you want to survive, and you pay for it with every write. If the copies are in three buildings on *one* mountain, a write takes two milliseconds, and an avalanche takes everything. If they’re on different mountains, it’s about ninety.

There’s no third way. Whoever promises you “worldwide, safe, and in five milliseconds” has left something out. Ask what.`,
        compare(
          ':home: Copies on one mountain=2 ms per write. A building may burn down, but not the mountain.',
          ':globe: Copies on several=About 90 ms per write. A whole mountain may go dark.',
        ),
      ),
    ],
  ),
  2080: lesson(
    [
      page(
        'Who was first?',
        `Pilar releases a telescope in the Andes. Then Pilar calls Leilani: “It’s free now.” Leilani books it in Hilo. Two changes on two machines, and clearly one after the other. Both get the time as a stamp.

But the clock in Hilo is eight milliseconds behind. So the later booking gets the earlier stamp. If you sort by stamps, Leilani booked a telescope that wasn’t free yet.`,
        shifts(
          'Andes:0-4* stamp 104|Hilo:6-10! stamp 98',
          'ms',
          '5 the call',
          'The booking comes later, and its stamp is smaller',
        ),
      ),
      page(
        'No clock is right',
        `The usual remedy is to set the clocks more often. But every clock runs a little too fast or too slow, and the message “it’s now exactly noon” takes some time to arrive. You never get to zero.

Google had a different idea for its database Spanner. If a clock can’t be exact, it should at least be *honest*. It doesn’t say “12.006”. It says: “somewhere between 12.003 and 12.010, for certain.”`,
        compare(
          ':clock: An ordinary clock=“12.006.” It could be wrong by any amount, and it doesn’t tell you.',
          ':shield: An honest clock=“Between 12.003 and 12.010.” The true time is in there. Always.',
          bands('Says:47-73 12.006*', 100, '0 12.000|100 12.010'),
          bands('Says:30-100 for certain*', 100, '0 12.000|100 12.010'),
        ),
      ),
    ],
    [
      page(
        'Wait until it’s certain',
        `And now the trick. The write gets the *latest* possible time as its stamp: 12.010. Then the machine waits, until even its most careful reading says “it’s later than 12.010”. Only then does it report: done.

From this moment on, the stamp is in the past, on every clock in the world. Whoever begins something new after this message will get a larger stamp. Guaranteed. This short pause is called [[commit wait]].`,
        walk(
          ':pin: Stamp=The clock says 3 to 10. Take the 10.|:pause: Wait=The clock says 8 to 15. Could still be before 10.|:clock: Wait=The clock says 11 to 18. Now 10 is certainly over.|:check: Report=“Done!” Whoever starts now gets at least 11.',
          (i) =>
            bands(
              `Clock:${['3-10', '8-15', '11-18', '11-18'][i]} now${i > 1 ? '*' : ''}`,
              20,
              '0 0|10 10|20 20 ms',
              '',
            ),
        ),
      ),
      page(
        'The better the clock, the shorter the wait',
        `The pause is about twice as long as the uncertainty. That’s why there are GPS antennas and atomic clocks in Google’s data centers. Not to know the time, but to be *less unsure* about it. With them, it’s usually a few milliseconds.

And often, you don’t even feel it. The copies on the other mountains need longer to answer than the clock needs to become certain. So both waits happen at the same time.`,
        dial(
          'Uncertainty in ms',
          '1|*4|50|250',
          (n) =>
            `If each clock admits an uncertainty of ± {} ms, a write waits **${2 * n} ms**. ${n === 1 ? 'Atomic clocks in the building.' : n === 4 ? 'About what Spanner had in the beginning.' : n === 50 ? 'Ordinary servers with a good time service.' : 'A laptop. Nobody wants to wait that long.'}`,
          (n) => columns(`Waiting for certainty:${2 * n}|Waiting for the copies:86`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'What do you get for it?',
        `The promise has a bulky name: [[external consistency]]. It means that the database puts all changes into one line, and this line fits what people experience outside. If you hang up the phone and then press a button, your click comes after the call. Also in the database.

That sounds obvious. On five mountains, it’s the hardest thing there is.`,
        tiles(
          ':phone: The call=First Pilar releases, then Leilani books. Everyone sees it in this order.|:camera: A photo of everything=“The whole catalog, as of 12.010” is a clear sentence.|:list: One line=No machine has to ask another one which stamp comes next.',
        ),
      ),
    ],
  ),
  2081: lesson(
    [
      page(
        'If you can’t buy an atomic clock',
        `Your servers have ordinary clocks. Usually they’re a few milliseconds off, sometimes a hundred. Waiting that long for every write is out of the question.

But you already know another kind of clock: the counter that runs along with the messages. Whoever receives a number continues from there. Then the answer always comes after the question. Its flaw: the number says nothing about what time it is.`,
        table(
          '|Wall clock|Counter\nWhat time is it?|roughly known|no idea!!\nAnswer after the question?|not always!!|always\n“As of 22:00”|possible|impossible!!',
        ),
      ),
      page(
        'Both in one number',
        `So put them together. The stamp has two parts: a time and a small counter. Normally, you take your own clock, and the counter is zero. But if you’ve just read a note from the future, you don’t go back behind it. You take over its time and add one to the counter.

This is called a [[hybrid clock]]. CockroachDB and others use it.`,
        choose(
          'My clock is ahead|My clock is behind|Exactly the same',
          [
            '{}: I read **250 . 0**, and my clock says 290. My stamp is **290 . 0**.',
            '{}: I read **250 . 0**, and my clock says 190. My stamp is **250 . 1**.',
            '{}: I read **250 . 0**, and my clock says 250. My stamp is **250 . 1**.',
          ],
          (i) =>
            bands(
              `Read:${(250 - 160) / 1.6}-${(250 - 160) / 1.6 + 16} 250|My clock:${([290, 190, 250][i] - 160) / 1.6}-${([290, 190, 250][i] - 160) / 1.6 + 16} ${[290, 190, 250][i]}*`,
              100,
              '0 160|100 320',
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Never behind, hardly ever ahead',
        `Three servers write to each other. The Andes are forty milliseconds ahead, and Hilo is behind. With plain clocks, Hilo’s answer would come *before* the note that it answers. Switch on the second half, and look at the stamps again.

They never run away, either. No stamp is further ahead than the fastest clock in the group.`,
        cluster(
          `hybrid = False                  # try True

class Site(Node):
    def note(self, seen=(0, 0)):
        time, count = self.clock(), 0
        if hybrid and time <= seen[0]:
            time, count = seen[0], seen[1] + 1
        self.stamp = (time, count)
        if self.stamp <= seen:
            print("before the note I answer?!")
            mixed_up.append(self.name)

    def on_letter(self, sender, stamp):
        self.note(stamp)`,
          'Take over the time you’ve just read if your own clock is behind. Set `hybrid` to `True`.',
          'hybrid = False  ~> hybrid = True ',
          'answers with a wrong stamp: 0',
          `mixed_up = []
def pass_on(self, to):
    self.send(to, "letter", self.stamp)
def scene():
    mixed_up.clear()
    Site.pass_on = pass_on
    Site.start = lambda self: setattr(self, "stamp", None)
    machines(Site, "Palma Andes Hilo")
    skew("Andes", 40)
    skew("Hilo", -30)
    at(100, "Andes", "note")
    at(110, "Andes", "pass_on", "Hilo")
    at(150, "Hilo", "pass_on", "Palma")
    watch("stamp")
    stop(400)
def end():
    return f"answers with a wrong stamp: {len(mixed_up)}"`,
        ),
      ),
      page(
        'What about the phone call?',
        `There’s one thing this clock can’t do. If Pilar *calls* Leilani, no message goes through the database, and no counter comes along. Leilani’s stamp can still be the smaller one.

The way out: a reader who finds a stamp that’s only slightly in the future can’t be sure whether it was really before or after. So the reader starts over with a later time. For this, everyone must agree how far apart the clocks can be at most. A server that’s further off has to leave the group.`,
        shifts(
          'Certain, old:0-50 may be read|Unsure:50-58? better start over|Future:58-80 not yet',
          'ms',
          '50 my clock',
          'A reader with a clock that could be 8 ms off',
        ),
      ),
    ],
    [
      page(
        'Three clocks at a glance',
        `None of them is the best one. Ask what you need: a real time, an order for things that belong together, or an order for absolutely everything. The last one costs either expensive clocks or some waiting.

In an interview, that’s a nice moment. Don’t say “I take timestamps”. Say whose clock it is, and what happens if it’s wrong.`,
        table(
          'Clock|Order|What it costs\nWall clock|sometimes wrong!!|nothing\nCounter|question before answer|no time of day\nHybrid|the same, and a time|nearly nothing\nHonest clock|everything|good clocks, short waits',
        ),
      ),
    ],
  ),
  2082: lesson(
    [
      page(
        'Don’t overwrite, add',
        `When Mira’s brightness changes, the old value isn’t erased. The new one is put next to it, with its stamp. So there’s a small history for each entry: 6.2 at 22:01, 8.7 at 22:14, 9.1 at 22:15.

This is called [[MVCC|mvcc]], keeping several versions. If you ask for “22:14:30”, you get 8.7, no matter what has happened since then. And whoever’s writing doesn’t disturb whoever’s reading.`,
        logs(
          'Mira:6.2#b 8.7#b 9.1#a|Vega:4.0#b 4.1#b',
          'Every write adds a version. The yellow one is the newest',
        ),
      ),
      page(
        'One moment, everywhere',
        `Elin wants to know how many telescopes were booked last night, on all five mountains. While the question’s running, people keep booking. If Elin reads the Andes at 22:00:00 and Hilo at 22:00:04, a swap in between is counted twice, or not at all.

With versions, it’s simple. Elin says: “everything as of 22:00:00.” All five give their answer for exactly this moment, and nobody has to stop working. That’s a [[snapshot]].`,
        flip(
          'Read as you go=Andes before the swap, Hilo after it. One booking too many.',
          'Read as of 22:00:00=Both from the same moment.',
          table('Mountain|Read at|Booked\nAndes|22:00:00|7\nHilo|22:00:04|8!!'),
          table('Mountain|As of|Booked\nAndes|22:00:00|7\nHilo|22:00:00|7'),
        ),
      ),
    ],
    [
      page(
        'The copy next door may answer',
        `Leilani in Hilo has a copy of everything, but the leader is in Palma. Can the copy answer? For “right now”, it can’t: maybe something’s being written at this very moment. For “five seconds ago”, it can. The leader promises regularly: “I’m not going to write anything older than three seconds anymore.”

So a question about the recent past takes one millisecond in place of 130. For a star map, five seconds don’t matter at all.`,
        race('Right now:130|Five seconds ago:1', 'ms', 'Leilani asks from Hilo'),
      ),
      page(
        'Ask yourself how old it may be',
        `Many people say “of course I need the newest value”, without having thought about it. Go through the pages of a website once, and ask each time: what happens if this is five seconds old?

Usually, nothing. The person has been looking at the page for longer than that. For a few things, it matters a lot, and those pay the full price.`,
        parts(
          'grid',
          ':eye: Star map=A minute is fine. The sky is patient.|:user: My own note=Must be new, at least for me. Or I’ll think that it’s gone.|:calendar: Free telescopes=For looking, a few seconds. For booking, right now.|:list: Statistics of last night=As old as you like. It won’t change anymore.',
        ),
      ),
    ],
    [
      page(
        'How long do you keep the past?',
        `Every version takes up space. If a value changes a hundred times a day, there are a hundred versions of it. So a broom goes through the ranges and sweeps out whatever’s older than, say, a day.

That one day is a decision. If someone deletes half of the catalog by mistake on Monday, you can look at Sunday, and simply copy it back. If you keep only one hour, somebody has to notice the mistake within an hour.`,
        dial(
          'Hours',
          '1|4|*24|168',
          (n) =>
            `If you keep old versions for {} ${n === 1 ? 'hour' : 'hours'}, they need about **${n === 1 ? 1 : n === 4 ? 2 : n === 24 ? 9 : 60} percent** more space.`,
          (n) =>
            columns(
              `The catalog:100|Old versions:${n === 1 ? 1 : n === 4 ? 2 : n === 24 ? 9 : 60}`,
              '%',
            ),
        ),
      ),
    ],
  ),
  2083: lesson(
    [
      page(
        'A swap between two mountains',
        `Pilar and Kai swap their nights. Pilar’s row is in the Andes, Kai’s is in Hilo. Two ranges, two leaders, two logs. Either both changes happen, or neither does. If only one does, one night belongs to two people, and the other one to nobody.

Each of the two leaders can only speak for its own range. So who has the last word?`,
        topo(
          'user Pilar:0:0.5|database Andes range:1.5:0|database Hilo range:1.5:1',
          'Pilar>Andes range:swap|Pilar>Hilo range:swapx',
        ),
      ),
      page(
        'Drafts and one record',
        `First, both changes are written as *drafts*. Everybody can see that there’s something, but it doesn’t count yet. Each draft has a small note on it: “see record 77”.

Record 77 is a single row in one of the two ranges. It says “open”. And then comes the one moment that counts: the record changes from “open” to “done”. That’s one write in one range, and the council there can decide it alone.`,
        walk(
          ':list: Record=Record 77: open.|:letters: Drafts=Andes: Kai (draft, see 77). Hilo: Pilar (draft, see 77).|:check: Decide=Record 77: done. From this moment, the swap has happened.|:trash: Tidy up=The drafts become normal entries. It’s not urgent anymore.',
          (i) =>
            logs(
              [
                'Andes:Pilar|Hilo:Kai|Record 77:open+',
                'Andes:Pilar~ Kai+|Hilo:Kai~ Pilar+|Record 77:open+',
                'Andes:Pilar~ Kai+|Hilo:Kai~ Pilar+|Record 77:done#c',
                'Andes:Kai#c|Hilo:Pilar#c|Record 77:done#c',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Whoever finds a draft looks it up',
        `Elin reads the Andes row and finds a draft. Does it count? The note says where to look: record 77. If it says “done”, the draft counts, even if nobody has tidied up yet. If it says “open”, the swap is still running, and Elin waits for a moment.

So it doesn’t matter how long tidying up takes. All readers already see the same truth, because they all ask the same row.`,
        states(
          'open:0:0.5|done:1.3:0|off:1.3:1',
          'open>done all drafts are there|open>off somebody gave up',
          'done',
        ),
      ),
      page(
        'And if the program dies in the middle?',
        `With the old two-phase commit, that’s the nightmare: everyone has said yes, the coordinator is dead, and all the locks stay closed. You know it from the other course.

Here, the record itself has copies on several machines. So the decision can’t get lost. And the program sends a sign of life every second. If that stops while the record is still open, the next one who’s waiting may set it to “called off”. The drafts are thrown away, and the work goes on.`,
        choose(
          'before the record says “done”|after it says “done”',
          [
            'If the program dies {}, the next reader **calls it off**. Nobody has swapped anything.',
            'If the program dies {}, the swap **counts**. The next reader tidies up.',
          ],
          (i) =>
            logs(
              i
                ? 'Andes:Kai+|Hilo:Pilar+|Record 77:done#c'
                : 'Andes:Pilar Kai~|Hilo:Kai Pilar~|Record 77:off!',
            ),
        ),
      ),
    ],
    [
      page(
        'What it costs, and how to avoid it',
        `Two ranges on two mountains: write the drafts, wait for both, write the record. That’s at least two rounds across an ocean, roughly 200 ms. During this time, the two rows are taken, and others have to wait.

The best transaction across two mountains is the one you don’t need. Put things that change together into the *same* range. An order and its lines, a night and its bookings. The key decides that, so choose it with this in mind.`,
        lengths(
          'One range, copies nearby:2|One range, five mountains:86|Two ranges, five mountains:200',
          'ms',
          'One change, three ways to place it',
        ),
      ),
    ],
  ),
  2084: lesson(
    [
      page(
        'A question for four days a year',
        `You’ve probably heard of CAP: when the line is cut, you can either answer everyone or be right, but not both. That’s true. But the line is cut on four days a year. What about the other 361?

On those days, everything works, and still there’s a choice. A copy next door answers in a millisecond and may be a second old. The leader is always right and 130 ms away. Quick or correct. You choose that with *every* question, all year round.`,
        columns('Sunny days:361|Days with a cut line:4', ''),
      ),
      page(
        'Two questions, not one',
        `Daniel Abadi put it like this: if there’s a **P**artition, do you choose **A**vailability or **C**onsistency? **E**lse, do you choose **L**atency or **C**onsistency? Together, the letters make [[PACELC|pacelc]]. It’s a terrible word and a good idea.

It forces you to think about the sunny days as well. And there, the price is much higher, because you pay it with every click.`,
        table(
          '|Line cut|Sunny day\nQuick both times|answer anyway|nearest copy\nRight both times|refuse|ask the leader\nMixed|refuse|nearest copy!!',
        ),
      ),
    ],
    [
      page(
        'Do the calculation once',
        `200,000 pages a day, and each one asks the database six times, one after the other. If each question goes to Palma and takes 95 ms, that’s more than half a second per page. Over a year, people wait for 11,000 hours.

The four days with a cut line? A few hundred hours. Look at the program and change the two numbers that matter.`,
        js(
          `const pagesPerDay = 200000
const questions = 6                // per page
const toLeader = 95                // ms
const toNearest = 5                // ms
const mustBeNew = 6                // of the 6. Try 1

const wait = mustBeNew * toLeader
           + (questions - mustBeNew) * toNearest
const hours = 361 * pagesPerDay * wait / 1000 / 3600

console.log("one page waits", wait, "ms")
console.log("everyone together:",
            Math.round(hours), "hours a year")`,
          'Usually, only one of the six questions needs the newest value. Set `mustBeNew` to `1`.',
          'const mustBeNew = 6                // of the 6. Try 1 ~> const mustBeNew = 1',
          'one page waits 120 ms',
        ),
      ),
      page(
        'Per question, not per system',
        `“Is your database consistent or available?” is the wrong question. Most of them let you choose, for each read and for each write. The schedule wants to be right, and it would rather refuse. The star map wants to be quick, and it would rather be a bit old.

So don’t write one letter next to your database. Write one next to each question that your program asks.`,
        parts(
          'stack',
          ':calendar: Book a telescope=Ask a majority. If the line’s cut, refuse.|:globe: Look at the star map=Nearest copy, always. Even without a line.|:user: My own notes=Nearest copy, but not older than my last change.|:scale: Count for a paper=As of midnight. Quick and right, because it’s in the past.',
        ),
      ),
    ],
    [
      page(
        'My own change, at least',
        `The most frequent complaint about old copies: “I saved it, and then it was gone.” Pilar writes a note to the leader, loads the page again from the copy next door, and it hasn’t arrived there yet.

You don’t have to ask the leader for everything because of that. The program remembers the stamp of its last change. When it reads, it says: “not older than this, please.” If the copy isn’t that far yet, it waits for a moment or passes the question on.`,
        ladder(
          'Pilar|Copy|Leader',
          '0>2:0:20:note, please|2>0:22:42:saved, stamp 88!|0>1:50:58:read, at least 88|2>1:44:66:88 arrives|1>0:68:76:here it is',
          '1:59:waits for 88',
        ),
      ),
    ],
  ),
  2085: lesson(
    [
      page(
        'One catalog for five mountains',
        `Now it’s the whole thing. Night Watch wants a single database for everything: schedule, star names, accounts, budget, and the counts of all flashes. From every mountain, with one address, and if a mountain goes dark, the rest carries on.

The easy mistake would be to treat everything the same. One leader in Palma for all of it, and Leilani waits 130 ms to log in.`,
        table(
          'Table|Read|Written\nSchedule|a few times a night|on its own mountain\nStar names|all the time|once a week\nAccounts|at every click|rarely\nBudget|rarely|by everyone, a few times\nFlash counts|now and then|2,800 a second!!',
        ),
      ),
      page(
        'Four ways to live',
        `You’ve seen four of them now. A row can have its home on the mountain that writes it. All rows can have one leader in the middle. There can be a copy everywhere that’s always up to date, and then the writes wait for a long time. Or everyone keeps their own numbers, and they’re added up later.

None of them is good. Each one is good *for something*.`,
        parts(
          'grid',
          ':home: Each row at home=Quick writes, if the row belongs to a place.|:crown: One in the middle=Simple. Fine for things that aren’t in a hurry.|:copy: Copies everywhere=Reading takes 1 ms, writing nearly half a second.|:users: Each for itself=Quickest of all, but only for sums and lists.',
        ),
      ),
    ],
    [
      page(
        'How can a copy be up to date everywhere?',
        `That sounds like magic: read everywhere in a millisecond, and *still* get the newest value? The trick is to write into the future. A new star name gets the stamp “in half a second”. By then, the news has reached all five mountains. When the moment comes, all copies switch at the same time.

The writer has to wait for this half second. If it happens once a week, nobody minds.`,
        shifts(
          'Writer:0-45? waits|News travels:0-20 to all copies|Copies:0-45 old name;45-80* new name',
          '× 10 ms',
          '45 now',
          'All five mountains switch at the same moment',
        ),
      ),
      page(
        'Rehearse the avalanche',
        `A plan for five mountains isn’t finished until you’ve gone through it with one of them missing. Hilo goes dark, at three in the morning. Who leads the rows that lived there? Who still has them? Which button doesn’t work, and what does it say?

Go through each table and each mountain once. It’s five times five boxes. In an interview, two of them are enough, but choose the unpleasant ones.`,
        walk(
          ':zap: Dark=Hilo is gone. The leases of its leaders run out after a few seconds.|:crown: New leaders=For Hilo’s rows, the copy in Alice takes over. It’s 90 ms away, so it’s the nearest.|:users: Work goes on=Leilani books by phone, through Alice. Slower, but it works.|:home: Back again=Hilo returns, catches up from the logs, and the leaders move home.',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the mountains',
        `Cut the table into ranges, and give each one a home. Be honest about your clock. Read the past whenever you may. And ask for each table what it’s waiting for.

The catalog now stands on five mountains. But the million people who’d like to look at the sky map tonight don’t live on mountains. How do you get the answers to them, before they’ve asked?`,
        cheat(
          'One database, five mountains',
          'Range: 512 MB, three or five copies, its own leader|Leader: Lives where the writing happens|Clock: Admit the doubt, and wait it out|Hybrid clock: A time and a counter, never behind what it has read|The past: Any copy can answer|Two ranges: Drafts, and one record that decides|Sunny days: That’s where most of the waiting happens',
        ),
      ),
    ],
  ),
}
