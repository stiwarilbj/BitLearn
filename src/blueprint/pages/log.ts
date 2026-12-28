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
  lines,
  logs,
  page,
  parts,
  racks,
  shifts,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
export default {
  2038: lesson(
    [
      page(
        'Everybody wants to know',
        `A camera finds a flash. Who has to know? The finder that checks it, the archive that keeps it, the sky map that draws it. Next month, two universities will want it as well.

If the camera had to call each of them, it would need to know them all, and wait for the slowest. So it does something simpler: it writes a line at the end of a [[log]]. Whoever is interested comes and reads.`,
        compare(
          ':phone: Call everyone=Three calls today, five next month. If one of them is down, the camera is stuck.',
          ':list: Write one line=One line, and the camera is done. It doesn’t know who reads it.',
          topo(
            'telescope Camera:0:1|box Finder:1:0|box Archive:1:1|box Map:1:2',
            'Camera>Finder|Camera>Archive|Camera>Map',
          ),
          topo(
            'telescope Camera:0:1|log Log:1:1*|box Finder:2:0|box Archive:2:1|box Map:2:2',
            'Camera>Log|Finder>Log|Archive>Log|Map>Log',
          ),
        ),
      ),
      page(
        'A bookmark for every reader',
        `The log doesn’t hand anything out, and it doesn’t tick anything off. Every line has a number, and each reader remembers the number it’s come to. That’s all. Kafka, the best-known system of this kind, calls it an [[offset]].

So a slow reader bothers nobody. One that was away for an hour goes on where it stopped. And a new one can start at the very beginning, as if it had always been there.`,
        logs(
          'Flashes:Mira Vega Algol Rigel Deneb Spica Hadar:2 Map,5 Archive,7 Finder',
          'Three readers in one log. The finder is up to date, the map is five behind',
        ),
      ),
    ],
    [
      page(
        'Not a queue',
        `It’s easy to confuse the two. In a queue, a task is taken out and is gone, and that’s right for tasks: a small picture has to be made once, by anybody. In a log, the line stays, and everyone reads all of it.

So ask what you’re passing on. Is it something to *do*, or something that has *happened*? Switch between the two and see what’s left.`,
        flip(
          'A queue=Somebody takes the task out. After that, nobody else can see it.',
          'A log=The line stays. Tomorrow, a new reader can still see it.',
          logs('Tasks:Mira~ Vega~ Algol Rigel', 'Two are done and gone'),
          logs(
            'Flashes:Mira Vega Algol Rigel:2 Finder,3 Archive',
            'Nothing’s gone, only the bookmarks move',
          ),
        ),
      ),
      page(
        'Move the bookmark back',
        `Here’s the part that people fall in love with. The finder had a bug yesterday and missed all the faint flashes. You repair it, set its bookmark back to yesterday evening, and let it read the night again.

Try it. The first run uses the broken version. The second reads the same log again, and this time it finds them all.`,
        python(
          `log = [("Mira", 9), ("Vega", 2), ("Algol", 8),
       ("Rigel", 3), ("Deneb", 1)]       # star, brightness

def broken(bright):
    return bright > 5                    # misses faint ones
def repaired(bright):
    return bright > 0

def read(check, bookmark):
    found = []
    while bookmark < len(log):
        star, bright = log[bookmark]
        if check(bright):
            found.append(star)
        bookmark += 1
    return found, bookmark

found, bookmark = read(broken, 0)
print("first run:", found)
bookmark = 5                             # try 0
again, bookmark = read(repaired, bookmark)
print("second run:", again)`,
          'Set the bookmark back to the beginning, line `0`.',
          'bookmark = 5     ~> bookmark = 0     ',
          "second run: ['Mira', 'Vega', 'Algol', 'Rigel', 'Deneb']",
        ),
      ),
    ],
    [
      page(
        'Why one end is enough',
        `There’s a deeper reason why logs are found in so many places. If two computers start with the same thing, and do the same steps in the same order, they end up with the same thing. So you don’t have to copy the result. It’s enough to copy the list of steps.

Databases copy themselves like this, and so do the votes from the next unit. A log is a list of what happened, in an order that everybody agrees on.`,
        table(
          'Line|What happened|Copy A|Copy B\n0|Mira is 3.4|3.4|3.4\n1|Mira is 3.1|3.1|3.1\n2|Mira is 3.3|3.3|not yet!!',
        ),
      ),
    ],
  ),
  2039: lesson(
    [
      page(
        'One file would never end',
        `Ten million flashes a night, 80 KB each: that’s 800 GB, night after night. After a year, a single file would have 240 TB. You couldn’t delete anything from the front either, because files can only be cut off at the end.

So a log isn’t really one file. It’s a chain of files. When one of them is large or old enough, it’s closed, and a new one begins. Each piece is called a [[segment]].`,
        logs(
          'Lane 0:Mira Vega Algol / Rigel Deneb Spica / Hadar Izar',
          'Two closed files, and an open one at the end',
        ),
      ),
      page(
        'Throwing away without lifting anything',
        `How do you delete last week? In a normal database, you’d search for the old rows and remove them one by one. For ten million rows, that takes a while, and it leaves holes everywhere.

Here, you delete a file. One single command, no matter whether it has a thousand lines or a billion. That’s the reason why the cuts are there. Data that dies together should live together.`,
        lengths(
          'Delete 10 million rows:600|Delete one file:0.01',
          's',
          'A rough comparison on the same disk',
        ),
      ),
    ],
    [
      page(
        'Where’s line 4,711,000?',
        `The name of each file is the number of its first line. So for line 4,711,000, you take the last file whose name isn’t larger. A tiny index next to it says where to jump, for every fourth kilobyte or so. The rest is reading a few lines.

Walk through it. No step reads more than a few kilobytes, however large the log is.`,
        walk(
          ':folder: The names=Files begin at 0, 2,000,000, 4,000,000 and 6,000,000. So it’s the third one.|:list: The index=In this file, line 4,710,900 is at byte 56,872,000.|:search: Read on=From there, a hundred more lines, and you’re there.|:play: Keep going=Whoever wants one line usually wants the next thousand as well. They’re right behind it.',
          (i) =>
            bands(
              `Files:0-20 0,20-40 2M,40-60${i === 0 ? ' 4M*' : ' 4M'},60-72 6M|Index:${i === 1 ? '46-48 *' : '46-48 '}|Read:${i < 2 ? '' : i === 2 ? '47-48 *' : '47-60 *'}`,
              80,
              '0 0|47 4,711,000',
            ),
        ),
      ),
      page(
        'How large should a piece be?',
        `If the pieces are small, you can delete precisely, and you get a huge number of files. If they’re large, a file stays as long as a single one of its lines is still needed. Then “keep it for two days” quietly becomes nine.

A few hours or about a gigabyte has proven itself. Turn it, and look at what’s really on the disk.`,
        dial(
          'Hours per file',
          '1|*6|24|168',
          (n) =>
            `A new file every {} ${n === 1 ? 'hour' : 'hours'}, kept for 48: at worst, the oldest line is **${n + 48} hours** old, and there are ${n === 168 ? '2 files' : Math.ceil(48 / n) + 1 + ' files'} per lane.`,
          (n) => columns(`You asked for:48|You get up to:${48 + n}`, ' h'),
        ),
      ),
    ],
    [
      page(
        'The disk is quicker than you think',
        `It sounds slow to put everything on disks. But a log only ever writes at the end and mostly reads what was written a moment ago. That’s still in the memory of the operating system, so the disk isn’t even asked.

And if it is, it reads in one long run, which is what disks do best. That’s why a log on ordinary machines easily moves hundreds of megabytes a second.`,
        tiles(
          ':disk: Writes at the end=No jumping, one long run.|:memory: Reads what’s fresh=It’s still in memory from the writing.|:box: Goes out in bundles=A hundred lines in one trip.|:send: Isn’t opened=Bytes go straight from the file into the network.',
        ),
      ),
    ],
  ),
  2040: lesson(
    [
      page(
        'One line is too narrow',
        `At the peak, 2,800 flashes come in every second. A finder needs five milliseconds for each, so it manages 200. You need fourteen of them. But if all fourteen read the same log from the front, each one sees the same lines.

So you cut the log lengthwise into lanes, and give each finder its own. In Kafka, a lane is called a [[partition]].`,
        logs(
          'Lane 0:Mira Spica Mira Izar|Lane 1:Vega Rigel Vega|Lane 2:Algol Deneb Hadar Algol Naos',
          'Three lanes, three finders, three times as quick',
        ),
      ),
      page(
        'Which lane does a flash take?',
        `You need a rule that always gives the same answer. The usual one: take a [[key]], turn it into a number, and take the remainder. The same star then always goes into the same lane.

And that gives you a promise for free: within a lane, the order is kept. So Mira’s flashes are always read in the order in which they happened. Between two lanes, there’s no order at all.`,
        topo(
          'telescope Camera:0:1|box Rule:1:1*|log Lane 0:2:0|log Lane 1:2:1|log Lane 2:2:2',
          'Camera>Rule|Rule>Lane 0:Mira|Rule>Lane 1:Vega|Rule>Lane 2:Algol',
        ),
      ),
    ],
    [
      page(
        'The key is a decision',
        `Everything hangs on the key: which things stay in order, and whether the lanes fill up evenly. Try the four that people suggested, and look at the lanes.

The rule of thumb: take the smallest thing whose order matters to somebody. For flashes, that’s the star. Nobody cares whether Mira or Vega flickered first.`,
        choose(
          'the mountain|the star|the date|nothing at all',
          [
            'If the key is {}, Andes fills **one lane** with more than half of everything.',
            'If the key is {}, the lanes are **even**, and each star is in order.',
            'If the key is {}, all of tonight goes into a **single lane**. The others sleep until tomorrow.',
            'If the key is {}, the lanes are even, and **no order** is left. Good enough for counting.',
          ],
          (i) =>
            columns(
              [
                'Lane 0:55|Lane 1:21|Lane 2:12|Lane 3:12',
                'Lane 0:26|Lane 1:24|Lane 2:25|Lane 3:25',
                'Lane 0:0|Lane 1:100|Lane 2:0|Lane 3:0',
                'Lane 0:25|Lane 1:25|Lane 2:25|Lane 3:25',
              ][i],
              '%',
            ),
        ),
      ),
      page(
        'You can’t just add one later',
        `Twelve lanes today, and thirteen tomorrow? Then the remainder changes, and Mira suddenly goes into another lane. Its old flashes are in lane 4 and its new ones in lane 9. For a while, two finders work on the same star, and the order is gone.

So take more lanes than you need, from the beginning. Thirty-six for fourteen finders is quite normal. And if you do have to grow, do it when it’s quiet, and let the old lanes run empty first.`,
        logs(
          'Lane 4:Mira Hadar Mira Spica|Lane 9:Rigel Naos Mira! Vega Mira!',
          'After the change, Mira goes on in lane 9, while lane 4 isn’t finished yet',
        ),
      ),
    ],
    [
      page(
        'What lanes cost',
        `If more lanes are better, why not ten thousand? Each lane has open files, a leader, copies, and something to announce when a machine dies. With a few dozen, you don’t notice. With tens of thousands, a restart takes minutes.

So count from two sides: what do the readers need, and what does the largest key allow? The larger number wins, and then you add some reserve.`,
        code(
          `peak            2,800 flashes a second
one finder        200 a second
needed             14 finders  -> at least 14 lanes
in two years       28 finders
chosen             36 lanes, 12 for each machine`,
          [4],
          'How many lanes? Five lines are enough to explain it',
        ),
      ),
    ],
  ),
  2041: lesson(
    [
      page(
        'A lane has three copies',
        `If a machine dies, its lanes would be gone. So every lane exists three times, on three machines. One copy leads: the camera writes to it, and the other two keep fetching what’s new. They’re just readers with a special task.

Different lanes have different leaders, so all machines share the work. If you colored the leaders, you’d see a patchwork.`,
        racks(
          'Machine 1=lanes:A* B C|Machine 2=lanes:B* C D|Machine 3=lanes:C* D A|Machine 4=lanes:D* A B',
          'Four lanes, three copies each. The marked ones lead',
        ),
      ),
      page(
        'When is it “saved”?',
        `The camera gets a receipt. But when? Right away, before anyone has it? As soon as the leader has it? Or only when the others have it, too?

It’s the same question as in the last unit, and you decide it for each message anew. For a temperature that comes every second, the first one will do. For a supernova, it won’t.`,
        choose(
          'don’t wait|wait for the leader|wait for everyone who keeps up',
          [
            'You {}: 0 ms, and you’ll **never learn** that something was lost.',
            'You {}: about 1 ms. If it dies in the next few milliseconds, the flash is **gone, although it was confirmed**.',
            'You {}: a few ms. A machine may die, and **nothing** that was confirmed is lost.',
          ],
          (i) =>
            ladder(
              'Camera|Leader|Copy',
              [
                '0>1:0:20:Mira',
                '0>1:0:20:Mira|1>0:20:40:ok',
                '0>1:0:20:Mira|1>2:20:40:Mira|2>1:40:60:have it|1>0:60:80:ok',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Everyone who keeps up',
        `Why not simply wait for all three? Because then a single slow machine would stop everything. So the leader has a list of the copies that keep up. If one falls too far behind, it’s crossed off the list, and nobody waits for it anymore. When it has caught up, it’s back on it.

These are the [[in-sync replicas]]. A message counts as safe when everybody on this list has it.`,
        story(
          ':list: All three=The list says A, B, C. The leader waits for both.|:snail: C is slow=Its disk is full of other work. It’s already 30 seconds behind.|:x: Crossed off=The list says A, B. It goes on without C.|:play: Back again=C has caught up and is on the list again.',
        ),
      ),
      page(
        'A list with one name on it',
        `Do you see the hole? If B is also crossed off, only the leader is left. “Everyone who keeps up has it” is still true, and it means exactly one copy. If that one dies, confirmed flashes are gone.

So there’s a second setting: at least two have to be on the list, otherwise the log refuses new messages. The camera then gets an error, and that’s good. It still has the picture, and can try again.`,
        table(
          'On the list|At least 1|At least 2\nA, B, C|saved on 3|saved on 3\nA, B|saved on 2|saved on 2\nonly A|“saved” on 1!!|refused\nnobody|refused|refused',
        ),
      ),
    ],
    [
      page(
        'Readers only see what’s safe',
        `One detail is left, and it’s easy to miss. Suppose the finder could read a flash that only the leader has. It calls an astronomer. Then the leader dies, and the flash has never existed for anyone else.

So readers are only shown lines that are on all copies of the list. The line up to which that’s true is called the [[high watermark]]. It’s usually a few milliseconds behind the end.`,
        logs(
          'A (leads):Mira Vega Algol Rigel+ Deneb+:3 safe up to here|B:Mira Vega Algol Rigel+|C:Mira Vega Algol',
          'Readers may see the first three lines. The other two aren’t on every copy yet',
        ),
      ),
    ],
  ),
  2042: lesson(
    [
      page(
        'The leader is gone',
        `22:40. Machine A leads lane 0, and it’s dead. The controller notices after a few seconds, because no more signs of life arrive. It takes someone from the list of those who keep up, let’s say B, and tells everyone: B leads from now on.

The cameras try again, find B, and go on. A gap of some seconds, and no flash has been lost. That’s the good case.`,
        shifts(
          'Machine A:0-4 leads|Machine B:0-10 copies;10-20* leads|Cameras:0-4 write;4-10? try again;10-20 write',
          's',
          '4 A dies',
          'Six seconds without a leader, and nobody has to get up',
        ),
      ),
      page(
        'And now A comes back',
        `A was restarted and is happy. It has lines 0 to 6 on its disk. Only, it had written the last two shortly before its death, and nobody else had ever seen them. Meanwhile, B has written other lines with the same numbers.

There can’t be two truths. The new leader is right. A has to cut off everything that B doesn’t have, and then copy what it’s missing.`,
        logs(
          'B (leads):Mira Vega Algol Rigel Deneb Spica Hadar Izar|A (is back):Mira Vega Algol Rigel Deneb Naos! Tania!',
          'Lines 5 and 6 are different. A has to cut them off',
        ),
      ),
    ],
    [
      page(
        'Was that a loss?',
        `Two flashes were cut off. Is that bad? It depends on what had been promised. They weren’t on all copies of the list, so they were never confirmed, and never shown to a reader. The camera got no receipt, tried again, and they came in a second time through B.

Run it. Here, A confirms before the copy has it. Then the same cut turns into a real loss.`,
        cluster(
          `wait_for_copy = False                 # try True

class Log(Node):
    def on_flash(self, sender, star):
        self.lines.append(star)
        self.after(40, "pass_on", star, sender)
        if not wait_for_copy:
            self.send(sender, "ok", star)

    def pass_on(self, star, camera):
        self.send("B", "line", star, camera)

    def on_line(self, sender, star, camera):
        self.lines.append(star)
        self.send(sender, "have_it", star, camera)

    def on_have_it(self, sender, star, camera):
        if wait_for_copy:
            self.send(camera, "ok", star)`,
          'Confirm only after the copy has it, too. Set `wait_for_copy` to `True`.',
          'wait_for_copy = False  ~> wait_for_copy = True ',
          'confirmed and lost: nothing',
          `class Camera(Node):
    def start(self):
        self.sure = []
    def on_ok(self, sender, star):
        self.sure.append(star)
def scene():
    Log.start = lambda self: setattr(self, "lines", [])
    machines(Camera, "Camera")
    machines(Log, "A B")
    delay(20)
    for i, star in enumerate(["Mira", "Vega", "Algol"]):
        at(i * 60, "Camera", "send", "A", "flash", star)
    crash("A", at=150)
    watch("lines sure")
def end():
    lost = [s for s in node("Camera").sure if s not in node("B").lines]
    return "confirmed and lost: " + (", ".join(lost) or "nothing")`,
        ),
      ),
      page(
        'Every reign has a number',
        `How does A know from where it has to cut? Just comparing lengths isn’t enough, because both might have seven lines. So every leader gets a number, one higher than the last. Kafka calls it an epoch, other systems a term.

Each line remembers who led when it was written. A asks: “Where did reign 1 end?” B answers: “At line 4.” Everything after that has to go. The number also helps against an old leader who wakes up and doesn’t know that its time is over: nobody listens to it anymore.`,
        table(
          'Line|On A|On B\n3|Rigel, reign 1|Rigel, reign 1\n4|Deneb, reign 1|Deneb, reign 1\n5|Naos, reign 1!!|Spica, reign 2\n6|Tania, reign 1!!|Hadar, reign 2',
        ),
      ),
    ],
    [
      page(
        'Nobody’s left who kept up',
        `The hardest question comes on a really bad day. A leads, B and C were too slow and aren’t on the list. Now A dies. You have two choices: wait until A is back, perhaps for hours. Or let C lead, which lacks the last 400 flashes.

There’s no right answer, only one that you decided on beforehand. Kafka waits unless you tell it otherwise. For flashes, that’s what you want, because the cameras can keep them.`,
        flip(
          'Wait for A=Nothing is lost. The lane stands still, and the pictures pile up on the mountain.',
          'Let C lead=It goes on right away. 400 confirmed flashes never existed.',
          columns('Flashes lost:0|Minutes of standstill:95'),
          columns('Flashes lost:400|Minutes of standstill:0'),
        ),
      ),
    ],
  ),
  2043: lesson(
    [
      page(
        'Four people, twelve lanes',
        `One finder can’t keep up, so you start four that work as a team. They agree on who reads what: each lane belongs to exactly one of them. That’s a [[consumer group]].

The archive has a team of its own, with its own bookmarks. Within a team, the work is shared. Between teams, everybody gets everything.`,
        topo(
          'log 0 to 2:1:0|log 3 to 5:1:1|log 6 to 8:1:2|log 9 to 11:1:3|worker Ada:0:0*|worker Bo:0:1*|worker Cy:0:2*|worker Dee:0:3*|box Archive:2:1.5',
          'Ada-0 to 2|Bo-3 to 5|Cy-6 to 8|Dee-9 to 11|Archive-0 to 2~|Archive-3 to 5~|Archive-6 to 8~|Archive-9 to 11~',
        ),
      ),
      page(
        'More people than lanes',
        `Could you double the speed with twenty-four helpers? No. There are twelve lanes, and each has only one reader per team. Twelve helpers work, and twelve have nothing to do.

It’s not a flaw. It’s where the order comes from: if two of them read the same lane, one could overtake the other. If you want more helpers, you need more lanes, or you let each helper work on several stars at once.`,
        dial(
          'Helpers',
          '4|8|*12|24',
          (n) =>
            `{} helpers on 12 lanes read **${n0(Math.min(n, 12) * 200)}** flashes a second${n > 12 ? ', and **12** of them only watch' : ''}.`,
          (n) => columns(`Working:${Math.min(n, 12)}|Watching:${Math.max(0, n - 12)}`),
        ),
      ),
    ],
    [
      page(
        'Somebody goes for lunch',
        `Helpers come and go. One crashes, or a new version is rolled out and they’re all restarted one after another. Each time, the lanes have to be dealt again. This is called a [[rebalance]].

In the simple version, everybody puts down all their lanes, waits until the new list is there, and picks up. That’s a few seconds of silence. With twenty restarts in a row, it’s twenty times silence.`,
        shifts(
          'Ada:0-4 0 1 2;4-7? waits;7-12 0 1 2 3|Bo:0-4 3 4 5;4-7? waits;7-12 4 5 6 7|Cy:0-4 6 7 8;4-7? waits;7-12 8 9 10 11|Dee:0-4 9 10 11;4-12? lunch',
          's',
          '',
          'Everybody stops, although only Dee has left',
        ),
      ),
      page(
        'When do you move the bookmark?',
        `A helper reads a flash, checks it, sends the alert. When does it write down that it’s done? If it does so *before* the work and crashes, the flash is skipped. If it does so *afterward* and crashes, the flash is done again.

Skipped or twice: there’s no third option at this place. Nearly always, twice is better, provided that twice does no harm. The finder here crashes two times. Try both.`,
        cluster(
          `mark_first = True                     # try False

class Finder(Node):
    def start(self):
        self.after(20, "next")

    def next(self):
        spot = self.disk.get("bookmark", 0)
        if spot == len(log):
            return
        if mark_first:
            self.disk["bookmark"] = spot + 1
        self.after(30, "alert", spot)

    def alert(self, spot):
        phone.append(log[spot])
        self.after(5, "done", spot)

    def done(self, spot):
        self.disk["bookmark"] = spot + 1
        self.after(5, "next")`,
          'Move the bookmark only after the work is done. Set `mark_first` to `False`.',
          'mark_first = True  ~> mark_first = False ',
          'phone: Mira Vega Vega Algol',
          `log = ["Mira", "Vega", "Algol"]
phone = []
def scene():
    phone.clear()
    machines(Finder, "Finder")
    crash("Finder", at=75)
    restart("Finder", at=130)
    crash("Finder", at=182)
    restart("Finder", at=230)
    watch("disk.bookmark")
    stop(500)
def end():
    return "phone: " + " ".join(phone)`,
        ),
      ),
    ],
    [
      page(
        'The number to watch',
        `If you only look at one number of a log, let it be the [[consumer lag]]: how many lines are between the end and the bookmark of a team. It tells you at once whether the readers keep up.

A rising lag is an early warning, often hours before anyone complains. Look at the shape, not at the size. A mountain that goes down again is fine. A slope that only goes up isn’t.`,
        lines(
          'A busy hour:2 8 22 34 20 9 3|Too few helpers:2 6 12 19 25 32 39',
          'hours after sunset',
          'thousand lines behind',
        ),
      ),
    ],
  ),
  2044: lesson(
    [
      page(
        'What does Mira do right now?',
        `Somebody starts a new sky map. It needs the present state of each star. It could read the log from the beginning, but that’s two years long, and Mira alone is in it 6,000 times. Only the last one of them counts.

So there’s a second way to tidy up a log. You don’t throw away what’s *old*. You throw away what has been *replaced*. For every key, the newest line stays.`,
        logs(
          'Before:Mira_3.4~ Vega_0.0 Mira_3.1~ Algol_2.1~ Mira_3.3 Algol_2.2|After:Vega_0.0 Mira_3.3 Algol_2.2',
          'Six lines become three, and nothing’s missing',
        ),
      ),
      page(
        'A log that’s also a table',
        `Look at what’s left: each star once, with its latest value. That’s a table. So a [[compacted log]] is both. If you read it from the beginning, you get the whole state. If you go on reading, you get each change as it happens.

A new reader doesn’t need a copy of the database and then the changes since then. It reads one thing, from the front to the back, and stays.`,
        compare(
          ':list: As a table=“How bright is Mira?” Read everything once, keep the last one of each.',
          ':play: As a stream=“Tell me when Mira changes.” Just go on reading.',
          code('Vega    0.0\nMira    3.3\nAlgol   2.2'),
          logs('Changes:Mira_3.3 Algol_2.2 Mira_3.2+', 'and on it goes'),
        ),
      ),
    ],
    [
      page(
        'Build the table from the log',
        `This is how short it is. The program reads the log and keeps the last value for each star. A line without a value means that the star has been deleted, just like the tombstone in your store.

Then tidy the log up, and build the table again. It has to be the same.`,
        python(
          `log = [("Mira", 3.4), ("Vega", 0.0), ("Mira", 3.1),
       ("Algol", 2.1), ("Mira", 3.3), ("Algol", None)]

def table(lines):
    stars = {}
    for star, value in lines:
        if value is None:
            stars.pop(star, None)     # deleted
        else:
            stars[star] = value
    return stars

def tidy(lines):
    last = {star: i for i, (star, _) in enumerate(lines)}
    return [l for i, l in enumerate(lines) if last[l[0]] == i]

compact = False                       # try True
used = tidy(log) if compact else log
print(len(used), "lines ->", table(used))`,
          'Keep only the newest line of each star. Set `compact` to `True`.',
          'compact = False  ~> compact = True ',
          "3 lines -> {'Vega': 0.0, 'Mira': 3.3}",
        ),
      ),
      page(
        'Which log forgets how?',
        `Not every log may be tidied up like this. For the flashes themselves, each one counts, and “only the newest per star” would destroy the data. They’re kept for a week and then thrown away by age.

So decide for each log what a line is. Is it something that *happened*, or is it how something *is* now?`,
        table(
          'Log|A line is|Forget by\nFlashes|something that happened|age: 7 days\nBrightness now|a state|key: keep the newest\nWho may log in|a state|key: keep the newest\nTelescope moves|something that happened|age: 90 days',
        ),
      ),
    ],
    [
      page(
        'The bookmarks are in there, too',
        `Where does Kafka keep the bookmarks of all teams? In a log. The key is the team and the lane, and the value is the line number. It’s compacted, because only the last bookmark matters.

It’s a nice example of building with your own parts. A log keeps the bookmarks for the logs. Tap the four things that Night Watch stores the same way.`,
        parts(
          'grid',
          ':pin: Bookmarks=Key: team and lane. Value: line 4,711.|:user: Permissions=Key: person. Value: what they may do. Every service has a copy in memory.|:telescope: Telescopes=Key: site. Value: where it’s pointing now.|:wrench: Settings=Key: name. Value: the setting. Changes arrive within a second, everywhere.',
        ),
      ),
    ],
  ),
  2045: lesson(
    [
      page(
        'What the night demands',
        `Now you put it all together. Five cameras send ten million flashes a night, 80 KB each. The finder wants them within seconds, the archive by morning, and the sky map whenever it likes. A week has to be kept, in case somebody finds a bug.

At midnight, a machine will die. You don’t know which one.`,
        code(
          `flashes     10 million a night, 80 KB each
peak        2,800 a second = 224 MB/s
readers     3 teams: finder, archive, sky map
keep        7 days
allowed     one machine may die, any time
finder      200 flashes a second per helper`,
          [1, 4],
          'Six lines, and the rest follows from them',
        ),
      ),
      page(
        'How much really flows?',
        `The cameras send 224 MB/s. But each byte is written three times, because there are three copies. And each of the three teams reads it once. So 224 becomes 1,344 MB/s that have to go through the network cards of the machines.

One card with 10 Gbit/s manages 1,250 MB/s in each direction. Three machines would be enough on paper. Then one of them dies.`,
        columns(
          'Cameras send:224|Written, 3 copies:672|Read, 3 teams:672|Together:1344',
          '',
          'MB per second at the peak',
        ),
      ),
    ],
    [
      page(
        'Seven days on disks',
        `800 GB a night, three copies, seven nights: that’s almost 17 TB. Spread over five machines, each one holds 3.4 TB. With disks of 4 TB, that’s just about fine, and there’s no reserve for a larger camera.

Change the days, and you’ll see what this wish costs. It’s often the number that decides how many machines you buy, not the speed.`,
        dial(
          'Days',
          '1|3|*7|30',
          (n) =>
            `Keep {} ${n === 1 ? 'day' : 'days'}: 5 machines with **${(0.48 * n).toFixed(1)} TB** each. ${n < 8 ? 'A 4 TB disk is enough.' : 'Now you’re building an archive, and you already have one.'}`,
          (n) => columns(`Needed per machine:${+(0.48 * n).toFixed(1)}|One disk:4`, ' TB'),
        ),
      ),
      page(
        'Midnight',
        `Machine 3 dies. It had led a fifth of the lanes and held copies of others. Follow it minute by minute, and look for the moment in which something could go wrong.

It’s not the crash. It’s the hours after it, in which there are only two copies of many lanes. A second death would stop them. So how quickly the third copy is rebuilt matters more than how quickly a new leader is chosen.`,
        walk(
          ':x: 00:00:00=Machine 3 is dead. Its lanes have no leader.|:eye: 00:00:06=The controller has noticed. Other copies from the list take over.|:send: 00:00:07=The cameras find the new leaders and send again what wasn’t confirmed.|:shield: 00:00:07 to 01:30=Many lanes have two copies. It still works, because two are enough.|:copy: 01:30=Machine 6 has fetched all copies. Everything’s there three times again.',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the log',
        `You started with a file to which you only add at the end. You’ve cut it into pieces, into lanes and into copies, and now it carries ten million flashes and shrugs at a dead machine.

One thing has been taken for granted all along: the controller, who notices that somebody’s dead and names a new leader. But who watches the controller? That’s the next unit.`,
        cheat(
          'A log for everything',
          'Bookmarks: The log stays, the readers remember|Files: Cut by time, delete whole files|Lanes: Order only within a lane, so choose the key well|Saved: On all who keep up, and at least two|New leader: Whoever comes back cuts off what nobody confirmed|Teams: One reader per lane, bookmark after the work|Forgetting: By age for events, by key for states',
        ),
      ),
    ],
  ),
}
