import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  page,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, chain, plane, row, shape, slots, tree, web } from '../draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')

export default {
  2974: lesson(
    [
      page(
        'How far away is the cellar?',
        `Up to now, everything was within reach. But the office keeps ten million old reports, and they don’t fit on any shelf upstairs. They’re in the cellar. For a computer, that’s the disk.

And the cellar is far away. If one look into memory took a *second*, then a look at a fast disk would take about a quarter of an hour. With an old spinning disk, you’d be gone for more than a day. So from now on, count only one thing: trips.`,
        lengths(
          'Memory:1|A fast disk:1000|A spinning disk:100000',
          'seconds',
          'If a look into memory took one second. Roughly',
        ),
      ),
      page(
        'Twenty trips for one report',
        `A search tree for a million things has about twenty floors. Upstairs, twenty looks were nothing. But if each box is somewhere in the cellar, that’s twenty trips, and each time, you come back with a *single* number.

Nobody would do that. If you’re down there anyway, bring up the whole drawer!`,
        flip(
          'One number for each trip=Two ways to go from here. After twenty trips, you’ve found it.',
          'A whole drawer for each trip=Five ways to go from here. And a real drawer has hundreds.',
          shape(tree('(50* 20 80)')),
          shape(tree('(20_40_60_80* 5_12 25_33 41_57 66_71 85_90)')),
        ),
      ),
    ],
    [
      page(
        'A wide tree is a flat tree',
        `A disk always brings up a whole [[page]] anyway, usually 4, 8 or 16 KB. So fill it up! A page has room for a few hundred numbers and the ways between them.

That’s the [[B-tree|b-tree]]. Each box holds many numbers, in order, and between any two of them there’s a way down. Instead of left or right, you choose between hundreds of ways.`,
        labels(
          'stack',
          'The top drawer=300 numbers, and 301 ways down. It’s usually kept in memory.|The next floor=301 drawers, and 90,000 numbers.|The bottom=90,000 drawers, and 27 million numbers.',
        ),
      ),
      page(
        'How many trips are left?',
        `Here’s what that does to the number of floors, for a whole billion things. Watch what happens between 2 and 10. After that, each extra trip you save needs a much larger drawer.`,
        dial(
          'Ways down from each drawer',
          '2|10|*300',
          (n) =>
            `With {} ways down, you need about **${Math.ceil(Math.log(1e9) / Math.log(n) - 1e-9)}** trips to find one of a billion things. On a spinning disk, that’s ${(Math.ceil(Math.log(1e9) / Math.log(n) - 1e-9) / 100).toFixed(2)} seconds.`,
          (n) =>
            columns(
              `Trips:${Math.ceil(Math.log(1e9) / Math.log(n) - 1e-9)}`,
              '',
              'For one of a billion',
            ),
        ),
      ),
    ],
    [
      page(
        'The tree in nearly every database',
        `When a database finds one of a billion rows in a few milliseconds, there’s almost always a tree like this behind it. SQLite uses pages of 4 KB, PostgreSQL 8 KB, and MySQL 16 KB.

With 16 bytes for a number and the way next to it, hundreds of them fit. And inside a drawer? You’re in memory again, and the numbers are in order. So you do what you did in the very first unit: open it in the middle.`,
        table('|Page|Ways down, roughly\nSQLite|4 KB|250\nPostgreSQL|8 KB|500\nMySQL|16 KB|1,000'),
      ),
    ],
  ),
  2975: lesson(
    [
      page(
        'A tree that grows at the top',
        `An ordinary search tree grows at the bottom: a new number hangs itself below an old one. That’s how it becomes crooked.

This one does it the other way around. New numbers always go into a drawer that’s *already there*, at the very bottom. And if the tree gets taller, then it’s because there’s a new drawer on top. So all the drawers at the bottom are always on the same floor.`,
        shape(tree('(40= (20 10 30) (60_80 50 70 90))'), 'Every way down has the same length'),
      ),
      page(
        'Too full? Cut it in half',
        `Let’s say that two numbers fit into a drawer. Two are in there already, and then a third one arrives. You could look for an empty drawer somewhere else, but then the order would be gone.`,
        walk(
          'There’s room=20 goes into the drawer, in the right place.|One too many=Now there are three: 10, 20 and 30.|Split=The middle one goes upstairs, and the other two get a drawer each.|And up there?=If that drawer is too full now, it’s split in the same way. In the worst case, that goes on up to the top.',
          (i) =>
            shape(
              tree(
                ['(50 10_20* 70)', '(50 10_20_30! 70)', '(20_50* 10 30 70)', '(20_50_80! 10 30 70 90)'][
                  i
                ],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why it can’t become crooked',
        `Look at how the height changes. It only grows when the top drawer is split. And then it grows for *everybody* at once, by one floor.

No colors and no rotations, as in the trees that keep themselves in balance. The rule “split when it’s full” is enough. Each drawer except the top one stays at least about half full, so nothing’s wasted either.`,
        compare(
          ':scissors: Before=Two floors. The top drawer is too full.',
          ':plus: After=Three floors, and the bottom is still on one level.',
          shape(tree('(20_40_60! 10 30 50 70)')),
          shape(tree('(40+ (20 10 30) (60 50 70))')),
        ),
      ),
      page(
        'How often does that happen?',
        `Splitting sounds like a lot of work: two drawers to write, and a third one above. But most of the time, there’s room. And after a split, both halves have lots of it.`,
        dial(
          'Numbers in a drawer',
          '4|20|*300',
          (n) =>
            `With room for {} of them, a new number causes a split about once in **${say(n / 2)}** times. All the others just cost one trip down and one drawer to put back.`,
          (n) =>
            columns(
              `With a split:${Math.round(20000 / n)}|Without one:${10000 - Math.round(20000 / n)}`,
              '',
              'Out of 10,000 new numbers',
            ),
        ),
      ),
    ],
    [
      page(
        'And when things are taken out?',
        `If a drawer gets too empty, it borrows a number from its neighbor. And if the neighbor doesn’t have any to spare, the two become one drawer again. It’s the same movie, played backward.

Many databases don’t even bother. They leave a half-empty drawer as it is, because the next number will probably fill it up soon.`,
        story(
          'Too empty=30 was taken out, and now there’s a hole.|Borrow one=The neighbor has two. One of them moves over, and it goes through the top.',
          (i) => shape(tree(['(40 empty! 50_70)', '(50+ 40+ 70)'][i])),
        ),
      ),
    ],
  ),
  2976: lesson(
    [
      page(
        'Everything from last week',
        `“Show me all reports from March 3 to March 9.” That’s the kind of question an office hears all day, and a hash table is helpless against it. With a B-tree, you find March 3 in a few trips. And then?

The next number could be upstairs in another drawer. So you’d go up and down the whole time.`,
        shape(tree('(40* (20* 10 30*) (60* 50* 70))'), 'From 20 to 60: down, up, up, down, down, up'),
      ),
      page(
        'Everything lives at the bottom',
        `The solution’s almost too simple. All things go to the bottom, and the drawers above only hold *signs* that show the way. And each drawer at the bottom knows the next one.`,
        walk(
          'Down once=Where would 14 be? The sign says: between 11 and 21.|Then straight on=14, 17, and on to the next drawer: 21, 24, 28.|Until it’s too much=39 is more than 35, so that’s it. Nobody went upstairs again.',
          (i) =>
            shape(
              web(
                `11_21_32:1.5:0${i ? '=' : '*'} 2_5_8:0:1 11_14_17:1:1* 21_24_28:2:1${i ? '*' : ''} 32_35_39:3:1${i > 1 ? '*' : ''}`,
                `11_21_32-2_5_8 11_21_32-11_14_17${i ? '' : '*'} 11_21_32-21_24_28 11_21_32-32_35_39 2_5_8>11_14_17 11_14_17>21_24_28${i ? '*' : ''} 21_24_28>32_35_39${i > 1 ? '*' : ''}`,
                '',
                140,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'It’s called a B+ tree',
        `The plus stands for two changes: everything’s at the bottom, and the bottom is a linked list. You’ve met both of these long ago. Here, they’re in the same building.

There’s another advantage. Signs are small, so more of them fit into a drawer, and the tree gets even flatter. Nearly all databases use this kind.`,
        compare(
          ':swap: B-tree=Things are on all floors.',
          ':list: B+ tree=Signs above, things below, and a way from one to the next.',
          shape(tree('(40= (20= 10= 30=) (60= 50= 70=))')),
          shape(chain('10_20= > 30_40= > 50_60= > 70=', '', '', { name: 'the bottom' })),
        ),
      ),
      page(
        'One index, and its order',
        `In a database, such a tree is called an index. And what it’s good for depends on what it’s sorted by. Say it’s sorted by day first, and then by kind.`,
        choose(
          'all from March 3|all umbrellas from March 3|all umbrellas',
          [
            'For “{}”, it’s perfect. They’re right next to each other.',
            'For “{}”, it’s even better. Day and kind are both known, so it’s a single short walk.',
            'For “{}”, it doesn’t help much. They’re spread over all days, like first names in a phone book.',
          ],
          (i) =>
            shape(
              row(
                [
                  'Mar_2/hat Mar_3/hat* Mar_3/key* Mar_3/umbrella* Mar_4/hat Mar_4/umbrella',
                  'Mar_2/hat Mar_3/hat Mar_3/key Mar_3/umbrella* Mar_4/hat Mar_4/umbrella',
                  'Mar_2/hat Mar_3/hat Mar_3/key Mar_3/umbrella* Mar_4/hat Mar_4/umbrella*',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Ask the database how it does it',
        `You don’t have to guess whether a tree is being used. Put \`EXPLAIN QUERY PLAN\` in front of a question, and SQLite tells you. There are two words to look out for.

*Search* means: down the tree, and then a short walk. *Scan* means: I’ll go through everything, from the first one to the last.`,
        code(
          'EXPLAIN QUERY PLAN\nSELECT * FROM reports\nWHERE day BETWEEN 3 AND 9;\n\n-- without an index on day:\nSCAN reports\n-- with one:\nSEARCH reports USING INDEX …',
          [5, 7],
        ),
      ),
    ],
  ),
  2977: lesson(
    [
      page(
        'A thousand new notes an hour',
        `On New Year’s Eve, notes come in faster than anybody can file them. With a B-tree, each one means a trip: find the right drawer, bring it up, write one line, take it back. And the next note belongs to a completely different drawer.

Bram has a better idea. Collect them on the counter first! When there are enough, sort them, and carry the whole pile down at once.`,
        compare(
          ':swap: One by one=Each note goes to its own drawer. Lots of trips.',
          ':box: A pile at a time=One trip, and everything’s in order already.',
          shape(slots('drawer 12=note+|drawer 47=note+|drawer 80=note+', true)),
          shape(row('12 35 47 51 80 96', '', { from: false, name: 'one sorted pile' })),
        ),
      ),
      page(
        'How many piles are down there?',
        `Writing is as cheap as it gets now. But somebody has to pay. To find a note, you have to look through *every* pile, from the newest to the oldest.`,
        walk(
          'Two in the morning=Three small piles. That’s okay.|Six in the morning=Nine of them. Each question has to go through all nine.|At night, somebody tidies up=Two sorted piles are easy to put together, like a zipper. Nine become one.',
          (i) =>
            shape(
              bars(
                ['1:4+ 2:4 3:4', '1:4+ 2:4! 3:4! 4:4! 5:4! 6:4! 7:4! 8:4! 9:4!', 'all_of_them:36='][i],
                undefined,
                38,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'When should you tidy up?',
        `If you merge after each new pile, you write everything again and again. If you never do, you’ll drown in piles. But there’s a rule that’s good at both, and you may know it from a game: only merge two piles if they’re the *same size*.

Then each note is moved only when its pile doubles. That happens a few times in its life, even with millions of notes.`,
        table(
          'Merge|Piles after 60 notes|Each note is written\nnever|15|once!!\neach time|1!!|9 times\ntwo of a size|4|3 times',
        ),
      ),
      page(
        'What if a note is thrown away?',
        `The piles in the cellar are never changed. That’s what makes writing so cheap. But then how do you delete something that’s in one of them?`,
        flip(
          'Just leave it out=The new pile doesn’t mention the hat. But an older one does! So the hat comes back from the dead.',
          'Write down that it’s gone=The new pile has a note: “the hat is gone”. Whoever looks from new to old sees it first.',
          shape([
            row('key/A lamp/C', '', { from: false, name: 'the new pile' }),
            row('hat/B! ring/D', '', { from: false, name: 'an older one' }),
          ]),
          shape([
            row('hat/gone+ key/A lamp/C', '', { from: false, name: 'the new pile' }),
            row('hat/B~ ring/D', '', { from: false, name: 'an older one' }),
          ]),
        ),
      ),
    ],
    [
      page(
        'Two ways to keep a cellar',
        `This is called a [[log-structured merge tree|lsm tree]], and it’s from 1996. Databases that take in a lot, such as messages or measurements, like it very much. And guess what’s in front of each pile, so that you don’t have to open it for nothing? Three lamps for each name.

With a filter for each pile, you’ve now seen all the parts you need for a whole database.`,
        table(
          '|B-tree|Piles\nFind one|a few trips!!|a few piles\nWrite one|a trip for each|nearly free!!\nA whole week|one walk!!|one walk in each pile\nAt night|nothing to do!!|somebody merges',
        ),
      ),
    ],
  ),
  2978: lesson(
    [
      page(
        'What did it look like on Monday?',
        `On Friday, somebody asks: “Was the hat on shelf 3 when I called on Monday?” But since then, it’s been moved twice. The list only knows *now*.

You could make a copy of everything each evening. With a million things, that’s a million copies a day, even if just ten of them have changed.`,
        lengths(
          'Full copies, for a year:365000000|Only what has changed:73000',
          'boxes',
          'A million things, and ten changes a day',
        ),
      ),
      page(
        'Copy just the way down',
        `Think of a tree, and say you want to change the pen. You don’t touch the old box. You make a *new* one. But the box above it has to point at the new one, so that’s a new one, too. And so on, up to the top.`,
        walk(
          'Version 1=Seven boxes.|A new pen=A copy of the pen, with the change. The old one stays as it is.|Up to the top=The ring and the mug are copied as well. That’s the new top.|Everything else is shared=The key and everything below it belong to both versions.',
          (i) =>
            shape(
              tree(
                [
                  '(mug (key hat lamp) (ring pen shoe))',
                  '(mug (key hat lamp) (ring pen shoe)) pen+',
                  '(mug (key hat lamp) (ring pen shoe)) (mug+ (ring+ pen+))',
                  '(mug+ (key- hat- lamp-) (ring+ pen+ shoe-))',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Two tops, one tree',
        `Now there are two boxes at the top. Start at the old one, and you’ll see Monday. Start at the new one, and you’ll see Tuesday. Both are complete trees, and nobody can tell that they share nearly everything.

That’s called a [[persistent|persistent structure]] structure. It only works under one condition: *nothing* is ever changed once it’s there.`,
        shape(
          web(
            'Monday:0:0= Tuesday:3:0+ key:0:1 ring:1.5:1 ring_2:3:1+ hat:-0.5:2 lamp:0.5:2 pen:1.5:2 shoe:2.5:2 pen_2:3.5:2+',
            'Monday>key Monday>ring Tuesday>key Tuesday>ring_2 key>hat key>lamp ring>pen ring>shoe ring_2>pen_2 ring_2>shoe',
            '',
            230,
          ),
          'Three new boxes, and two complete trees',
        ),
      ),
      page(
        'What does a version cost?',
        `As many boxes as there are floors. That’s all. Everything to the left and to the right of the way down is shared, no matter how much it is.`,
        dial(
          'Things',
          '1000|*1000000|1000000000',
          (n) =>
            `With {} things, one change needs about **${Math.ceil(Math.log2(n))}** new boxes. A full copy would need all of them.`,
          (n) => columns(`New boxes:${Math.ceil(Math.log2(n))}|A full copy:${n}`, '', 'For one change'),
        ),
      ),
    ],
    [
      page(
        'You already use this',
        `Once old things can’t change, a lot of worries go away. Somebody can read Monday’s tree while you’re building Tuesday’s. Nobody gets in anybody’s way, and “undo” just means: go back to the old top.`,
        tiles(
          ':loop: Git=Each commit is a new top. Files that didn’t change are shared.|:camera: Snapshots=Some file systems can show you the whole disk as it was at noon.|:undo: Undo=A drawing program keeps the tops, and not a thousand full pictures.|:users: Readers and writers=Everybody reads an old version in peace, while somebody writes a new one.',
        ),
      ),
    ],
  ),
  2979: lesson(
    [
      page(
        'Which stop is the closest?',
        `“I’ve just lost my phone here. What’s the closest stop?” There are 5,000 stops in the area. You could measure the distance to each of them. But most are miles away, and you know that at a glance.

Sorting doesn’t help this time. A stop has *two* numbers, and if you sort by one of them, neighbors on the map end up far apart.`,
        shape(
          plane(
            '12:20 22:31 30:72 35:66 41:70 44:58 38:60 52:63 60:20 71:35 80:75 88:12 91:55 15:85 66:88 50:40*',
            '',
            200,
          ),
          'Yellow is where the phone was lost',
        ),
      ),
      page(
        'Cut it in four',
        `So let’s cut the map itself. Divide the city into four squares. If there are too many stops in one of them, cut that one in four again. And so on, until every square is nearly empty.`,
        walk(
          'One square=Eleven stops. That’s too many.|Four squares=Three of them are fine now. The one at the bottom left still has six.|And again=Only that one is cut. Where nothing’s going on, the squares stay large.',
          (i) =>
            shape(
              plane(
                '12:20 30:72 35:66 41:70 20:58 38:60 20:90 71:35 80:75 88:12 66:88',
                [
                  '0:0:100',
                  '0:0:50 50:0:50 0:50:50* 50:50:50',
                  '0:0:50 50:0:50 0:50:25* 25:50:25* 0:75:25* 25:75:25* 50:50:50',
                ][i],
                200,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'It’s a tree again',
        `Each square that was cut has four kids, and each of those can have four more. So it’s a tree with four ways down. That’s why it’s called a [[quadtree]].

Downtown, it’s deep, and out in the country, it’s flat. The structure adapts to the city all by itself. Nobody had to tell it where downtown is.`,
        shape(
          tree('(city 1_stop 2_stops (cut* 1 4 1 0) 2_stops)'),
          'Only one of the four squares was cut again',
        ),
      ),
      page(
        'Who’s close to me?',
        `Draw a circle around yourself. Only squares that touch the circle can have something in them. All the others are out, and you didn’t have to look at a single one of their stops.`,
        flip(
          'Look at all of them=Eleven distances to calculate.',
          'Look at yellow squares=Two squares touch the circle, with five stops in them.',
          shape(
            plane(
              '12:20* 30:72* 35:66* 41:70* 20:58* 38:60* 20:90* 71:35* 80:75* 88:12* 66:88* 24:65!',
              '',
              190,
            ),
          ),
          shape(
            plane(
              '12:20 30:72* 35:66* 41:70* 20:58* 38:60* 20:90 71:35 80:75 88:12 66:88 24:65!',
              '0:0:50 50:0:50 0:50:25* 25:50:25* 0:75:25 25:75:25 50:50:50',
              190,
            ),
          ),
        ),
      ),
    ],
    [
      page(
        'Squares with names',
        `Number the four corners from 0 to 3, and write down which one you go to on each floor. That gives each place a short name, such as 2031. Two places with the same beginning are in the same square!

And suddenly you can *sort* again. Neighbors on the map mostly end up next to each other in the list, and an ordinary B-tree can find them. Many maps and delivery apps use names like that.`,
        shape(
          row('0213/Museum* 0213/Market* 0231/Theater 1302/Airport 3100/Harbor', '', { from: false }),
          'The same name, so they’re in the same small square',
        ),
      ),
    ],
  ),
  2980: lesson(
    [
      page(
        'Two hands in one drawer',
        `Odile and Bram both put something on top of the same chain. Both look: what’s first right now? The ring. Both hang their own thing in front of the ring. Then both say: mine is the first one now.

Only one of them can be right. The other thing is still there, but nobody points at it. It’s lost in the lost and found.`,
        shape(
          chain('key > ring lamp hat!', 'key:first', 'hat>ring ring>lamp'),
          'Bram was a moment later, and the hat is gone',
        ),
      ),
      page(
        'One key for the whole shelf',
        `The simplest cure is a key. Whoever has it may work, and everybody else waits. That’s always right. But it’s also slow, because people wait even if they want completely different drawers.`,
        flip(
          'One key=A is at drawer 1. B, C and D have to wait, even though their drawers are free.',
          'A key for each drawer=Everybody works. Only D waits, because A is at the same drawer.',
          shape(slots('1=A= D!|2=B!|3=|4=C!')),
          shape(slots('1=A= D!|2=B=|3=|4=C=')),
        ),
      ),
    ],
    [
      page(
        'Which structures are easy to share?',
        `A hash table is easy. Each drawer can have its own key, because two drawers have nothing to do with each other. Java’s \`ConcurrentHashMap\` works that way.

A search tree is harder. When it turns around to stay in balance, the change can go all the way up to the top. That’s one reason why people like skip lists here: every change stays where it is.`,
        table(
          '|How far does a change reach?|Sharing\nHash table|one drawer|easy!!\nSkip list|a few neighbors|okay\nBalanced tree|maybe up to the top|hard\nHeap|always the top|hard',
        ),
      ),
      page(
        'Or nobody waits at all',
        `There’s a third way, and you’ve just learned it: never change anything. Build a new version next to the old one. Then *one* arrow is turned around at the very end, and that’s a single step.`,
        walk(
          'Everybody reads=The office points at version 1.|Somebody writes=Version 2 is built on the side. Nobody notices.|One step=The arrow is moved. Whoever comes now sees version 2, and the others finish reading version 1 in peace.',
          (i) =>
            shape(
              web(
                `office:0:0.5* version_1:2:0${i < 2 ? '=' : '-'}${i ? ` version_2:2:1${i > 1 ? '=' : '+'}` : ''}`,
                i < 2 ? 'office>version_1' : 'office>version_2*',
                '',
                120,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Ask who else is writing',
        `If only one person ever uses a structure, you don’t need any of this, and a key would just cost time. If many people read and hardly anybody writes, versions are great. And if everybody writes, give out many small keys.

How keys go wrong, and how to do without them, is a large topic of its own. There’s a whole course about it in the library.`,
        tiles(
          ':user: Just one=No key at all.|:eye: Many read, few write=A new version, and then turn one arrow.|:users: Many write=One small key for each drawer.|:lock: Not sure=One key for everything. It’s slow, but right. Then measure.',
        ),
      ),
    ],
  ),
  2981: lesson(
    [
      page(
        'There’s no best one',
        `After fourteen units, you might hope for a winner. There isn’t one. Each structure makes one kind of question cheap, and pays for it with another.

So don’t ask “which is the best?” Ask what people are going to *do* with it, and how often. Most of the time, the answer follows all by itself.`,
        table(
          'Question|Good at it\nWhere’s number 4711?|hash table\nEverything from this week|search tree, B+ tree\nWhat’s the most urgent?|heap\nWho came first?|queue\nWhat was I just doing?|stack\nWords with “um …”|letter tree\nDo these two belong together?|union-find\nWas it ever here?|lamps',
        ),
      ),
      page(
        'Start with a plain row',
        `If you don’t know anything yet, take an array. With a few dozen things, it beats nearly everything else, because it lies next to each other in memory and there’s nothing to manage.`,
        dial(
          'Things',
          '20|1000|*1000000',
          (n) =>
            n === 20
              ? 'With {} things, going through all of them takes a few billionths of a second. Don’t even think about it.'
              : n === 1000
                ? 'With {} things, it’s about a millionth of a second. Only worry if you do it all the time.'
                : 'With {} things, it’s close to a thousandth of a second. For a thousand questions, that’s a second, and now it’s time for something better.',
          (n) =>
            columns(`Going through all:${n}|With a hash table:2`, '', 'Looks for one question, at most'),
        ),
      ),
    ],
    [
      page(
        'Four questions before you choose',
        `You can use these for your own programs, and in an interview as well. Say them out loud, and people will see how you think.

The last one’s the one that’s forgotten most often. A structure that’s quick and that nobody understands will be slow for everybody who has to fix it.`,
        labels(
          'grid',
          'What do people ask?=By name, in order, the smallest, the nearest?|How often, and how much?=A hundred things, or a hundred million? More reading, or more writing?|Where does it live?=In memory, or on a disk, where every trip counts?|What’s already there?=Your language has lists, dictionaries and heaps, and they’ve been tested for years.',
        ),
      ),
      page(
        'Two are often better than one',
        `What if you need both: find by number, *and* everything in order? Then keep two structures for the same things. You’ve done that several times in this course.`,
        choose(
          'a hash table and a linked list|a hash table and a heap|a hash table and a B+ tree',
          [
            'With {}, you get a memory that throws out whatever hasn’t been used for the longest time.',
            'With {}, you find the most urgent thing at once, and you can also change your mind about any of them.',
            'With {}, you have what’s inside many databases: one quick look by number, and walks in order.',
          ],
          (i) =>
            shape(
              [
                [
                  slots('4711=hat|4712=key', false, 'by number'),
                  chain('hat <> key <> ring', '', '', { name: 'by last use' }),
                ],
                [
                  slots('4711=hat|4712=key', false, 'by number'),
                  tree('(key= hat ring)', '', { name: 'by urgency' }),
                ],
                [
                  slots('4711=hat|4712=key', false, 'by number'),
                  chain('3_5_8 > 11_14 > 20_26', '', '', { name: 'by day' }),
                ],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The price of the second one',
        `Two structures for the same things need more memory, and each change has to be made twice. Forget it once, and they tell different stories. That’s one of the most common bugs there is.

So hide them both behind a few functions: \`put\`, \`take\`, \`find\`. Then only *one* place in your program knows that there are two.`,
        code(
          'def put(number, thing, day):\n    by_number[number] = thing\n    insort(by_day, (day, number))\n\n# Nobody else may touch\n# by_number or by_day.',
          [1, 2],
          'Two changes, but in one place',
        ),
      ),
    ],
  ),
  2982: lesson(
    [
      page(
        'Monday morning, nine o’clock',
        `Odile unlocks the door, and five lines are already forming. One wants to know where suitcase 4711 is. One has been waiting longest and wants to be next. In the storeroom, something’s starting to smell and has to go first. An insurance company needs everything from last week. And on the phone, somebody spells a name: “U, M …”

Five questions, and you know a structure for each of them.`,
        tiles(
          ':ticket: Number 4711=Straight to one drawer.|:users: Who’s next?=Whoever came first.|:bell: What has to go first?=The most urgent one, and not the oldest.|:calendar: From last week=Everything in order, from here to there.|:phone: “U, M …”=Names with the same beginning.',
        ),
      ),
      page(
        'One suitcase, four places',
        `A new suitcase comes in, with the name Umlauf on it. Each structure needs to hear about it, and each in its own way. None of these steps takes long, not even with a million suitcases.`,
        walk(
          'By number=One drawer in the hash table.|By day=A place at the end of the last drawer in the B+ tree.|By name=Three letters that are new, and the rest was there already.|And the filter=Three lamps are turned on, so that next time, nobody goes downstairs for nothing.',
          (i) =>
            shape(
              [
                slots('4711=suitcase+|4712='),
                chain('Mar_7 > Mar_8 > Mar_9+', '', '', { name: 'the bottom of the tree' }),
                tree('(U (m b (l+ (a+ u+))))'),
                row('0 1 0 0 1 1 0 1', '', { from: false, name: 'lamps' }),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What you can do now',
        `At the start of this course, there was a hat on a shelf, and the question was where to put the next one. Since then, you’ve built everything on this page yourself, or taken it apart.

What stays isn’t the code. It’s a feeling for the price of things: what does it cost to find, to add, to keep in order? With that, you can also judge structures that nobody has invented yet.`,
        table(
          'Unit|What it taught\n1–2|next to each other is fast\n3–4|arrows are flexible\n5–6|calculate the place\n7–8|order, without getting crooked\n9–10|only the first one, only the letters\n11–13|ranges, maps, groups\n14|nearly right is often enough\n15|when every trip counts',
        ),
      ),
      page(
        'One last look at the prices',
        `Here’s the whole course in one sentence that you can change. If you only remember one thing, remember that the sentence starts with *if*.`,
        choose(
          'find by name|keep in order|get the smallest|save memory',
          [
            'If you mostly want to {}, calculate the place. A hash table needs one or two looks, no matter how much there is.',
            'If you mostly want to {}, use a tree. Twenty looks for a million things, and three trips for a hundred million.',
            'If you mostly want to {}, only sort as much as you have to. A heap does just that.',
            'If you mostly want to {}, ask whether “probably” is good enough. Ten lamps for each thing, and the names can stay in the cellar.',
          ],
          (i) =>
            shape(
              [
                slots('4711=hat*|4712=|4713=key'),
                tree('(40 (20 10 30) (60* 50 70*))'),
                tree('(3* (9 20 11) (7 8))'),
                row('0 1* 0 0 1* 1 0 1*', '', { from: false }),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The card on the wall',
        `Bram has hung it up behind the counter, next to the clock. Odile claims that nobody needs it. But yesterday, somebody saw Odile taking a photo of it.`,
        cheat(
          'Before you build anything',
          'Ask: what are people going to do with it?|Count: how many, and how often?|A row: for everything small|A hash table: by name, at once|A tree: in order, and from here to there|A heap: the first one, again and again|A letter tree: as soon as somebody types|Lamps: to save a trip|Wide and flat: if it’s on a disk|Two at once: but change them in one place',
        ),
      ),
    ],
  ),
}
