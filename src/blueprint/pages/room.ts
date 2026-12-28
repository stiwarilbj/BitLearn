import {
  bands,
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
  racks,
  shifts,
  steps,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  2054: lesson(
    [
      page(
        'Four gigabytes, please',
        `One picture from Night Watch has four gigabytes. Your key-value store was built for things that fit on a postcard, and it would choke on that. So now you build a second store, for large things.

The first question is always the same: where do you put it? The disk with the most room? Then one disk gets a picture that everybody wants to see tonight, and the one next to it is bored.`,
        table(
          'One of these|has|and one night brings\nbrightness|200 bytes|2 GB\nsmall picture|200 KB|2 TB\nwhole picture|4 GB|20 TB!!',
        ),
      ),
      page(
        'Cut it up',
        `So don’t save the picture. Save its pieces. Cut it into [[chunks|chunk]] of 64 or 128 MB and put each one on a different disk. Nobody has to find a place for four gigabytes anymore, just for a small, handy piece.

And there’s a present that comes with it. If you want to read the picture, twenty disks work for you at the same time. One disk would need twenty seconds, and twenty of them need just over one.`,
        flip(
          'On one disk=One disk reads for 20 seconds. The others watch.',
          'Cut into chunks=All of them read at once, and it’s over in about a second.',
          racks('Rack 1=Disk 1:mira mira mira mira,Disk 2:-,Disk 3:-,Disk 4:-'),
          racks('Rack 1=Disk 1:mira-1,Disk 2:mira-2,Disk 3:mira-3,Disk 4:mira-4'),
        ),
      ),
    ],
    [
      page(
        'Why not very small?',
        `Smaller pieces, more disks at once, so even quicker? Only up to a point. For each piece, the disk has to find its beginning first, and somebody has to remember where it is. A year of pictures in pieces of 1 MB is six billion entries. In pieces of 128 MB, it’s under fifty million.

That’s why such stores have huge pieces. Google’s first one used 64 MB, and Hadoop’s uses 128.`,
        dial(
          'MB per chunk',
          '1|16|*128|1024',
          (n) =>
            `With {} MB per chunk, the list for a year needs **${n === 1 ? '600 GB' : n === 16 ? '38 GB' : n === 128 ? '5 GB' : 'half a GB'}** of memory${n === 1024 ? ', but only four disks can help with a picture' : ''}.`,
          (n) =>
            columns(
              `Memory for the list:${Math.max(1, Math.round(600 / n))}`,
              ' GB',
              '6 PB a year, 100 bytes for each chunk',
            ),
        ),
      ),
      page(
        'Did it arrive in one piece?',
        `Disks and cables lie sometimes. Out of billions of bytes, one flips, and nobody notices. So each chunk gets a [[checksum]] when it’s born, a short number computed from all its bytes. Whoever reads the chunk computes it again and compares.

If it doesn’t match, you don’t repair anything by hand. You throw the piece away and take another copy. That’s the nice thing about pieces: one bad one costs 128 MB, not a whole picture.`,
        walk(
          ':cut: Cut=The chunk leaves the camera with its number, 8f3a.|:network: Travel=On the way, one bit flips. Nobody sees it.|:search: Compute=The disk computes 1c07. That isn’t 8f3a.|:undo: Again=“Please send that one again.” 128 MB, a second, done.',
        ),
      ),
    ],
    [
      page(
        'Small print with a point',
        `If a picture has 4,096 MB, it fits exactly into 32 chunks. If it has 4,100, there’s a small one at the end, and it only takes up the space it needs.

And a picture isn’t a file in a folder anymore. It’s a list: chunk 1 is here, chunk 2 is there. Without this list, you’d have six petabytes of confetti. So who keeps the list? That’s the next lesson.`,
        code(
          `night/2026-12-28/andes/0042.fits
  chunk 1   128 MB   8f3a   disks 4, 17, 31
  chunk 2   128 MB   02be   disks 9, 22, 30
  ...
  chunk 32  128 MB   77d1   disks 2, 17, 26`,
          [1, 2, 4],
          'All that’s left of a picture is a list',
        ),
      ),
    ],
  ),
  2055: lesson(
    [
      page(
        'Split the asking from the fetching',
        `Imagine a huge library with one person at the desk. If this person also carried every book from the shelf to your table, there’d be a line around the building. So they only tell you: floor 3, shelf 17. You fetch it yourself.

A store for large files works in the same way. One server knows where everything is. All the others only hold chunks.`,
        topo(
          'laptop Kai:0:1|index Index:1:0*|chunks Store 1:2:0|chunks Store 2:2:1|chunks Store 3:2:2',
          'Kai>Index:where?*|Store 1>Kai|Store 2>Kai|Store 3>Kai',
        ),
      ),
      page(
        'Metadata is tiny',
        `The question has a few hundred bytes, and so has the answer. The pictures have gigabytes. That’s why one server can be enough for the list, even if there are a thousand servers with chunks behind it.

This list has a name of its own: [[metadata]], data about data. What’s the file called? Which chunks does it have? Which disks are they on? It all fits into memory, and so the answer takes less than a millisecond.`,
        flip(
          'The list=50 million chunks, 100 bytes each. It fits into any laptop.',
          'The pictures=About 300 disks with 20 TB each, before any copies.',
          columns('List for a year:5', ' GB'),
          columns('List for a year:5|Pictures:6000000', ' GB'),
        ),
      ),
    ],
    [
      page(
        'Ask once, fetch often',
        `If a program reads the same picture for an hour, it doesn’t have to ask each time. It remembers the addresses. If a chunk has moved in the meantime, the server there says “I don’t have that anymore”, and the program asks again.

This is a kind of cache that’s allowed to be wrong. Being wrong only costs one extra trip, and nobody gets old data because of it.`,
        ladder(
          'Kai|Index|Store 3',
          '0>1:0:10:where’s 0042?|1>0:10:20:store 3|0>2:24:40:chunk 1!|2>0:40:56:128 MB|0>2:60:76:chunk 2!|2>0:76:92:128 MB',
        ),
      ),
      page(
        'What if the desk is empty?',
        `Now everything depends on one server. If its memory is gone, so are all the pictures, although every byte is still on the disks. Nobody knows which bytes belong together.

You’ve known the remedy for two units. Every change goes into a log first. Other servers copy the log and are ready to take over. And who’s in charge is decided by the council.`,
        choose('the memory|the server|one of the copies|the list itself', [
          'If {} is lost, the log is read again. **A minute or two.**',
          'If {} is lost, a copy takes over. The council decides which one. **Seconds.**',
          'If {} is lost, there are two more. **Nobody notices.**',
          'If {} is lost, with all its copies, you have 6 PB of confetti. **That’s why it’s copied so carefully.**',
        ]),
      ),
    ],
    [
      page(
        'When one desk isn’t enough',
        `At some point, there are too many files for one memory. Then you split the list as well: the Andes here, the Cape there, or by the hash of the name. You’ve seen all of that in your key-value store, and many systems do exactly this: they keep the list in one.

It’s a beautiful moment in this course. The store for large things uses the store for small things as its memory.`,
        topo(
          'laptop Kai:0:0.5|index List A to M:1:0*|index List N to Z:1:1*|chunks Stores:2:0.5',
          'Kai>List A to M:Mira?|Kai-List N to Z~|Stores>Kai',
        ),
      ),
    ],
  ),
  2056: lesson(
    [
      page(
        'Disks die. All the time.',
        `One disk lasts for years. If you have a thousand, about one or two of a hundred die every year, so there’s one every two or three weeks. That’s not an accident, it’s weather.

So each chunk exists three times. Then two of them can break, and you can still read the picture. But *where* the copies are is just as important as how many there are.`,
        columns('10 disks:0.2|100 disks:2|1000 disks:20', '', 'Dead disks per year, if 2 of 100 die'),
      ),
      page(
        'Things that die together',
        `Two servers in one rack hang on the same power strip and the same network switch. If this switch breaks, forty servers disappear at once, and nothing’s wrong with any of them.

That’s called a [[failure domain]]: everything that fails for the same reason. A disk is one, a server is one, a rack, a building, a mountain. Your copies have to be in different ones. How large a domain you want to survive is up to you.`,
        racks(
          'Rack 1!=S1:mira,S2:mira,S3:mira|Rack 2=S4:-,S5:-,S6:-',
          'Three healthy copies, and none that you can reach',
        ),
      ),
    ],
    [
      page(
        'One here, two over there',
        `Three racks would be the safest. But the lines between racks are narrow, and each chunk would have to pass them twice. So many stores make a compromise: the first copy goes into the own rack, the other two into *one* other rack.

Then any rack may fail, and each chunk crosses between racks only once. Try the three choices and compare.`,
        choose(
          'all in one rack|two racks|three racks',
          [
            'With {}, writing is quick, and one broken switch takes **everything**.',
            'With {}, one trip in between, and **any rack** may fail.',
            'With {}, two trips in between, and even **two racks** may fail.',
          ],
          (i) =>
            racks(
              [
                'Rack 1=S1:mira*,S2:mira*,S3:mira*|Rack 2=S4:-,S5:-,S6:-|Rack 3=S7:-,S8:-,S9:-',
                'Rack 1=S1:mira*,S2:-,S3:-|Rack 2=S4:mira*,S5:mira*,S6:-|Rack 3=S7:-,S8:-,S9:-',
                'Rack 1=S1:mira*,S2:-,S3:-|Rack 2=S4:mira*,S5:-,S6:-|Rack 3=S7:mira*,S8:-,S9:-',
              ][i],
            ),
        ),
      ),
      page(
        'Pass it on',
        `If the camera sent each chunk three times, its line would be three times as full. It’s better to send it once. The first server passes it on to the second while it’s still arriving, and the second passes it on to the third.

It’s like a chain of people with buckets. The water arrives at the end just a little later than at the beginning, and nobody has to carry three buckets.`,
        flip(
          'Send it three times=The camera’s line carries everything three times.',
          'Pass it on=Each line carries it once. After a short delay, all three are done.',
          topo('telescope Camera:0:1|disk A:1:0|disk B:1:1|disk C:1:2', 'Camera>A*|Camera>B*|Camera>C*'),
          topo('telescope Camera:0:0|disk A:1:0|disk B:2:0|disk C:3:0', 'Camera>A*|A>B*|B>C*'),
        ),
      ),
    ],
    [
      page(
        'Which three of a thousand?',
        `Within these rules, there’s still a lot of choice. Take the emptiest disks? Then all the new chunks land on the brand-new server that arrived yesterday, and it’s overrun. Tonight’s pictures are the ones that everybody wants to see.

So it’s better to choose by chance, among all that have some room. Then new and old, popular and forgotten chunks are nicely mixed.`,
        compare(
          ':disk: Always the emptiest=The new server gets every new chunk, and with it all the readers.',
          ':star: By chance, with room=A bit of everything everywhere. It fills up more slowly, and that’s good.',
          columns('Old 1:10|Old 2:12|New:98', '%'),
          columns('Old 1:38|Old 2:41|New:44', '%'),
        ),
      ),
    ],
  ),
  2057: lesson(
    [
      page(
        'Three times six petabytes',
        `Three copies are simple and quick. But six petabytes a year become eighteen, and that’s nine hundred disks instead of three hundred. Every year. Most of these pictures are looked at in the first week and then hardly ever again.

Is there a way to survive two broken disks without saving everything three times?`,
        columns('The pictures:6|With 3 copies:18|What we’d like:9', ' PB'),
      ),
      page(
        'An old trick with a missing number',
        `Remember three numbers: 4, 7 and 2. And their sum, 13. Now cover one of them. Can you still say what it was? Of course: 13 minus the other two.

You’ve just survived a broken disk with one extra number instead of three. The sum isn’t a copy of anything, and yet it can replace *any* of them. That’s the whole idea of [[erasure coding]].`,
        formula('a:4|+|b:?|+|c:2|=|s:13'),
      ),
    ],
    [
      page(
        'Computers use XOR',
        `Instead of a sum, computers take the exclusive or: compare bit by bit, and write a 1 if the two are different. It’s quick, it never overflows, and it’s its own way back. If you apply it again, you get the missing piece.

Run it. One of the three pieces is on a broken disk. Then let the parity piece bring it back.`,
        python(
          `disks = [b"MIRA", b"VEGA", b"NAOS"]

def xor(a, b):                     # bit by bit
    return bytes(x ^ y for x, y in zip(a, b))

parity = xor(xor(disks[0], disks[1]), disks[2])
print("parity:", list(parity))

lost = 1                           # disk 1 breaks
disks[lost] = None
use_parity = False                 # try True

if use_parity:
    back = parity
    for piece in disks:
        if piece is not None:
            back = xor(back, piece)
    disks[lost] = back
print(disks)`,
          'Compute the missing piece from the others and the parity. Set `use_parity` to `True`.',
          'use_parity = False  ~> use_parity = True ',
          "[b'MIRA', b'VEGA', b'NAOS']",
        ),
      ),
      page(
        'Any six of nine',
        `One extra piece survives one broken disk. If you want to survive three, you need three *different* extra pieces, computed with a cleverer formula. It’s called Reed–Solomon, and it’s also what keeps a scratched CD playing.

You cut the picture into six pieces and compute three more. Any six of the nine are enough. That’s one and a half times the space, and three disks may break. Three copies take three times the space, and only two may break.`,
        table(
          '|3 copies|6 + 3 pieces|10 + 4 pieces\nSpace|3×|1.5×|1.4×\nMay break|2|3|4\nRead to repair one|1 piece|6 pieces|10 pieces',
        ),
      ),
    ],
    [
      page(
        'What it costs',
        `If it were better at everything, nobody would make copies anymore. But if a disk is missing, someone has to read six other pieces and compute. And if you change a single byte, all the extra pieces have to be computed again.

So the store does both. New pictures get three copies, because everybody wants to see them now. After a week, they’re turned into nine pieces and moved to the quiet shelf.`,
        walk(
          ':copy: Night 1=Three copies. Quick to write, quick to read.|:users: Days 1 to 7=The astronomers look at them, all the time.|:cut: Day 8=Cut into six, three more computed, the copies are deleted.|:archive: After that=Half the space, and it survives one more failure.',
        ),
      ),
    ],
  ),
  2058: lesson(
    [
      page(
        'A race that never ends',
        `A disk has just died. Every chunk that was on it has two copies left. That’s no loss, but it’s a risk. If the next disk dies before these chunks have been copied again, there’s only one left. Then none.

So it doesn’t matter that disks die. What matters is whether you can repair more quickly than they do. Durability isn’t a state, it’s a race.`,
        shifts(
          'Disk 4:0-6 fine;6-7! dies|Chunks with 3 copies:0-6 all;14-24* all|Repair:7-14 copies',
          'h',
          '',
          'Between 6 and 14, you’d better not lose another one',
        ),
      ),
      page(
        'One disk writes too slowly',
        `The obvious repair: buy a new disk and copy everything onto it. It holds 20 TB and writes 200 MB a second. That takes 28 hours, even if it does nothing else. In that time, a lot can happen.

Remember where the other copies are: scattered over all the other disks. So why should only one disk do the work?`,
        lengths(
          'One new disk:28|10 disks together:2.8|200 disks together:0.14',
          'hours',
          '20 TB at 200 MB/s for each disk',
        ),
      ),
    ],
    [
      page(
        'Everybody lends a hand',
        `Each of the 200 disks has a few of the endangered chunks. Each one sends its few to some other disk, all of them at the same time. Nobody has much to do, and after a few minutes, everything exists three times again.

The more disks you have, the more of them die, and the more quickly you’ve repaired them. That’s why large stores are safer than small ones, which surprises many people.`,
        dial(
          'Disks that help',
          '1|10|*50|200',
          (n) =>
            `If {} ${n === 1 ? 'disk helps' : 'disks help'}, each with a fifth of its speed, the repair takes **${n === 1 ? '139 hours' : n === 10 ? '14 hours' : n === 50 ? '2.8 hours' : '42 minutes'}**.`,
          (n) => columns(`Hours at risk:${+(139 / n).toFixed(1)}`, ' h'),
        ),
      ),
      page(
        'Don’t rush it',
        `A server doesn’t answer. Is it dead, or is it just being restarted? If the store copies everything at once, it moves terabytes, and two minutes later the server is back and all the work was for nothing.

So it waits a while, often ten or fifteen minutes, before it gets going. And it begins with the chunks that have only *one* copy left. That’s what an emergency room does, too: not in the order of arrival, but by urgency.`,
        table(
          'Copies left|How urgent?\n1|right now, everything else waits!!\n2|after ten minutes, at a gentle pace\n3|nothing to do\n4|delete one, somebody came back',
        ),
      ),
    ],
    [
      page(
        'The silent kind of loss',
        `A dead disk is honest. It’s worse when a disk still works and simply returns a wrong byte. You’d only find out when you read this chunk, and that may be in three years. By then, the other copies might be gone as well.

So the store reads *everything* now and then, chunk by chunk, at night, and compares the checksums. This is called [[scrubbing]]. A copy that nobody checks isn’t a copy, it’s a hope.`,
        logs(
          'Disk 7:8f3a 02be 77d1 5e10! 9c44|Disk 12:5e19 a3b0|Disk 7, after:8f3a 02be 77d1 5e19+ 9c44',
          'One chunk had gone bad in silence. A good copy from disk 12 replaces it',
        ),
      ),
    ],
  ),
  2059: lesson(
    [
      page(
        'The opposite problem',
        `For every large picture, there are small ones: previews for the website, cutouts of each flash. They have 200 KB, and there are three billion of them after a year. You could treat each one as a file.

Then something strange happens. The disks have plenty of room and plenty of speed, and the website is still slow. They’re busy with something else: looking things up.`,
        compare(
          ':disk: One large picture=4 GB, one trip to find it. Nearly all the time is spent on reading.',
          ':search: 20,000 small ones=4 GB as well, 20,000 trips. Nearly all the time is spent on searching.',
        ),
      ),
      page(
        'Three trips for one picture',
        `A file system is polite and thorough. First it looks up the folder, then the entry of the file with its owner, its date and its permissions, and then the picture itself. On a hard disk, each of these is a trip of its own.

But nobody will ever ask who owns preview 2,000,000,417. You’re paying for answers to questions that you never ask.`,
        shifts(
          'A file:0-1 folder;1-2 entry;2-3* picture|In a box:0-1* picture',
          'trips',
          '',
          'Same picture, a third of the work',
        ),
      ),
    ],
    [
      page(
        'Put them into one big box',
        `So you write thousands of small pictures behind each other into one file of 100 MB, and never open the others. To find one, you only need three numbers: which box, where does it begin, how long is it?

That fits into ten bytes or so. For three billion pictures, it’s 30 GB, and that fits into memory. Then every trip to the disk brings a picture. Facebook built its photo store this way, and called it Haystack.`,
        bands(
          'Box 71:0-18 mira-1,18-31 mira-2,31-55 vega-9*,55-70 algol-3,70-100 naos-4',
          100,
          '0 0 KB|31 310|55 550',
          'The beginning of the box. vega-9: box 71, from 310 KB, 240 KB long',
        ),
      ),
      page(
        'Build a box',
        `Here’s a box in a few lines. The pictures are bytes, one behind the other. The list says where each of them begins and ends.

One is missing, though. Add it, and look at how little the list grows.`,
        python(
          `box = bytearray()              # one big file
places = {}                    # name -> (start, length)

def add(name, picture):
    places[name] = (len(box), len(picture))
    box.extend(picture)

def get(name):
    if name not in places:
        return "not in this box"
    start, length = places[name]
    return bytes(box[start:start + length]).decode()

add("mira-1", b"(o)")
add("vega-9", b"<***>")
# add("algol-3", b"{ @ }")     try this line, too

print(places)
print("algol-3 looks like", get("algol-3"))`,
          'Remove the `#` in front of the third `add`.',
          '# add("algol-3", b"{ @ }")     try this line, too ~> add("algol-3", b"{ @ }")',
          'algol-3 looks like { @ }',
        ),
      ),
    ],
    [
      page(
        'And if one has to go?',
        `Cutting a picture out of the middle would mean moving everything behind it. So you just cross it off the list. The bytes stay in the box, and nobody can find them anymore.

When half of a box is dead, you copy the living ones into a new box and throw the old one away. It’s compaction again, the same broom as in your key-value store. Some ideas turn up wherever something is only ever written at the end.`,
        logs(
          'Box 71:mira_1 mira_2~ vega_9 algol_3~ naos_4~ izar_5|Box 95:mira_1 vega_9 izar_5',
          'Three of six were deleted. The rest moves, and the old box goes',
        ),
      ),
    ],
  ),
  2060: lesson(
    [
      page(
        'Half old, half new',
        `Elin has found a mistake in the calibration and wants to replace picture 0042. It consists of 32 chunks, and replacing them takes a few seconds. In exactly these seconds, Kai opens the picture.

Kai gets ten new chunks and 22 old ones. The file isn’t broken, no checksum complains, and still, this picture has never existed. Kai discovers a very interesting star that isn’t there.`,
        logs(
          '0042, while Elin writes:n1+ n2+ n3+ o4 o5 o6 o7 o8',
          'Three chunks are new, five are old, and Kai is reading right now',
        ),
      ),
      page(
        'Simply never change anything',
        `You could use a lock: nobody may read while somebody writes. For thousands of readers on five mountains, that’s an awful idea.

There’s a much simpler rule. A chunk that’s been written is never changed again, ever. If something’s different, it’s a new picture with a new name. The old one stays as it is, until nobody needs it anymore. This is called [[immutable]] data.`,
        flip(
          'Overwrite=There’s a moment in which the picture is neither the old nor the new one.',
          'Write a new one=Both exist, whole and complete. Then you point to the new one.',
          logs('0042:n1+ n2+ o3 o4', 'What do you see if you look now?'),
          logs(
            '0042-v1:o1 o2 o3 o4|0042-v2:n1+ n2+ n3+ n4+',
            'Whoever began with v1 can finish in peace',
          ),
        ),
      ),
    ],
    [
      page(
        'One tiny step at the end',
        `But something has to change after all: which one is valid *now*? That’s a single small entry in the list, “0042 is v2”. It fits into one write to the key-value store, and that either happens completely or not at all.

So first you put everything in place, in peace, where nobody looks. Then you turn the sign around, in one step. You’ll find this pattern in databases, in websites and in how your phone installs an update.`,
        walk(
          ':disk: Write=All chunks of v2 are written. Nobody can see them yet.|:check: Check=All checksums are right, all copies are there.|:pin: Turn the sign=One entry changes: 0042 is now v2.|:trash: Later=When nobody reads v1 anymore, its chunks are deleted.',
          (i) =>
            topo(
              `index 0042:0:0.5${i === 2 ? '*' : ''}|chunks v1:1:0|chunks v2:1:1${i < 2 ? '*' : ''}`,
              ['0042-v1', '0042-v1', '0042-v2*', '0042-v2'][i],
            ),
        ),
      ),
      page(
        'All the things that become easy',
        `If nothing ever changes, a surprising number of worries disappear. A cache can’t be out of date. A copy is either complete or it isn’t. You can read it from any mountain without asking whether it’s the latest.

And a checksum can even become the *name*. Then two identical chunks automatically have the same name, and you save them only once. Git does precisely that.`,
        parts(
          'grid',
          ':copy: Caches=May keep it forever. It can’t become wrong.|:globe: Copies=Any one of them is right. No voting, no waiting.|:hash: Names=The checksum is the name. Same content, same name, saved once.|:undo: Mistakes=Yesterday’s version is still there. Turn the sign back.',
        ),
      ),
    ],
    [
      page(
        'The price: somebody has to clean up',
        `Old versions stay around until someone clears them away, and that’s trickier than it sounds. Is anybody still reading v1? Does another list point to its chunks? If you delete too early, you destroy a picture. If you never delete, the disks fill up with ghosts.

Usually, it’s done like this: mark what nobody points to, wait for a few days, and delete it only then. The waiting is there for those who are still reading, and for people who say “oh no”.`,
        shifts(
          'v1:0-6 valid;6-13? nobody points to it;13-14! deleted|v2:4-6 written;6-20* valid',
          'days',
          '',
          'Between “not needed” and “gone”, there’s a week for regrets',
        ),
      ),
    ],
  ),
  2061: lesson(
    [
      page(
        'Twenty terabytes, one deadline',
        `Now you put it together. Each mountain takes 1,000 pictures a night, 4 TB. At 08:00, the astronomers begin to work, and everything has to be there: complete, checked, and safe even if a mountain goes dark.

The line of each site carries 1 Gbit/s. And tonight, it’s going to be cut from 01:00 to 04:00. You’ll have to live with that.`,
        code(
          `each mountain   4 TB a night, 20:00 to 06:00
its line        1 Gbit/s = 0.125 GB/s
4 TB alone      4,000 / 0.125 = 32,000 s = 8.9 h
deadline        08:00
tonight         no line from 01:00 to 04:00`,
          [2, 4],
          'Do this calculation first. It decides about everything else',
        ),
      ),
      page(
        'The line is the narrow place',
        `The disks could write that in minutes. The computers are bored. Only the line is busy all night long. So each byte that goes through it twice has to have a very good reason.

Three copies on three mountains means sending everything *twice*. That’s almost 18 hours, and the night has ten. Before you think about servers, you have to make the data smaller or send less of it.`,
        lengths(
          'A night:10|Send one copy:8.9|Send two copies:17.8|Nine pieces, seven sent:10.4',
          'hours',
          'Without squeezing',
        ),
      ),
    ],
    [
      page(
        'Three ways to save the morning',
        `First: don’t wait for the end of the night. The first picture is ready at 20:01, so send it at 20:01. Second: squeeze it. Star pictures are mostly dark sky, and without losing a single bit, they shrink to about half.

Third: send pieces instead of copies. Of the nine pieces, two stay at home and seven travel, and each has only a sixth of the size.`,
        race('Two copies:17.8|Nine pieces:10.4|Pieces, squeezed:5.2', 'h', 'How long the line is busy'),
      ),
      page(
        'What if the line is gone?',
        `At 01:00, the snow takes the cable. The telescope doesn’t care. The pictures are cut into chunks as always, get their checksums, and pile up on the disks of the mountain. At 04:00, the line is back, and the pile gets smaller.

Now comes the one rule that must never be broken: a mountain only deletes a picture after the others have *confirmed* that they have it. Not after it was sent.`,
        shifts(
          'Camera:0-10 takes pictures|Line:0-5 sends;5-8! cut;8-10.5* catches up|On the mountain:0-5 a few;5-10.5? a large pile',
          'h',
          '',
          'Hours after 20:00. The pile grows, and nothing’s lost',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the big store',
        `Cut it up, keep a list, spread the pieces over things that don’t fail together, and never stop repairing. That’s how all the large stores in the world work, and now also the one of Night Watch.

Six petabytes a year are lying there now. Looking at them is a different matter. If you wanted to load them onto your laptop, through a good home connection, you’d be done in almost eight years. So how do you compute something with them?`,
        cheat(
          'Room for big things',
          'Chunks: 64 to 256 MB, each with a checksum|List: Small, in memory, and very well protected|Copies: Never two in the same failure domain|Pieces: Any 6 of 9, for data that’s rarely read|Repair: Many help, the most urgent ones first|Small files: Into large boxes|Changes: Write a new one, then turn the sign',
        ),
      ),
    ],
  ),
}
