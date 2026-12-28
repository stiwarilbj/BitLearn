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
  logs,
  page,
  race,
  shifts,
  steps,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  2070: lesson(
    [
      page(
        'A firework that never happened',
        `Night Watch counts flashes per minute. At 22:14, the number shoots up: sixteen instead of four. Pilar wakes up the whole team. But the sky was quiet. The line from the Andes had been cut for ten minutes, and when it came back, all the waiting flashes arrived at the same time.

The counter had counted correctly. It just answered a different question: not “when did it flash?”, but “when did I hear about it?”.`,
        columns(
          '10:3|11:2|12:3|13:3|14:16|15:4',
          ' flashes',
          'Minutes after 22:00, counted by the time of arrival',
        ),
      ),
      page(
        'Two times, not one',
        `Every event has two times. The [[event time]] says when it happened, and only the camera knows that. The [[processing time]] says when your computer deals with it.

On a good day, they’re a second apart. On a bad one, they’re hours apart. If you read the camera’s time, the firework disappears, and each flash ends up in its proper minute.`,
        flip(
          'By arrival=One large peak at 22:14, and too little before it.',
          'By event time=Four, five, three. An ordinary night.',
          columns('10:3|11:2|12:3|13:3|14:16', '', 'Minutes after 22:00'),
          columns('10:4|11:5|12:4|13:5|14:4', '', 'Minutes after 22:00'),
        ),
      ),
    ],
    [
      page(
        'Which clock for which question?',
        `The arrival time isn’t useless. If you want to know whether your computers are busy, it’s exactly the right one. If you want to know what happened in the sky, it’s the wrong one.

So don’t throw away either of them. Write both on every flash, and next to each chart, write which one it uses.`,
        table(
          'Question|Clock\nHow many flashes per minute in the sky?|when it happened\nIs the finder overloaded?|when it arrived\nHow far behind are we?|both: one minus the other!!\nWhat did we charge last month?|when it happened',
        ),
      ),
      page(
        'And if the camera’s clock is wrong?',
        `Then the event time is wrong as well, and that’s worse, because nobody notices. The camera at the Cape was once three minutes ahead. All its flashes seemed to come from the future.

So the observatories take the time from satellites. And the system checks: a flash that claims to have happened in the future is put aside, and someone gets a message. Phones and cheap sensors need such a check even more.`,
        walk(
          ':satellite: Set it=The camera asks for the time every few minutes.|:pin: Stamp it=The time is written onto the flash at once, not later on the way.|:scale: Check it=Is it in the future? Is it older than a day? Then put it aside.|:clock: Add yours=The moment of arrival goes next to it. Now you know the delay, too.',
        ),
      ),
    ],
    [
      page(
        'How late are we?',
        `The difference between the two clocks is worth a chart of its own. Here’s one evening at the Andes: usually a second, then ten minutes, then back to normal.

If this line rises, you know before everyone else that something’s wrong, and all your other numbers should be read with care.`,
        shifts(
          'Andes:0-14 1 second;14-24! no line;24-26* catches up;26-40 1 second',
          'min',
          '24 back',
          'The delay between “it flashed” and “we know”',
        ),
      ),
    ],
  ),
  2071: lesson(
    [
      page(
        'A sum over something endless',
        `“How many flashes were there?” In the last unit, that was an easy question. You had all the pictures, and at some point you were done. In a stream, there’s no last flash. If you wait for the end, you’ll never say anything.

So you cut the river into pieces: “how many in the last ten minutes?” Such a piece is called a [[window]], and there’s more than one way to cut.`,
        logs(
          'The river:3#a 4#a 3#a / 5#b 4#b 12#b / 4#c 3#c 4#c / 5#d 3#d',
          'One color for each window',
        ),
      ),
      page(
        'Equal pieces, and their edges',
        `The simplest way: from 22:00 to 22:10, from 22:10 to 22:20, and so on. Each flash belongs to exactly one window. It’s easy to compute, easy to understand, and right for reports and bills.

But look at the edges. Six flashes from the same star, between 22:07 and 22:14. The first three are in one window, the other three in the next. Both of them say “three”, and nobody is alarmed.`,
        shifts(
          'Window 1:0-10 3 flashes|Window 2:10-20 3 flashes|The outburst:6.5-13.5! 6 flashes',
          'min',
          '10 cut',
          'The cut goes right through the middle',
        ),
      ),
    ],
    [
      page(
        'Overlapping pieces',
        `Now a new window begins every five minutes, and each one lasts for ten. They overlap, and whatever is cut apart in one of them is whole in the next.

The price: each flash is counted twice. If a new window begins every minute, it’s ten times. So choose the step as small as the question needs, not as small as possible.`,
        dial(
          'A new window every … minutes',
          '10|*5|2|1',
          (n) =>
            `A new window begins every {} ${n === 1 ? 'minute' : 'minutes'}, and each one lasts for 10. So each flash is counted **${10 / n === 1 ? 'once' : 10 / n === 2 ? 'twice' : 10 / n + ' times'}**.`,
          (n) =>
            shifts(
              Array.from(
                { length: Math.min(4, Math.ceil(12 / n)) },
                (_, i) => `W${i + 1}:${i * n}-${i * n + 10}${i === 1 && n < 10 ? '*' : ''} `,
              ).join('|'),
              'min',
            ),
        ),
      ),
      page(
        'Cut wherever there’s a pause',
        `A star doesn’t care about your clock. It flashes six times, and then it’s quiet for half an hour. The natural piece is “everything until a long pause”. This is called a session. Websites use it as well: one visit, from the first click to the last.

These windows are all different in length. And you only know that one is over when nothing has happened for a while. So the answer always comes a bit late.`,
        shifts(
          'Mira:0-3 visit 1;18-31 visit 2;50-54 visit 3',
          'min',
          '',
          'Each one ends after five minutes without a flash',
        ),
      ),
    ],
    [
      page(
        'Which one do you take?',
        `Ask yourself what the number is for. If somebody adds up windows, they have to be equal and without overlap. If somebody’s watching out for a burst, they should overlap. If it’s about one visit or one outburst, cut at the pause.

And don’t forget the key. Usually, you don’t want one window for the whole sky, but one *for each star*. With a million stars, that’s a million small counters in memory.`,
        compare(
          ':scale: Equal=Reports, bills, charts. Can be added up.',
          ':loop: Overlapping=“More than 5 in any 10 minutes.” Alarms and averages.',
          logs('Cut:1#a 2#a 3#a / 4#b 5#b 6#b'),
          logs('One:1#a 2#a 3#a 4#a|Two:_ _ 3#b 4#b 5#b 6#b'),
        ),
      ),
    ],
  ),
  2072: lesson(
    [
      page(
        'Closing the door',
        `It’s 22:11. You want to publish the number for the window from 22:00 to 22:10. Most of the flashes are there. But somewhere, one is still on its way, through a slow line or a satellite. How long do you wait for it?

If you close right away, you miss a few. If you wait for an hour, the number is complete, and nobody needs it anymore.`,
        lengths(
          'After 1 second:70|After 5 seconds:94|After 1 minute:98.4|After 10 minutes:98.9|After 3 hours:100',
          '%',
          'How many flashes of a window have arrived',
        ),
      ),
      page(
        'A sign in the river',
        `The system can’t *know* whether somebody’s still coming. But it can estimate: “I’ve seen flashes from 22:10:05, and they’re rarely more than five seconds late. So by now, everything up to 22:10:00 should be here.”

This sentence is called a [[watermark]]. It travels along with the flashes, and everyone who sees it may close the windows before it. Usually it’s right. It’s not a guarantee.`,
        walk(
          ':eye: Seen=The newest flash is from 22:10:02.|:cut: Subtract=Five seconds of patience. The watermark says 22:09:57.|:clock: Next=A flash from 22:10:06 arrives. The watermark says 22:10:01.|:flag: Close=The window that ends at 22:10:00 may be closed now.',
        ),
      ),
    ],
    [
      page(
        'Watch it move',
        `This program has flashes in the order of their arrival. The watermark is always the newest time, minus your patience. When it has passed the end of a window, the number is printed, and the window is closed.

Without any patience, the first one from the bad line is already too late.`,
        python(
          `arrivals = [1, 4, 8, 7, 11, 9, 13, 16, 12, 22, 25]
patience = 0                   # seconds. Try 3

windows, closed, late = {}, set(), []
newest = 0
for t in arrivals:             # t: when it happened
    start = t // 10 * 10       # its window: 0, 10, 20
    if start in closed:
        late.append(t)
        continue
    windows[start] = windows.get(start, 0) + 1
    newest = max(newest, t)
    watermark = newest - patience
    for s in sorted(windows):
        if s not in closed and s + 10 <= watermark:
            print(f"{s}-{s + 10} s: {windows[s]} flashes")
            closed.add(s)
print("too late:", late)`,
          'Wait for three seconds. Set `patience` to `3`.',
          'patience = 0  ~> patience = 3  ',
          'too late: []',
        ),
      ),
      page(
        'First a number, then a better one',
        `You don’t have to decide between quick and complete. Publish a first number after a few seconds, and mark it as provisional. If somebody arrives late, publish a corrected one. After three hours, you say: that’s final.

You know this from election nights. Nobody’s angry that the first numbers change, because it says so on the screen. But whoever reads your numbers must be able to cope with corrections.`,
        shifts(
          'The window:0-10 collects;10-11* 41 flashes;11-24 43;24-40 44, final',
          'min',
          '10 end',
          'The same window, three times, and better each time',
        ),
      ),
    ],
    [
      page(
        'What about the ones that are really late?',
        `After four hours, one more flash arrives, from a station that had no power. The window is long gone, and its memory is free again. What now?

Never throw it away in silence. Put it into a list of its own, count how long the list is, and add it during the night, when you compute the day once more from the log. If the list suddenly gets longer, that’s an alarm in itself.`,
        choose('Silently ignore it|Keep all windows open|A list of latecomers', [
          '{}: the total is wrong, and **nobody will ever find out**.',
          '{}: correct, but your memory **fills up** with windows from last month.',
          '{}: the quick number stays quick, and **the log corrects it** at night.',
        ]),
      ),
    ],
  ),
  2073: lesson(
    [
      page(
        'What the counter has in its head',
        `The counter has been running for nine days. It knows 1.4 million stars, and for each of them how often it flashed in the last hour. This knowledge is called [[state]], and it’s in memory.

Then the power fails. The log still has all the flashes, so you could read nine days again. That would take half a night. The counter needs something better: a photo of its memory, every minute.`,
        lengths(
          'Read nine days again:5|Load a photo and read one minute:0.01',
          'hours',
          'Until the counter knows everything again',
        ),
      ),
      page(
        'The photo and the bookmark',
        `A photo of the counts alone is no use. You also have to know which flashes are already in it. So two things belong together: the counts, and the bookmark in the log at exactly this moment.

If the bookmark is a bit older than the counts, a few flashes are counted twice after a crash. If it’s newer, a few are missing. Only if both come from the same moment is it right.`,
        table(
          '|Counts|Bookmark|After the crash\nBoth from the same moment|41|41|correct\nBookmark too old|41|38|3 counted twice!!\nBookmark too new|41|44|3 missing!!',
        ),
      ),
    ],
    [
      page(
        'But when is “the same moment”?',
        `With one computer, that’s easy: stop, take a photo, go on. But the counter gets its flashes from many lanes, and it’s spread over many machines. Things are on their way everywhere, and there’s no moment that’s the same for all of them.

You could stop everything, wait until all the rivers are empty, and take the photo. That works. It also means that nobody watches the sky for a few seconds, every minute.`,
        topo(
          'log Andes:0:0|log Cape:0:1.6|server Counter 1:1.5:0|server Counter 2:1.5:1.6|bell Alarms:3:0.8',
          'Andes>Counter 1:7*|Andes>Counter 2:4*|Cape>Counter 1:2*|Cape>Counter 2:9*|Counter 1>Alarms|Counter 2>Alarms',
        ),
      ),
      page(
        'A marker floats down the river',
        `Here’s the elegant way. Put a marker into every river, between two flashes, and note the bookmark at this spot. The markers float along with everything else.

When a counter has received the marker from *all* its rivers, it takes its photo. Everything before the markers is in it, and nothing after them is. Nobody had to stop. This is called a [[checkpoint]] with markers, and systems like Flink work this way.`,
        walk(
          ':flag: Set off=A marker goes into each lane. Andes at 41, Cape at 17.|:clock: One’s there=The marker from the Andes has arrived. What comes after it has to wait for a moment.|:camera: Both are there=Now the counter takes its photo: counts, and bookmarks 41 and 17.|:send: Go on=The marker is passed on to the next machine, and it does the same.',
          (i) =>
            logs(
              [
                'Andes:40 41 F!|Cape:16 17 F!',
                'Andes:F! 42 43|Cape:16 17 F!',
                'Andes:F! 42 43|Cape:F! 18',
                'Andes:42 43|Cape:18|Photo:41 17',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How often?',
        `A photo costs something: a few gigabytes have to go into the large store. If you take one every second, you do nothing else. If you take one every hour, you have to read an hour again after a crash.

A minute is a good start. Then ask yourself how long the counter may be missing. And save only what has changed since the last photo. You know this trick from your key-value store: the files there are immutable, so most of them are already saved.`,
        dial(
          'Seconds between photos',
          '5|*60|600|3600',
          (n) =>
            `With a photo every {} seconds, the counter spends **${n === 5 ? '30' : n === 60 ? '3' : n === 600 ? '0.3' : '0.05'} percent** of its time on them, and after a crash it needs **${n === 5 ? '4 seconds' : n === 60 ? '10 seconds' : n === 600 ? '70 seconds' : '7 minutes'}**.`,
          (n) => columns(`Until it’s back:${n === 5 ? 4 : n === 60 ? 10 : n === 600 ? 70 : 420}`, ' s'),
        ),
      ),
    ],
  ),
  2074: lesson(
    [
      page(
        'Correct inside, twice outside',
        `After a crash, the counter goes back to its last photo and reads the last few seconds again. Its counts are perfectly right in the end. But in those seconds, it had already sent an alarm to Kai’s phone. And now it sends it again.

A photo can turn back the counter’s memory. It can’t turn back a phone.`,
        shifts(
          'Counter:0-20 reads;20-24 reads on;24-27! crash;27-31* the same again;31-40 reads',
          's',
          '20 photo',
          'Whatever was sent between 20 and 24 is sent a second time',
        ),
      ),
      page(
        '“Exactly once” is a promise about the result',
        `You’ll read on many websites: “with exactly-once processing”. That sounds as if each flash were touched only once. That’s not what it means. After each crash, things are done again.

What’s meant is: *the result looks as if* everything had happened once. Inside, repetition is normal. The art is not letting it out. You need one of two tricks for that.`,
        compare(
          ':lock: Inside=Counts, bookmarks, tables. They can be turned back together.',
          ':globe: Outside=Phones, mails, mirrors, bank accounts. What’s out is out.',
        ),
      ),
    ],
    [
      page(
        'Trick one: give it a number',
        `Each alarm gets a number that depends on nothing but its content: the star and the minute. If the counter computes it again after a crash, the same number comes out. The phone keeps a list of the numbers it has already seen and stays quiet the second time.

You know this from the log, and from booking systems. It works whenever the receiver can remember something.`,
        ladder(
          'Counter|Phone',
          '0>1:0:14:mira-2214!|0>1:44:58:mira-2214 again|1>0:64:78:I know that one',
          '1:16:rings|0:30:crash|1:60:quiet',
        ),
      ),
      page(
        'Trick two: hold it back',
        `If the receiver can’t remember anything, hold the results back. The counter writes them down, but nobody can see them yet. When the photo is complete, they’re released, all at once. If it crashes before that, they’re thrown away together with everything else.

It’s a small transaction: results, counts and bookmarks become valid together, or not at all. The price is waiting. No result comes out before the next photo.`,
        walk(
          ':list: Write=Three alarms are ready. They’re marked “not valid yet”.|:camera: Photo=Counts and bookmarks are saved.|:check: Release=Now the three alarms are valid, and everyone can read them.|:x: Or a crash=Then they were never valid, and they’re computed again.',
          (i) =>
            logs(
              [
                'Results:a+ b+ c+',
                'Results:a+ b+ c+|Photo:41 17',
                'Results:a#c b#c c#c|Photo:41 17',
                'Results:a~ b~ c~',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where should the border be?',
        `Trick two is right for tables, files and other logs. They can wait for a few seconds, and they understand transactions. Trick one is right for phones, mails and payments. They’re in a hurry, or they don’t know what a transaction is.

If you have neither, one more way is left: do something that’s harmless when repeated. “Point the mirror at Mira” may be said twice. “Turn the mirror by ten degrees” may not.`,
        table(
          'Receiver|Trick\ntable or log|hold it back\nphone, mail|a number\npayment|a number, saved for a long time\nmirror|“point at Mira”, not “turn by 10°”',
        ),
      ),
    ],
  ),
  2075: lesson(
    [
      page(
        'The night when everything flashed',
        `A shower of meteors. Instead of 278 flashes a second, there are 2,800. The finder manages 1,000. So every second, 1,800 are left over. After ten minutes, that’s more than a million.

Where do they go? You have to have an answer to that before the night comes. If you don’t choose one, your system will choose, and it usually chooses “memory full, crash”.`,
        columns('Coming in:2800|The finder manages:1000', '/s', 'Every second, 1,800 are left over'),
      ),
      page(
        'Pushed or fetched?',
        `If the camera pushes its flashes into the finder, the finder has to take them, whether it can or not. If the finder *fetches* them from the log, it takes only as many as it can manage. The rest stays in the log, on a disk with room for days.

It’s the same work, but the pile is now in a place that can cope with it. That’s the most important reason for having the log in between.`,
        flip(
          'Pushed=The pile grows in the finder’s memory, until it’s full.',
          'Fetched=The pile grows in the log. The finder works at its own pace.',
          topo(
            'telescope Cameras:0:0.5|log Log:1.4:0.5|server Finder:2.8:0.5x',
            'Cameras>Log:2,800|Log>Finder:2,800x',
          ),
          topo(
            'telescope Cameras:0:0.5|log Log:1.4:0.5*|server Finder:2.8:0.5',
            'Cameras>Log:2,800|Log>Finder:1,000',
          ),
        ),
      ),
    ],
    [
      page(
        'Slow down, all the way back',
        `In a chain, the last one can be the slow one: the database that stores the alarms. Then the finder must not produce more than the database takes. So it stops fetching for a moment. And whoever is in front of it stops as well.

The pressure travels backward, step by step, up to the place where the pile may grow. That’s called [[backpressure]]. TCP does it, and you’ve seen it with threads and queues, too.`,
        walk(
          ':database: Database=“I’ve got 500 waiting. No more, please.”|:search: Finder=Stops writing. Its own shelf fills up, so it stops fetching.|:list: Log=Isn’t bothered. It writes everything down and waits.|:sun: Later=The database is free again. The finder fetches, and the pile gets smaller.',
          (i) =>
            logs(
              [
                'Log:1 2 3|Finder:1 2|Database:1 2 3! 4!',
                'Log:1 2 3 4|Finder:1 2 3! 4!|Database:1 2 3! 4!',
                'Log:1 2 3 4 5 6 7 8 9|Finder:1 2 3! 4!|Database:1 2 3! 4!',
                'Log:1 2 3 4|Finder:1 2|Database:1',
              ][i],
            ),
        ),
      ),
      page(
        'Four answers, and one non-answer',
        `Slowing down keeps everything, but the results come late. For an alarm, late can be the same as never. So sometimes, other answers are better: leave out what’s unimportant, or bring in more helpers.

Often it’s a mixture. The bright flashes are done right away, the dim ones stay in the log until morning, and in the meantime, eleven more helpers are starting.`,
        tiles(
          ':pause: Slow down=Nothing’s lost. Everything comes later.|:box: Put aside=The pile goes onto the disk. The good old log.|:cut: Leave out=Bright ones now, dim ones tomorrow. Say clearly what’s missing.|:users: More helpers=Works well, but only after a few minutes.',
        ),
      ),
    ],
    [
      page(
        'Catching up takes time',
        `The shower is over, and there’s a pile of a million flashes. The finder manages 1,000 a second, and 278 new ones are still coming in. So only 722 are left for the pile. It takes 25 minutes until it’s gone.

Remember this calculation. If your system is 95 percent busy on a normal day, then only 5 percent are left for catching up, and a one-hour outage follows you for a whole day.`,
        dial(
          'Percent busy on a normal day',
          '28|50|*80|95',
          (n) =>
            `If the finder is {} percent busy on a normal day, one hour of outage takes **${n === 28 ? '23 minutes' : n === 50 ? 'one hour' : n === 80 ? '4 hours' : '19 hours'}** to catch up.`,
          (n) => columns(`Catching up:${n === 28 ? 0.4 : n === 50 ? 1 : n === 80 ? 4 : 19}`, ' h'),
        ),
      ),
    ],
  ),
  2076: lesson(
    [
      page(
        'Was it a flash, or a cloud?',
        `A flash is only interesting if the sky was clear at that moment. So each flash needs the weather of the same mountain and the same minute. Flashes come in one river, weather reports in another.

In a database, that would be a simple join. But here, both tables are never complete. The matching row may have come already, or it’s on its way, or it doesn’t exist at all.`,
        logs(
          'Flashes:mira_10#a vega_11#b algol_11#b izar_13#d|Weather:min_9#e min_10#a _ min_11#b _ _',
          'The same color means: these two belong together',
        ),
      ),
      page(
        'Whoever comes first has to wait',
        `Both sides get a memory. When a flash arrives, you look into the weather memory. If the right report is there, fine. If not, you put the flash on a shelf. When a report arrives, you look through the shelf and find everyone who was waiting for it.

This works in both directions, so it doesn’t matter who’s first.`,
        walk(
          ':zap: Flash=Mira, 22:10:41. No report for 22:10 yet. Onto the shelf.|:cloud: Report=22:10, Andes, clear. Who’s been waiting for it? Mira!|:check: Match=Mira was real. Off to the alarms.|:trash: Tidy up=The report stays for a while, in case another flash is late.',
          (i) =>
            logs(
              [
                'Shelf:mira_10#a|Weather:min_9#e',
                'Shelf:mira_10#a|Weather:min_9#e min_10#a',
                'Shelf:_|Weather:min_9#e min_10#a|Out:mira_clear#c',
                'Shelf:_|Weather:min_10#a|Out:mira_clear#c',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The newest one is the wrong one',
        `The quick solution is tempting: just take the newest report there is. But the report *about* 22:10 is written when 22:10 is over. A flash from 22:10:41 would nearly always get the weather of the minute before.

This mistake is mean, because nothing breaks. You get an answer for every flash, and it’s often the right one by chance, because the weather rarely changes. Until a cloud comes.`,
        flip(
          'The newest report=22:09, clear. An alarm goes out for a cloud.',
          'The matching report=22:10, cloudy. No alarm.',
          topo(
            'telescope Mira, minute 10:0:0.5|cloud 9 is clear:2.2:0*|cloud 10 is cloudy:2.2:1',
            'Mira, minute 10>9 is clear',
          ),
          topo(
            'telescope Mira, minute 10:0:0.5|cloud 9 is clear:2.2:0|cloud 10 is cloudy:2.2:1*',
            'Mira, minute 10>10 is cloudy',
          ),
        ),
      ),
      page(
        'How long does the shelf hold?',
        `If the flash waits forever, the shelf fills up. If it waits for ten seconds, the reports aren’t there yet. You need a limit here as well, and the watermark helps: once it has passed 22:11, no more reports about 22:10 are to be expected.

Whoever is still on the shelf then leaves it without a match. Say so on the flash: “weather unknown”. That’s an honest answer, and Elin can deal with it.`,
        dial(
          'Minutes on the shelf',
          '1|*4|10|60',
          (n) =>
            `If each flash waits for up to {} ${n === 1 ? 'minute' : 'minutes'}, the shelf needs **${n === 1 ? '8 MB' : n === 4 ? '33 MB' : n === 10 ? '83 MB' : '500 MB'}**, and **${n === 1 ? '58' : n === 4 ? '86' : '100'} percent** find their weather.`,
          (n) => columns(`Found:${n === 1 ? 58 : n === 4 ? 86 : 100}`, '%'),
        ),
      ),
    ],
    [
      page(
        'When one side hardly ever changes',
        `Often, the second river is just a trickle: which telescope belongs to which mountain, which star has which name. Then you turn it into a small table that each helper carries along. When something changes, the change arrives through the log, and everyone updates their copy.

For most flashes, the right row is already there. Nobody has to ask a database 2,800 times a second.`,
        topo(
          'log Flashes:0:0|log Names, changes:0:1.6|server Helper 1:1.7:0*|server Helper 2:1.7:1.6*|bell Out:3.2:0.8',
          'Flashes>Helper 1|Flashes>Helper 2|Names, changes>Helper 1:copy|Names, changes>Helper 2:copy|Helper 1>Out|Helper 2>Out',
        ),
      ),
    ],
  ),
  2077: lesson(
    [
      page(
        'Sixty seconds, for everybody',
        `A new flash in the sky. Within a minute, an astronomer has to know about it, because some of these things are over after five. That’s the promise Night Watch has made.

Notice two small words in it. “New”: known satellites and planes don’t count. And “within”: not on average, but nearly always. You promise it for 99 out of 100 flashes.`,
        shifts(
          'The flash:0-2* it flashes;2-60 the time you have;60-90! too late',
          's',
          '60 limit',
          'Everything has to fit in between',
        ),
      ),
      page(
        'Write a list of expenses',
        `Treat the sixty seconds like money. Each step gets a part of it, and at the end there should be something left. The first draft looks harmless: send the picture to Palma, look for flashes there, send a mail.

But 4 GB take 32 seconds on this line. More than half of your money is gone before anybody has looked at anything.`,
        lengths(
          'Read the camera:4|Send 4 GB to Palma:32|Look for flashes:3|Wait and check:40|Mail:35',
          's',
          'The first draft: 114 seconds',
        ),
      ),
    ],
    [
      page(
        'The program travels to the mountain',
        `You know the remedy from the last unit. Don’t send the picture to the program, send the program to the picture. A small computer next to the telescope finds the flashes. It’s slower than the ones in Palma and needs nine seconds. But then it only sends 80 KB for each flash.

The big picture still travels to the archive. It just doesn’t have to hurry anymore.`,
        race('Search in Palma:35|Search on site:9.3', 's', 'Until Palma knows about the flash'),
      ),
      page(
        'Unlucky six times',
        `Each step is usually quick and sometimes slow. If only 1 of 100 is slow at each step, that sounds harmless. But with six steps in a row, one of them is slow for about 6 out of 100 flashes.

So don’t add up the averages. Look at the whole chain, from the flash to the ringing phone, and measure the slowest one in a hundred.`,
        js(
          `// seconds for each step: [usual, slow]
const steps = {
  camera: [4, 6], find: [9, 14], send: [0.3, 8],
  group: [2, 5], compare: [2, 4], phone: [2, 40],
}
const askAgain = false             // try true
if (askAgain) steps.phone[1] = 12  // ring again after 10 s

const times = []
let x = 1
for (let i = 0; i < 10000; i++) {
  let sum = 0
  for (const [usual, slow] of Object.values(steps)) {
    x = (x * 16807) % 2147483647   // simple dice
    sum += x % 100 < 2 ? slow : usual
  }
  times.push(sum)
}
times.sort((a, b) => a - b)
console.log("average:   ", Math.round(times[5000]), "s")
console.log("1 of 100:  ", Math.round(times[9900]), "s")`,
          'Let the phone ring again after ten seconds if nobody answers. Set `askAgain` to `true`.',
          'const askAgain = false ~> const askAgain = true ',
          '1 of 100:   29 s',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the river',
        `Look at when it happened. Cut the river to fit the question. Say how long you’ll wait. Take photos together with the bookmarks. And let nothing out twice.

There’s one thing left that you’ve only had in one place so far: the catalog. It’s in Palma, and from Hilo, it’s far away. In the next unit, it moves to five mountains, and still stays a single one.`,
        cheat(
          'Answers while it happens',
          'Clock: When it happened, and next to it when it arrived|Window: Equal, overlapping, or until a pause|Watermark: “I don’t expect anyone older than this”|Checkpoint: Markers, counts and bookmarks from one moment|Outside: A number, or hold it back|Too much: Fetch, don’t push, and drop the dim ones first|Two rivers: Whoever comes first waits, but not forever',
        ),
      ),
    ],
  ),
}
