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
  parts,
  race,
  shifts,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  2102: lesson(
    [
      page(
        'It’s snowing in the Andes',
        `At noon, the cable breaks under the snow. The road is closed, and the repair crew won’t come for eleven days. But above the clouds, the sky is crystal clear. These could be the best nights of the year.

So the question isn’t “how do we get the line back?” It’s: *what does the mountain need so that it can work without us?*`,
        topo('dome Andes:0:0.5*|cloud Snow:1.5:0.5|database Palma:3:0.5', 'Andes>Snow:nox|Snow-Palma'),
      ),
      page(
        'Every question to Palma is a crack',
        `Go through an ordinary night and write down each time the mountain asks for something. May Pilar log in? Which stars are in this corner of the sky? What number does the new entry get? Who has the telescope at two o’clock?

Ten small questions, 86 ms each, and nobody has ever noticed them. Tonight, each of them is a place where the work stops.`,
        walk(
          ':key: Log in=“Is this password right?” Palma knows.|:star: Compare=“Is there already a star here?” Palma knows.|:list: Number=“What’s the next free one?” Palma knows.|:send: Store=“Please keep this picture.” Palma has the disks.',
        ),
      ),
    ],
    [
      page(
        'Bring the answers along',
        `For most of these questions, the answer can be on the mountain *beforehand*. A copy of the catalog, a day old, is good enough to recognize known stars. The plan for the next month hardly ever changes. The logins can be checked with a signed pass that’s valid for two weeks.

Building like this has a name: [[offline first|offline-first]]. The program works with what’s here, and the line is only used to compare notes.`,
        flip(
          'Normally online=The program asks Palma. If Palma doesn’t answer, it shows an error.',
          'Offline first=The program works with its own copy. If there’s a line, the copy is refreshed.',
          topo('dome Andes:0:0.5|database Palma:2.4:0.5*', 'Andes>Palma:every question'),
          topo(
            'dome Andes:0:0.5*|disk Own copy:0.9:0.5*|database Palma:2.6:0.5',
            'Andes>Own copy:every question|Own copy>Palma:now and then~',
          ),
        ),
      ),
      page(
        'And a place for what has to wait',
        `Everything that’s meant for the others goes into an *outbox*: a list on disk, in the right order, each entry with a key. It doesn’t matter to the program whether the list is sent within a second or in eleven days.

And don’t forget the disks. A mountain makes 4 TB per night. Eleven nights are 44 TB, and they have to go somewhere. That has to be bought in summer, not when it’s snowing.`,
        dial(
          'Nights of snow',
          '1|5|*11|20',
          (n) =>
            `For {} ${n === 1 ? 'night' : 'nights'}, the mountain needs **${n * 4} TB** of free disks${n === 20 ? ', and that’s a whole rack' : ''}.`,
          (n) => columns(`Free space:${n * 4}`, ' TB'),
        ),
      ),
    ],
    [
      page(
        'What isn’t allowed without a line',
        `Not everything may go on. Two mountains can’t both book the same big telescope while they can’t talk to each other. For that, there’s exactly one place that decides, and if you can’t reach it, the answer is: later.

So divide the list into three parts. What works just as before? What works, but is checked later? And what has to wait? In an interview, this is the table that shows you’ve really thought about it.`,
        table(
          'Works as before|Checked later|Has to wait\nPictures|New entries|Book Palma!!\nFinding flashes|Notes and names|Change rights\nLooking things up|Local booking|Delete stars',
        ),
      ),
    ],
  ),
  2103: lesson(
    [
      page(
        'The tablet comes back',
        `Pilar’s tablet has a copy of the star list, with 40,000 rows. After three hours without a line, it’s connected again. In the meantime, six rows have changed in Palma. Which ones?

Fetching everything would be right, of course. But for six rows, 40,000 are sent, and there are 200 tablets, each of which loses its line ten times a day.`,
        lengths('Fetch everything:40000|Only what’s new:6', 'rows', 'For six changes'),
      ),
      page(
        '“Since ten o’clock” is a trap',
        `The obvious idea: each row knows when it was last changed. The tablet asks for everything since 10:00. But which 10:00? The clock in the tablet is five minutes fast. When it wrote down “10:00”, it was only 9:55 in Palma. So the changes of these five minutes are never asked for.

And the tablet will never notice. Next time, it asks from 13:00 on.`,
        shifts(
          'Changes in Palma:0-2* Mira;2-4* Vega;4-7? –;7-9 Izar|Tablet asks for:0-5! never asks;5-9 everything from here',
          'min',
          '5 its “10:00”',
          'Mira and Vega fall into the gap',
        ),
      ),
    ],
    [
      page(
        'Number the changes',
        `Do you remember the log? Palma numbers its changes: 41, 42, 43. The tablet only remembers the last number that it’s seen. Then it says: “I have 40. What comes after it?” No clock, no gap, no doubt.

If the line breaks after 43, that isn’t a problem. The tablet has 43 now and goes on from there next time. It’s a bookmark, exactly like those of the readers in unit 4.`,
        ladder(
          'Tablet|Palma',
          '0>1:6:20:after 40, please|1>0:24:38:41, 42, 43|0>1:62:74:after 43, please|1>0:78:90:44, 45, 46',
          '0:50:break',
        ),
      ),
      page(
        'What’s gone needs a stone',
        `Algol was deleted in Palma: it was a satellite. The tablet asks for all changes, and nothing about Algol is among them. How could it be? The row doesn’t exist anymore. So Algol lives on in the tablet, forever.

That’s why a deleted row isn’t simply removed. A small [[tombstone]] stays there: “number 43, Algol, gone.” It may be cleaned up when all the tablets have seen it, or after a month. Whoever’s been away for longer than that has to fetch everything.`,
        flip(
          'Without a stone=The tablet doesn’t hear about it. Algol lives on.',
          'With a stone=“43: Algol, gone.” The tablet deletes it as well.',
          logs('Palma:Mira Vega Izar|Tablet:Mira Vega Algol! Izar'),
          logs('Palma:Mira Vega Algol~ Izar|Tablet:Mira Vega Algol~ Izar'),
        ),
      ),
    ],
    [
      page(
        'It has to work in both directions',
        `The tablet has news as well: three notes from the mountain. It sends them, each with a key, and Palma puts them into its own log. There, they get the numbers 47 to 49, like all the others.

And in the next round, the tablet receives its own three notes back, now with their numbers. That isn’t a waste. It’s the receipt: only what comes back from Palma is really stored.`,
        steps(
          'Send my own outbox, each with a key|“What comes after 46?”|Receive 47 to 49: my own notes among them|Take them out of the outbox|Remember 49',
        ),
      ),
    ],
  ),
  2104: lesson(
    [
      page(
        'A thin line, for three hours',
        `Somebody has an idea: there’s an old satellite dish in the shed. It works, but only from two to five at night, when the satellite passes, and with 2 Mbit a second. That’s 2.7 GB in three hours.

The mountain has 4 *terabytes* from tonight alone. You can send less than a thousandth of it. So the question isn’t how, but *what*.`,
        lengths('Tonight’s pictures:4000|What fits through:2.7', 'GB', 'Three hours at 2 Mbit/s'),
      ),
      page(
        'Small and important first',
        `Look at what the others really need. The 600 flashes that look really new: 50 MB, and telescopes all over the world are waiting for them. The entries for the catalog: 200 MB. A small cut around each flash: 600 MB. That’s less than a third of the time, and already the most important part.

The full pictures can wait for the snowplow. Nobody will look at them this week anyway.`,
        python(
          `freight = [                    # name, MB, how important
    ("full picture", 4000, 2),
    ("machine logs", 900, 1),
    ("cuts", 600, 4),
    ("flashes", 50, 5),
    ("entries", 200, 4),
]
by_importance = False           # try True

if by_importance:
    freight.sort(key=lambda f: -f[2] / f[1])

room = 2700
for name, size, worth in freight:
    if size > room:
        print(f"{name:13} stops here, {room} MB fit")
        break
    room -= size
    print(f"{name:13} sent, {room} MB left")`,
          'Sort by importance per megabyte. Set `by_importance` to `True`.',
          'by_importance = False           # try True ~> by_importance = True',
          '/^flashes +sent[^]*^cuts +sent/',
        ),
      ),
    ],
    [
      page(
        'Pieces, and a list of what’s arrived',
        `The line breaks twice in these three hours. If you’re sending one big file, and it breaks at 90 percent, you begin again. With bad luck, you never get to the end.

So cut everything into pieces of a few hundred kilobytes and number them. The other side confirms each one. After a break, it says “I have 1 to 812”, and you go on with 813. It’s boring, and it’s the most important sentence in this lesson.`,
        flip(
          'In one piece=The line breaks at minute 50 and at minute 110. Nothing has arrived.',
          'In pieces=The same two breaks. Every piece that’s there stays there.',
          shifts('1.2 GB file:0-50! again;50-110! again;110-180! again', 'min', '110 breaks again'),
          shifts(
            'Pieces:0-50 1 to 1500;50-83 the rest;83-180* the next file',
            'min',
            '110 breaks again',
          ),
        ),
      ),
      page(
        'Small before you send it',
        `Before anything goes out, make it smaller. The catalog entries are text, and packed, they need a fifth. A picture for “was the sky clear?” doesn’t need forty megapixels; a small version is enough. And what the others already have can stay here: send the *difference* to yesterday’s plan, not the whole plan.

Computing is cheap on the mountain, and there’s plenty of time during the day. The line is what’s scarce.`,
        columns(
          'Plan:4|Plan, packed:0.8|Only the difference:0.05',
          ' MB',
          'The same news in three sizes',
        ),
      ),
    ],
    [
      page(
        'The one parcel that may overtake',
        `At 03:20, in the middle of the transfer, Pilar finds something: a star is exploding *right now*. It shouldn’t stand in line behind 400 MB of cuts.

That’s another reason for small pieces. After each piece, look into the outbox: is there anything more important? Then it goes next. With large files, the emergency would have to wait for half an hour. With small pieces, it’s one second.`,
        ladder(
          'Mountain|Satellite',
          '0>1:6:18:cut 211|0>1:24:36:cut 212|0>1:44:56:supernova!|0>1:62:74:cut 213|0>1:80:92:cut 214',
          '0:39:new!',
        ),
      ),
    ],
  ),
  2105: lesson(
    [
      page(
        'Two people, one row',
        `At ten past one, Pilar notes on the mountain: “Mira, 9.1, windy.” At twenty to two, Elin edits the same row in Palma: “Mira, ask Kai about it.” Neither of them could see the other. After the snow, both changes arrive in the same place.

Neither of them made a mistake. So “who was right?” is the wrong question. The right one is: how do we keep *both*?`,
        topo(
          'user Pilar:0:0|user Elin:0:1.2|database Mira’s row:2:0.6*',
          'Pilar>Mira’s row:9.1, windy|Elin>Mira’s row:ask Kai',
        ),
      ),
      page(
        '“The last one wins” is a polite word for losing',
        `Many systems do the simplest thing: they compare the times, and the later row replaces the earlier one. That’s called “last write wins”, and it sounds fair. But the row is replaced as a whole. Elin had only added a note, and Pilar’s measurement is gone, without a message to anyone.

For some things, that’s all right: the last position of a telescope. For work that people have done, it isn’t.`,
        logs(
          'Before:Mira 6.2 clear –|Pilar:Mira 9.1+ windy+ –|Elin:Mira 6.2 clear ask_Kai+|Last wins:Mira 6.2! clear! ask_Kai',
          'The two red ones were Pilar’s night',
        ),
      ),
    ],
    [
      page(
        'Look at what each one changed',
        `Both started from the same row. Compare each version with this *starting point*, field by field. Pilar changed the brightness and the weather. Elin changed the note. That’s three changes in three different fields, and all of them fit together.

Without the starting point, you couldn’t tell: is the brightness 6.2 in Elin’s version because Elin wanted it, or only because Elin hadn’t heard of 9.1? It’s the same trick with which Git merges files.`,
        js(
          `const base  = { star: "Mira", mag: 6.2, sky: "clear", note: "" }
const pilar = { ...base, mag: 9.1, sky: "windy" }
const elin  = { ...base, note: "ask Kai" }
const useBase = false              // try true

const merged = {}
for (const field in base) {
  const mine = pilar[field], theirs = elin[field]
  if (!useBase) merged[field] = theirs   // the last one wins
  else if (mine === theirs) merged[field] = mine
  else if (mine === base[field]) merged[field] = theirs
  else if (theirs === base[field]) merged[field] = mine
  else merged[field] = [mine, theirs]    // ask somebody
}
console.log(merged)`,
          'Compare both versions with the row they started from. Set `useBase` to `true`.',
          'const useBase = false              // try true ~> const useBase = true',
          "/mag: 9.1[^]*note: 'ask Kai'/",
        ),
      ),
      page(
        'If both changed the same field',
        `Pilar says 9.1, Elin says 9.0. Now no trick will help: a machine can’t know who’s right. You have three possibilities. Choose a rule that suits the field: for brightness, maybe the one that was measured on the mountain. Keep both and ask someone. Or change the data so that this can’t happen at all.

The third one’s the best. If brightness isn’t *a field* but a *list of measurements*, there’s no conflict. There are simply two measurements.`,
        flip(
          'One field=Two people, one place. Someone will lose.',
          'A list=Two people, two lines. Nothing to argue about.',
          table('Star|Brightness\nMira|9.1 or 9.0?!!'),
          table('Star|Measured|By\nMira|9.1|Pilar, 01:10\nMira|9.0|Elin, 01:40'),
        ),
      ),
    ],
    [
      page(
        'Add, don’t change',
        `That’s a pattern. What’s only ever *added* never conflicts: a note, a measurement, a flash, an “observed by Kai”. What’s *changed* can conflict: a number that somebody overwrites, a status, a name.

So when you design something for people without a line, ask of each field whether it could be a list. Then most conflicts disappear before you’ve written a single line to solve them.`,
        compare(
          ':check: Add=“Measured 9.1.” “Pilar took part.” “Two boxes more.” The order doesn’t matter.',
          ':x: Change=“Brightness is 9.1.” “Status: done.” “There are 14 boxes.” Here, someone wins and someone loses.',
        ),
      ),
    ],
  ),
  2106: lesson(
    [
      page(
        'One sentence, two authors',
        `Pilar and Elin are writing the report together. The text on both screens is “Mira is bright”. Pilar adds “Today, ” at the beginning. At the same moment, Elin adds “very ” in front of “bright”. For Elin’s program, that’s: “insert at place 8”.

The message arrives at Pilar’s. But there, place 8 is somewhere else by now, because seven letters have been added in front of it.`,
        code(
          `Pilar:  Today, Mira is bright
Elin:   insert "very " at place 8

Pilar's screen:  Today, Mvery ira is bright`,
          [3],
          'The place was right when Elin typed it',
        ),
      ),
      page(
        'Give each letter a name',
        `Places move, but names stay. So each letter gets a name of its own as soon as it’s typed: a counter and who typed it. The “b” in “bright” is called 9a. And Elin’s message now says: “insert very *behind letter 8a*.”

It doesn’t matter what’s been added in front of it. Letter 8a is still letter 8a. This is a [[CRDT|crdt]]: a data type that can be changed anywhere and still ends up the same everywhere.`,
        logs(
          'Places:1 2 3 4 5 6 7 8#b 9|Letters:M i r a _ i s _ b|Names:1a 2a 3a 4a 5a 6a 7a 8a#b 9a',
          'Elin types behind the letter named 8a',
        ),
      ),
    ],
    [
      page(
        'What if both type at the same spot?',
        `Pilar and Elin both type something behind letter 8a. Pilar “very”, Elin “really”. Which one comes first? It’s not important, but it has to be *the same* on both sides, without the two of them discussing it.

So there’s a rule that everyone knows. For example: the letter with the later name comes first, and if the counters are equal, b comes before a. Both sides calculate it for themselves and get the same result: “really very bright”. Not beautiful, but equal.`,
        flip(
          'Without a rule=Pilar’s message arrives first here, Elin’s there. Two different texts.',
          'With a rule=The later name goes first, everywhere. One text.',
          table('Screen|Text\nPilar|Mira is really very bright\nElin|Mira is very really bright!!'),
          table('Screen|Text\nPilar|Mira is really very bright\nElin|Mira is really very bright'),
        ),
      ),
      page(
        'Deleted letters stay',
        `Pilar deletes the “b”. At the same time, Elin types something behind exactly this letter. If the “b” were really gone, Elin’s message would have nothing to hold on to. So it stays, invisible, with a note: “gone”. That’s a tombstone again.

A text with 10,000 letters that a lot of people have worked on may contain 50,000 of them, most of them dead. Good libraries like Yjs or Automerge pack them so tightly that nobody notices.`,
        logs('On screen:M i r a _ i s _ r i g h t|Really there:M i r a _ i s _ b~ r i g h t'),
      ),
    ],
    [
      page(
        'Two schools',
        `There’s an older way, and Google Docs uses it: *operational transformation*. There, the messages do say “place 8”, but a server in the middle knows what else has happened and corrects the number: “that’s place 15 by now.” That needs less memory, but it needs the server.

With names, nobody’s needed in the middle. Two tablets on a snowed-in mountain can compare notes directly. Which one fits depends on whether there’s always a server around.`,
        compare(
          ':server: A server corrects the places=Little memory, well proven. But without the server, nobody may type for long.',
          ':letters: Every letter has a name=Works without a center, even after a month. In return, each letter carries some luggage.',
        ),
      ),
    ],
  ),
  2107: lesson(
    [
      page(
        'What’s the name of something new?',
        `The mountain finds 2,400 new stars each night. Each one gets a number, and up to now, Palma handed them out: 40,000,120,001, then 002, then 003. Without a line, there’s nobody to ask.

If the Andes just count on by themselves, so does Palma. And after the snow, there are 26,000 numbers that belong to two stars each. Pictures, notes and measurements are attached to these numbers, and nobody can take them apart anymore.`,
        logs(
          'Palma:120001#b 120002#b 120003#b|Andes:120001! 120002! 120003!',
          'Each number twice, for different stars',
        ),
      ),
      page(
        'Take a block along',
        `The old solution, and still one of the best: Palma gives each mountain a *block*. “Andes, you have 200,000 to 299,999.” Within this block, the Andes may do as they like, without asking anyone. When 70 percent are used up, they ask for the next one, while there’s still a line.

If the mountain never uses the rest, there’s a gap in the numbers. That doesn’t matter. Numbers are free.`,
        walk(
          ':ticket: Summer=“Andes, take 200,000 to 299,999.” Written down in Palma.|:snail: Eleven days of snow=26,400 numbers are used, and nobody’s asked.|:check: After that=Everything goes into the catalog, and no number is there twice.|:plus: Next block=73,000 are left. That’s enough for another month.',
        ),
      ),
    ],
    [
      page(
        'Roll the dice, but with many sides',
        `Or everyone rolls the dice. If the number is long enough, two of the same will practically never come up. A [[UUID|uuid]] has 122 random bits. You’d have to roll a billion of them every second, for about 85 years, before it’s fifty-fifty that two are the same.

But if you save digits, it goes wrong much earlier than you’d think. With eight digits, there are a hundred million numbers, and still: after about 12,000 rolls, there’s probably a pair.`,
        python(
          `from random import seed, randrange

pieces = 2                       # of 4 digits each. Try 4
seed(4)

seen, twice = set(), 0
for i in range(20000):
    number = tuple(randrange(10000)
                   for _ in range(pieces))
    if number in seen:
        twice += 1
        if twice == 1:
            print("first pair after", i, "numbers")
    seen.add(number)

print(f"{pieces * 4} digits, 20,000 numbers:")
print("given twice:", twice)`,
          'Take twice as many digits. Set `pieces` to `4`.',
          'pieces = 2                       # of 4 digits each. Try 4 ~> pieces = 4',
          'given twice: 0',
        ),
      ),
      page(
        'Time, place, counter',
        `There’s a middle way that came from Twitter, called Snowflake. The number is put together from three parts: the time in milliseconds, the number of the machine, and a small counter for the same millisecond. That fits into 64 bits.

It’s unique, because no two machines have the same number. And it’s sorted by time, almost as a gift. Its weak point is the clock: if it’s ever set back, the same number could come up again. So it has to refuse to work until the time has caught up.`,
        logs('Number:time,_41_bits#b machine,_10#c counter,_12#d', 'One number, made of three'),
      ),
    ],
    [
      page(
        'Choosing an ID while offline',
        `If people have to read the number out loud, take short ones from a block. If anybody anywhere has to be able to create something, on a phone in a tunnel, roll the dice. Put the time first to sort by the clocks on the devices. If those clocks disagree, two entries can still appear out of order.

And if someone asks you in an interview “why not simply count?”, the answer is: because then there has to be *one* place that counts, and I don’t want to depend on it.`,
        table(
          'Way|Length|Without a line|Sorted\nCount in one place|short|no!!|yes\nBlock|short|yes, until it’s used up|roughly\nDice|long|always|no\nTime, place, counter|medium|with a site ID|by local clock',
        ),
      ),
    ],
  ),
  2108: lesson(
    [
      page(
        'Back after a month',
        `A tablet was lying in a drawer on the mountain. After a month, it’s turned on and connected. It has 300 changes in its outbox, a copy of the rules from last month, and it’s firmly convinced that it’s right.

In the meantime, somebody has left the team. Two stars were merged into one. The brightness is now stored with two decimals. The tablet doesn’t know any of that. It can’t know.`,
        shifts(
          'Palma:0-8 old;8-15* rights;15-22* merged;22-30* decimals|Tablet:0-1 last contact;1-29? in a drawer;29-30* here I am',
          'days',
          '',
          '',
          32,
        ),
      ),
      page(
        'The tablet proposes, home decides',
        `So don’t think of its changes as facts. They’re *proposals*. At home, each one goes through the same door as everything else: is this person still allowed to do that? Does the star still exist? Is the value possible? Have we had this one already?

The checks on the tablet are only there so that Pilar sees mistakes right away. They’re a courtesy, not a protection. Whoever has the tablet in their hands can change everything on it.`,
        choose(
          'Pilar’s note|A wish by somebody who left|A brightness of 9,100',
          [
            '{}: known, allowed, plausible. **Taken over**, even though it’s four weeks old.',
            '{}: the rights were taken back three weeks ago. **Refused**, with a message.',
            '{}: no star is that. **Put aside**, and Pilar is asked.',
          ],
          (i) =>
            topo(
              `tablet Tablet:0:0.5|shield Check:1.5:0.5*|database Catalog:3:0.5`,
              `Tablet>Check:proposal|${i === 0 ? 'Check>Catalog:yes' : i === 1 ? 'Check>Catalog:nox' : 'Check-Catalog'}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Which rules count: then or now?',
        `A tricky question. Somebody was allowed to observe on March 3, did so, and left on March 5. On April 1, the tablet arrives with the observation. Is it valid?

It depends on the *kind* of change. The observation happened at a time when it was allowed. It’s a fact, and you keep it. But “delete Vega” is a wish that would only take effect now, and now the person has no rights anymore. So facts by the rules of then, wishes by the rules of now.`,
        table(
          'Change|Made on|Rule|Result\nObserved Mira|March 3|of March 3|keep\nDelete Vega|March 3|of today|refuse!!',
        ),
      ),
      page(
        'How long may a pass be valid?',
        `The tablet also needs rights for the time without a line. It gets a signed pass that says who it belongs to and how long it’s valid. If it’s valid for a year, a stolen tablet opens all the doors for a year. If it’s valid for a day, Pilar is locked out on day two of the snow.

There’s no right number, only a price on both sides. Two weeks for looking and observing, one hour for deleting, is a good beginning.`,
        dial(
          'Days valid',
          '1|*14|365',
          (n) =>
            `If the pass is valid for {} ${n === 1 ? 'day' : 'days'}, Pilar can work ${n < 11 ? '**only one** of the eleven days' : 'through the **whole** time of the snow'}, and a stolen tablet is a danger for **${n === 1 ? 'a day' : n === 14 ? 'two weeks' : 'a year'}**.`,
          (n) =>
            shifts(
              `Snow:0-11 no line|Pass:0-${Math.min(n, 30)}* valid${n > 30 ? ', and valid, and valid' : ''}`,
              'days',
              '',
              '',
              30,
            ),
        ),
      ),
    ],
    [
      page(
        'Say no in a friendly way',
        `If one change out of 300 is refused, the other 299 have to go through anyway. Don’t reject the whole parcel. And don’t throw the one away silently: Pilar worked on it. Put it aside with the reason, show it, and offer a way: “This star is now called Mira A. Take it over there?”

The worst thing a sync can do is hang forever on a single entry. It’s one of the most common mistakes, and nobody tests for it.`,
        story(
          ':check: 1 to 211=Taken over.|:x: 212=“Star 88 doesn’t exist anymore.” Put aside, with a reason.|:check: 213 to 300=Taken over as well. Nobody waits for 212.|:user: Pilar=Sees one question on the screen and answers it with a tap.',
        ),
      ),
    ],
  ),
  2109: lesson(
    [
      page(
        'Day twelve',
        `The snowplow has come through, the cable is repaired. On the mountain, there are 44 TB of pictures, 26,400 new entries, 6,600 flashes worth looking at, 300 notes, and a tablet with old rules. In Palma, life has gone on for eleven days.

Now everything wants to go through the same line. It manages 1 Gbit a second, and that’s about 10.8 TB per day. Tonight, 4 new ones are coming on top of that.`,
        columns('Waiting:44|New each night:4|Line per day:10.8', ' TB'),
      ),
      page(
        'In what order do you go home?',
        `If the oldest picture goes first, everything else stands behind it: a week for the pictures, and only then is the catalog complete. If the small things go first, the catalog is complete after half an hour, and the heavy pictures follow at their leisure.

You already know this from the satellite. It’s only that this time, nobody’s forcing you to. That’s why it’s so often forgotten.`,
        race('Everything in order:168|Small things first:0.5', 'h', 'Until the catalog is complete'),
      ),
    ],
    [
      page(
        'Tonight comes first',
        `At 20:00, a new night begins, and a new flash has to be out within 60 seconds. If the backlog fills the line completely, the new flashes are stuck behind it. You’d have to apologize for eleven days of snow *and* for tonight.

So give the backlog only a part, about sixty percent, and let anything that’s new overtake. And here’s the nice part: it takes a week either way. What the backlog takes away from tonight would only have to be sent tomorrow.`,
        dial(
          'Share for the backlog',
          '50|*60|100',
          (n) =>
            `If the backlog gets {} percent, it’s gone after **${n === 50 ? 9 : 7} days**, and a new flash is out after **${n === 100 ? '15 minutes' : '20 seconds'}**.`,
          (n) =>
            shifts(
              `Line:0-${n} backlog;${n === 100 ? '100-101' : n + '-100* tonight'}`,
              '%',
              '',
              '',
              100,
            ),
        ),
      ),
      page(
        'And then compare',
        `Everything has arrived. Really everything? Don’t believe it, count it. The mountain makes a list: so many pictures for each night, and one fingerprint across all of them. Palma does the same. If the two match, the disks on the mountain may be wiped, and not a minute earlier.

On day three, there’s one picture too few. It’s fetched again, 4 GB. Without the comparison, somebody would have found out in two years.`,
        table(
          'Night|Mountain|Palma|\n1|1,000|1,000|ok\n2|1,000|1,000|ok\n3|1,000|999|one missing!!\n4|1,000|1,000|ok',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the snow',
        `Build it so that the line is a luxury. Bring the answers along beforehand. Number the changes. Send small and important things first. Prefer adding to changing. Give things names that nobody has to ask for. And trust the device, but check at home.

Pilar digs out the door. In the meantime, there’s been a decision in Palma: the whole catalog is getting a new format. Without a single night off. Is that possible?`,
        cheat(
          'Often offline',
          'Before: Copy, plan, passes, numbers, free disks|Meanwhile: Work locally, and fill the outbox|Compare notes: “What comes after 40?”, with tombstones|Thin line: Small, important, in pieces|Conflict: Field by field, from the same beginning|Text: Letters with names|Home: Proposals, checked with today’s rules|After: New things first, then the backlog, then count',
        ),
      ),
    ],
  ),
}
