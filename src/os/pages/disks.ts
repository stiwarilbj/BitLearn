import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  choose,
  compare,
  dial,
  formula,
  lengths,
  lesson,
  links,
  page,
  ruler,
  runs,
  sim,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const disks = [
  lesson(
    [
      page(
        'A record player',
        `A magnetic disk looks like a record player. A platter turns, and an arm hovers above it. To read something, the arm has to move to the right track. Then you wait until the right spot comes by.

The first is called [[seek]], the second [[rotational delay]]. Only then does the reading start.`,
        steps('Move the arm: 4 ms|Wait for the platter: 4 ms|Read: 0.03 ms'),
      ),
      page(
        'How long is half a turn?',
        `A common disk makes 7,200 turns per minute. On average, the right spot is half a turn away.

This can’t be made much better. Faster platters get hot and loud, and at some point they’d fly apart.`,
        dial(
          'Turns per minute',
          '5400|*7200|15000',
          (n) =>
            'At {} turns per minute, one turn takes ' +
            fmt(60000 / n) +
            ' ms. On average, you wait **' +
            fmt(30000 / n) +
            ' ms**.',
        ),
      ),
    ],
    [
      page(
        'Small pieces or one large one?',
        `You want to read 100 MB. Either in one go, or as 25,000 pieces of 4 KB, scattered over the disk.

It’s the same disk, the same amount of data, and a factor of three hundred. Nearly all rules about disks come down to this one number.`,
        lengths(
          'In one go:0.6|In pieces:200',
          'seconds',
          'In the second case, the arm travels for more than three minutes, and it reads for half a second.',
        ),
      ),
      page(
        'What follows from that',
        `If each trip costs 8 ms, take as much along as you can. Databases store things together that are read together. File systems try to put a file in one piece.

An SSD has no arm. There, the gap between scattered and in order is much smaller. But it hasn’t vanished, and you’ll soon see why.`,
        versus('Good for a disk: Long stretches; Few trips', 'Bad for a disk: Tiny pieces; Everywhere'),
      ),
    ],
    [],
    ['', 'Rotation and transfer are fixed. How much of the ten milliseconds is left for the arm?'],
    [
      'The reading itself is quick. It’s getting there that takes so long.',
      'For small requests, the movement decides, so that’s where you can save.',
    ],
    'The arm has to get to the right track.|The right spot has to come around.|Now it finally reads.|That’s for people, not for disks.',
  ),
  lesson(
    [
      page(
        'The taxi driver',
        `A taxi driver has four calls. Always driving to the nearest one saves gas and time. It sounds sensible.

A disk’s arm can do the same. Requests don’t have to be served in the order in which they came. Whoever always takes the closest follows [[shortest seek first]].`,
        ruler('10:Ann|35:Ben|50:Taxi|58:Cal|90:Dee', 'km'),
      ),
      page(
        'Count the tracks',
        `The arm is at 50. The requests came in this order: 90, 35, 58, 10.

Thirty tracks less, for exactly the same work. All it took was a different order.`,
        compare(
          'As they came=50 → 90 → 35 → 58 → 10. That’s 40 + 55 + 23 + 48 = **166** tracks.',
          'Always the closest=50 → 58 → 35 → 10 → 90. That’s 8 + 23 + 25 + 80 = **136** tracks.',
        ),
      ),
    ],
    [
      page(
        'Not quite the best',
        `Always going to the closest request takes the arm from 50 to 58, back to 35 and 10, and then all the way up to 90. That's 136 tracks. Is there a shorter route?

*The best next step* and *the best route* are not the same. You may know this from the course on algorithms, as the trouble with *greedy* methods.`,
        sim(
          'disk',
          { head: 50, asks: [90, 35, 58, 10], rule: 'near' },
          'Find an order with 120 tracks or fewer for the same four requests.',
          'travel<=120 asks=4',
        ),
      ),
      page(
        'The one at the edge',
        `Someone lives at the edge of town. In the center, new calls come in all the time, and each is closer than the edge.

You know this already: it’s [[starvation]]. The rule is good on average and cruel to individuals. With a taxi, somebody would complain. A disk needs a rule that makes sure nobody’s forgotten.`,
        runs('Center:1 2 3 4 5 6 7 8|Edge:- - - - - - - -'),
      ),
    ],
    [],
    [
      '',
      'Work out the distance from track 40 to each of the requests. The one that’s closest wins the next turn.',
    ],
    [
      'The distance is measured anew after each step, so the plan can take surprising turns.',
      'The closest one is the best next step. Whether it’s the best route is a different question.',
    ],
    'Only 6 away from 50.|27 away. The others are farther.|Just 9 more from there.|68 away, and it’s the only one left.',
  ),
  lesson(
    [
      page(
        'The elevator',
        `An elevator doesn’t always go to the nearest floor. It goes up, stops wherever somebody’s waiting, and turns around at the top. Then it comes down.

It’s not perfect, but fair. Everybody knows it’ll come by at some point. For disks, this method is called [[LOOK]]. The idea is even known as the *elevator algorithm*.`,
        steps('Up: 3, 5, 9|Turn around|Down: 7, 2'),
      ),
      page(
        'Ride along',
        `The arm visits the requests in the order in which they came. It rushes back and forth across the whole disk and moves 640 tracks for eight requests. No elevator would work like that.

An elevator keeps going in one direction as long as somebody wants to get on or off, and only then turns around. Some requests have to wait, although they're close. But nobody is forgotten.`,
        sim(
          'disk',
          { head: 53, asks: [98, 183, 37, 122, 14, 124, 65, 67], rule: 'fcfs' },
          'Turn the arm into an elevator and get by with fewer than 300 tracks.',
          'travel<300 asks=8',
        ),
      ),
    ],
    [
      page(
        'How long do you wait at most?',
        `With *always the closest*, you could wait forever. And with the elevator?

There’s an even fairer version. It only serves people on the way up, then rushes down empty and starts again. Then nobody in the middle has an advantage.`,
        python(
          `one_way = False  # try True
tracks = 100

# How long until the arm comes past the same spot again?
for name, spot in (("first", 0), ("last", 99)):
    round_trip = 2 * tracks
    # At the edge, it's either right back or a full round.
    print(name, tracks if one_way else round_trip, end=", ")
print("tracks at most")`,
          'Only pick up on the way up: set `one_way` to `True`.',
          'one_way = False ~> one_way = True',
          'first 100, last 100',
        ),
      ),
      page(
        'Who still needs this?',
        `In a data center, there are still millions of magnetic disks. They’re cheap, and for videos and backups they’re good enough. There, the elevator is at work every day, often inside the disk itself.

For an SSD, it’s useless, since there’s no arm that has to travel. The kernel notices what kind of disk you have and picks a suitable rule.`,
        versus(
          'Magnetic disk: Sort the requests; Save trips',
          'SSD: Pass them on; As many as possible at once',
        ),
      ),
    ],
    [],
    [
      'The arm is on its way up. Who lies in this direction, and who’s first on the way?',
      'First everything above, in rising order. Then turn around and take the rest on the way back.',
    ],
    [
      'The direction counts, not the distance. What’s behind you has to wait until you come back.',
      'A single trip there and back serves everyone, and nobody’s forgotten.',
    ],
  ),
  lesson(
    [
      page(
        'Writing with ink',
        `On a blackboard, you wipe away a word and write another one. In a notebook with ink, you can’t. You cross it out and write the new one at the end.

Flash memory in an SSD is written in ink. A page can be written *once*. To write it again, you have to erase it first, and that’s only possible for a whole [[erase block]] with hundreds of pages.`,
        strip('old A|B|new A|C|-', [0], 'crossed out||at the end||'),
      ),
      page(
        'So where’s my data?',
        `If each change goes to a new place, somebody has to keep track of where everything is. In every SSD, there’s a small computer with a table: the [[translation layer]].

Your file system has no idea. It says *block 5* and always gets the latest version.`,
        walk(
          'Before=Block 5 is on flash page 20.|Write=The new version goes to page 61, which is empty.|Table=The entry for block 5 is changed from 20 to 61.|Garbage=Page 20 now contains something that nobody needs anymore.',
          (i) => links('Block 5', 'Page 20|Page 61', ['0>0', '0>0', '0>1', '0>1'][i]),
        ),
      ),
    ],
    [
      page(
        'Haven’t you seen that before?',
        `A table that translates a logical number into a real place, and nobody outside notices when something moves.

A good idea never stays in one place. When you see a problem of this kind, ask: would a table in between help?`,
        python(
          `table = {0: 2, 1: 4}  # try 6 for page 1

for page in table:
    # One name outside, any place inside
    print("page", page, "->", table[page])`,
          'Move page 1 to `6`.',
          '1: 4} ~> 1: 6}',
          'page 1 -> 6',
        ),
      ),
      page(
        'Cells wear out',
        `There’s one more reason to keep moving. Each cell survives only a limited number of erasures, a few thousand perhaps.

If the same place were used again and again, it would be dead within days, and the rest as good as new. So the controller spreads the writes evenly. It’s called *wear leveling*, and it’s a bit like rotating the tires on a car.`,
        compare(
          'Always the same place=One block is erased a thousand times. Soon, it’s broken.',
          'Evenly spread=Every block is erased a few times. All of them last for years.',
          bars('1|2|3|4|5', [1000, 0, 0, 0, 0], 'Erasures per block'),
          bars('1|2|3|4|5', [200, 200, 200, 200, 200], 'Erasures per block'),
        ),
      ),
    ],
    [],
    [
      '',
      'Writing the new page alone isn’t enough. As long as the table shows the old place, everyone still reads the old version.',
    ],
    [
      'Each update leaves an old version behind that still takes up space.',
      'It’s the table that decides which version counts. When it changes, the new one becomes visible.',
    ],
    'Replaced long ago.|Never changed, so it’s valid.|Replaced by version 3.|This one is still valid.|That’s the current one.|There’s nothing here yet.',
  ),
  lesson(
    [
      page(
        'Emptying the fridge',
        `You want to defrost the freezer. Everything that’s still good has to come out first. The more good things are in there, the more work it is.

If there’s only an old bag of peas left, you’re done in a minute. An SSD does this all the time: it’s looking for blocks to empty. It’s called [[garbage collection]].`,
        waffle('Still good:20|Can go:80'),
      ),
      page(
        'Clear out a block',
        `A block has eight pages, and two of them are still needed. Follow the controller as it cleans up.

Six free pages gained, two copied. That’s a good deal.`,
        walk(
          'Choose=The controller looks for a block with lots of garbage.|Copy=It copies the two good pages into an empty block.|Update=The table now shows the new places.|Erase=The old block is erased in one go. Eight empty pages.',
          (i) =>
            strip(
              ['x|x|good|x|x|x|good|x', 'x|x|good|x|x|x|good|x', 'x|x|x|x|x|x|x|x', '-|-|-|-|-|-|-|-'][
                i
              ],
              [[], [2, 6], [], []][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Good or bad candidates',
        `Which block should be next? You gain what isn’t alive, and you pay for what is.

If a disk is nearly full, there are only bad candidates left. That’s why it gets slower, and why you shouldn’t fill it up completely.`,
        dial(
          'Live pages',
          [0, 8, 2],
          (n) =>
            'With {} of 8 pages still alive, you copy ' +
            n +
            ' and gain **' +
            (8 - n) +
            ' free page' +
            (8 - n === 1 ? '' : 's') +
            '**.' +
            (n === 8 ? ' All that work for nothing.' : ''),
        ),
      ),
      page(
        'Tell it what’s garbage',
        `You delete a file of 10 GB. The file system crosses out its entry. But the SSD knows nothing about it. For the disk, that’s still valuable data, and it’ll be copied faithfully again and again.

It’s a small message, and it keeps your disk fast.`,
        python(
          `tell = False  # try True
pages = ["mine", "mine", "deleted", "deleted", "deleted"]

# The drive doesn't know what a file is. It only sees pages.
copies = [p for p in pages if p == "mine" or not tell]
print("the drive copies", len(copies), "pages")`,
          'Tell the drive: set `tell` to `True`.',
          'tell = False ~> tell = True',
          'copies 2',
        ),
      ),
    ],
    [],
    [
      'Before a block is erased, everything that’s still needed has to be saved elsewhere. The garbage can go.',
      'Every page that’s still alive has to be copied. So which block has the fewest of them?',
    ],
    [
      'Only the live pages have to be copied. The rest disappears with the block.',
      'The best block is the one with the most garbage, since it needs the least work.',
    ],
  ),
  lesson(
    [
      page(
        'Moving house to buy a chair',
        `You buy a chair. There’s no room for it, so first you have to move the shelf, then the table, then the lamp. In the end, you’ve carried four pieces of furniture for a single chair.

With an SSD, it’s similar. You write one page, and it has to rearrange others first. The factor is called [[write amplification]].`,
        formula('really written:4|÷|asked for:1|=|factor:4'),
      ),
      page(
        'Where does it come from?',
        `Mostly from [[garbage collection]]. The fuller the disk, the more live pages are in each block.

The curve doesn’t rise evenly. It explodes at the end.`,
        dial(
          'Share alive',
          '0|25|50|*75|90',
          (n) =>
            'If {}% of each block is still alive, the disk writes **' +
            fmt(100 / (100 - n)) +
            ' pages** for each one that you send.',
        ),
      ),
    ],
    [
      page(
        'Small writes, large damage',
        `There’s another cause. A database changes 100 bytes. The file system writes a block of 4 KB. The disk may have to handle even more.

You asked for 100 bytes and got 16,384. Whoever collects their changes and writes them together does the disk a favor.`,
        story(
          'You=Change 100 bytes.|File system=It can only write whole blocks: 4,096 bytes.|Journal=For safety, it’s written twice: 8,192 bytes.|SSD=It has to make room and copies some old pages: about 16,384 bytes.',
        ),
      ),
      page(
        'The secret reserve',
        `An SSD with *1,000 GB* often has 1,024 GB or more inside. The rest is hidden, and you can’t use it.

That isn’t fraud. It’s the empty space that every moving puzzle needs. With more reserve, there’s always a block with a lot of garbage. Disks for servers have even more of it, and that’s one reason why they cost more.`,
        waffle('For you:93|Reserve:7'),
      ),
    ],
    [],
    [
      'Divide what’s really written inside the drive by what was ordered from outside. The result is never less than one.',
      'One and a half times eight pages gives you the most that may be written. How many of those are extra?',
    ],
    [
      'The disk works more than you asked it to, and this factor says how much more.',
      'The limit applies to the total. Your own pages are already part of it.',
    ],
  ),
  lesson(
    [
      page(
        'Two disks, two ideas',
        `You have two disks. You can write everything on both of them. If one breaks, you go on as if nothing had happened. That’s a [[mirror]].

Or you put half on each. Then you have twice as much room and read twice as fast. That’s [[striping]].`,
        compare(
          'Mirror=Each page exists twice.',
          'Stripe=Each page exists once, and neighbors are on different disks.',
          table('Disk 1,Disk 2/A,A/B,B/C,C'),
          table('Disk 1,Disk 2/A,B/C,D/E,F'),
        ),
      ),
      page(
        'How risky is it?',
        `Assume that a disk fails within a year with a probability of 3%.

With stripes, you need *all* the disks to survive. Each additional one increases the risk.`,
        dial(
          'Disks',
          [1, 8, 2],
          (n) =>
            'A stripe over {} disk' +
            (n > 1 ? 's' : '') +
            ' loses its data with a probability of **' +
            fmt(100 * (1 - 0.97 ** n)) +
            '%** per year.',
        ),
      ),
    ],
    [
      page(
        'Both together',
        `With four disks, you can combine the two ideas: two mirrors, with stripes across them. It’s fast, and one disk may fail.

Of the four disks, you only get two in terms of space. Safety isn’t free.`,
        python(
          `broken = [0, 2]  # try [0, 1]
pairs = [(0, 1), (2, 3)]

# It's only bad if a whole pair is gone.
gone = [p for p in pairs if p[0] in broken and p[1] in broken]
print("lost" if gone else "everything's still there")`,
          'Let the partner break: `broken = [0, 1]`.',
          'broken = [0, 2] ~> broken = [0, 1]',
          'lost',
        ),
      ),
      page(
        'A mirror isn’t a backup',
        `You accidentally delete a file. The mirror does what it’s supposed to: it deletes the file on the other disk as well. Immediately and perfectly.

A mirror protects you when a *disk* breaks. It doesn’t protect you from yourself, from viruses or from a fire. For that, you need a copy that’s somewhere else and from another day.`,
        versus('Mirror helps: A broken disk', 'Mirror doesn’t help: Deleted by mistake; Virus; Fire'),
      ),
    ],
    [],
    [
      'With two disks, you can keep everything twice, or have twice the room. Think about what’s lost if one disk dies.',
      'There are two pairs: 0 and 1, 2 and 3. For each case, check whether one of each pair is still alive.',
    ],
    [
      'Whoever writes everything twice can lose one. Whoever splits it up can’t lose any.',
      'It isn’t about how many disks fail, but whether both copies of the same data are gone.',
    ],
    'The other one has everything.|Half the room is for the copy.|Nothing is stored twice.|Each disk holds half of every file.',
  ),
  lesson(
    [
      page(
        'The trick with the sum',
        `Three friends put money in a pot: 5, 8 and an unknown amount. You know the total is 20. So the third one gave 7.

You didn’t need a copy of each amount. A single extra number is enough to replace *any one* of them. Storage systems do this with [[parity]].`,
        formula('Ann:5|+|Ben:8|+|Cal:?|=|total:20'),
      ),
      page(
        'With bits, it’s even simpler',
        `You don’t need a sum. It’s enough to know whether the number of ones is even.

In a computer, this operation is called XOR. It’s one of the fastest there is.`,
        choose('1, 1, 0|1, 0, 0|1, 1, 1', [
          'The data is {}. Two ones, that’s even already. The parity is **0**.',
          'The data is {}. A single one. The parity must be **1**, to make it even.',
          'The data is {}. Three ones. The parity must be **1**, to make it four.',
        ]),
      ),
    ],
    [
      page(
        'A disk dies',
        `You have four disks for data and one for parity. The third one breaks. You put in an empty one.

It takes hours, since *all* the disks have to be read completely. During that time, nothing else may go wrong.`,
        walk(
          'Read=For each position, the system reads the bits of the four others: 1, 0, 1 and parity 1.|Count=That’s three ones. An odd number.|Work it out=So the missing bit was a 1.|Next=On to the next position, a few trillion times.',
          (i) => strip('1|0|' + (i < 2 ? '?' : '1') + '|1|1', [2], 'disk 1|disk 2|disk 3|disk 4|parity'),
        ),
      ),
      page(
        'What does it cost to write?',
        `If you change one bit, the parity has to change with it. For that, you need to know the old value and the old parity.

This is why such arrays are good at reading and slow at small writes.`,
        python(
          `blocks = 1  # changed blocks in a row of 3, try 3

if blocks == 3:
    trips = 3 + 1  # all of them new, plus the parity
else:
    # Read the old block and old parity, then write both.
    trips = blocks * 2 + 2
print("trips:", trips, "for", blocks)`,
          'Write a full row: set `blocks` to `3`.',
          'blocks = 1 ~> blocks = 3',
          'trips: 4 for 3',
        ),
      ),
    ],
    [
      page(
        'How much safety for how much space?',
        `With five disks, a mirror would give you half of the space. Parity gives you four fifths.

In large data centers, people go further: ten disks for data and four for parity. Then any four may fail. The math is more demanding, but the idea is the same as with the pot of money.`,
        tiles(
          'Mirror=Half the space. Fast, simple, quickly repaired.|One parity disk=Little space lost. **One** disk may fail.|Two parity disks=A bit more lost. **Two** may fail, even during the repair.',
        ),
      ),
    ],
    [
      '',
      'Two of the bits are 1 and cancel each other out. The parity is 1. So what must the missing one be?',
    ],
    [
      'One lost value can be worked out from all the others, because the parity ties them together.',
      'There’s exactly one value that fits. With two unknowns, there’d be several.',
    ],
  ),
]
