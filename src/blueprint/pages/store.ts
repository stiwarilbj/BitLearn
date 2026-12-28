import {
  bands,
  bits,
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
  lines,
  logs,
  page,
  parts,
  race,
  racks,
  ring,
  shifts,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  2030: lesson(
    [
      page(
        'What if it could do almost nothing?',
        `Night Watch looks things up all day long. Which file is picture 4711 in? How bright was Mira yesterday? Who’s logged in? Always the same pattern: here’s a name, give me what belongs to it.

A database can do that, and a thousand other things. In this unit, you build something that can *only* do that: a [[key-value store]]. Three commands, no tables, no connections between anything.`,
        code(
          `put("star/mira", "bright 3.4")
get("star/mira")        -> "bright 3.4"
delete("star/mira")`,
          [],
          'The whole manual',
        ),
      ),
      page(
        'Every feature you leave out is a gift',
        `Why would anyone want less? Because each command touches exactly one key. So the keys never have to know about each other, and you may put them wherever you like: half of them on this server, half on that one.

As soon as one command touches two keys, they have to talk to each other. You’ve seen what that costs. A store that can do little can be spread over a thousand servers.`,
        compare(
          ':database: A database=“All bright stars, with their pictures, sorted.” It has to look in many places.',
          ':key: A key-value store=“The entry for Mira.” It has to look in one place.',
          topo(
            'box Question:1:0*|disk A:0:1|disk B:1:1|disk C:2:1',
            'Question-A|Question-B|Question-C|A-B~|B-C~',
          ),
          topo('box Question:1:0*|disk A:0:1|disk B:1:1|disk C:2:1', 'Question-B'),
        ),
      ),
    ],
    [
      page(
        'The key does the thinking',
        `If you can only ask by key, then the key has to contain everything you’ll want to ask for. That’s the real design work with such a store, and you do it before you save anything.

If the store keeps its keys sorted, there’s a fifth trick: ask for everything that begins with the same letters. Try a few keys, and see which question they answer.`,
        choose('picture-4711|andes/2026-12-28/0042|2026-12-28/andes/0042|mira/2026-12-28', [
          '{}: gives you one picture. “All pictures from last night” would mean reading everything.',
          '{}: gives you **one site’s night** in a single run, because these keys are next to each other.',
          '{}: gives you **one night of all sites**. But tonight, everybody writes at the same end.',
          '{}: gives you **the life of one star**. You’ll need a second entry for the picture itself.',
        ]),
      ),
      page(
        'The promise comes in three sizes',
        `Now the part about the promise. When the store says “saved”, what does it mean? In memory? On a disk? On three disks in three buildings? All three are used, and all three are called “saved”.

And when you ask right after that, do you get what you’ve just written, or perhaps something older? Write both sentences down first. The rest of the unit is about how to keep them.`,
        table(
          '“Saved” means|How long it takes|What it survives\nin memory|0.01 ms|nothing\non one disk|0.1 to 1 ms|a power cut\non three disks nearby|1 to 2 ms|a broken server\non another continent|80 ms or more|a flood',
        ),
      ),
    ],
    [
      page(
        'The only trick between two people',
        `There’s one more command you’ll need. Two programs read the number 5, both add one, and both write 6. One flash has disappeared.

So most of these stores offer “write only if it’s still what I’ve read”. The second program gets a no, reads again, and writes 7. This one small extra still concerns a single key only, and that’s why it’s cheap.`,
        flip(
          'Just write=Two flashes, and the counter says 6. Nobody gets an error.',
          'Write if unchanged=The second one is refused, tries again, and it’s 7.',
          ladder('A|Store|B', '0>1:0:20:write 6|2>1:10:30:write 6', '1:30:6'),
          ladder(
            'A|Store|B',
            '0>1:0:20:5 becomes 6|2>1:10:30:5 becomes 6|1>2:30:50:no, it’s 6|2>1:50:70:6 becomes 7',
            '1:70:7',
          ),
        ),
      ),
    ],
  ),
  2031: lesson(
    [
      page(
        'Where does the new value go?',
        `Mira has become brighter. In the file, it says 3.4 somewhere in the middle, and it should say 3.1. The obvious way is to go there and replace it.

For a disk, that’s the worst thing you can ask. It has to jump to a place, read a block, change a few letters, and write the block back. And if the power fails halfway, the block is half old and half new.`,
        lengths(
          'Write 100 bytes at random places:0.5|Write 100 bytes at the end:200',
          'MB/s',
          'A hard disk with about 150 jumps a second and 4 KB per block. SSDs are much quicker, and the order stays the same',
        ),
      ),
      page(
        'Just write it at the end',
        `So don’t go back. Write the new value at the end of the file and leave the old one where it is. The disk never has to jump, and what’s been written is never touched again.

A deletion works the same way, which seems odd at first: you *add* a line that says “Algol is gone”. It’s called a [[tombstone]].`,
        logs(
          'stars.log:Mira_3.4~ Vega_0.0 Algol_2.1~ Mira_3.1 Algol_✕',
          'Five lines. Two of them are out of date, and that’s fine',
        ),
      ),
    ],
    [
      page(
        'And how do you find it again?',
        `Reading the whole file for each question would take forever. So there’s a list in memory: for each star, the number of the line where its latest value begins. A read looks into the list, jumps once, and is done.

Here’s such a store in twenty lines. It really works like this, apart from the fact that the file is a list here. Bitcask, a store from 2010, isn’t much more.`,
        python(
          `file = []                    # only ever grows
index = {}                   # star -> line number

def put(star, value):
    index[star] = len(file)
    file.append((star, value))

def get(star):
    if star not in index:
        return "unknown"
    return file[index[star]][1]     # one jump

put("Mira", 3.4)
put("Vega", 0.0)
put("Mira", 3.1)

index = {}                   # the power fails
rebuild = False              # try True
if rebuild:
    for line, (star, value) in enumerate(file):
        index[star] = line
print("Mira:", get("Mira"), "· lines:", len(file))`,
          'The index was only in memory. Read the file once to build it again: set `rebuild` to `True`.',
          'rebuild = False  ~> rebuild = True ',
          'Mira: 3.1',
        ),
      ),
      page(
        'The diary next to the desk',
        `Most stores use this trick even if their data looks quite different. Before they change anything, they write one line into a diary: “Mira becomes 3.1”. That’s the [[write-ahead log]]. Only then do they say “saved”.

After a crash, they read the diary and catch up on what’s missing. One end of a file is enough to make everything else safe. You’ll meet it again in the next unit, where it becomes the main character.`,
        steps(
          'A change arrives|One line goes to the end of the diary|“Saved”|The rest happens whenever there’s time',
        ),
      ),
    ],
    [
      page(
        'Really on the disk?',
        `“Written” doesn’t mean it’s there. The operating system first keeps it in memory and writes it out a little later. If the power fails before that, it’s gone. A program has to say explicitly: now, please, and tell me when you’re done.

That costs time. So stores collect everything that arrives within a millisecond, and push it all out together. More users then even make it cheaper.`,
        dial(
          'Changes in one push',
          '1|10|*50|200',
          (n) =>
            `With {} ${n === 1 ? 'change' : 'changes'} per push of 1 ms, one disk manages **${(n * 1000).toLocaleString('en-US')}** safe changes a second.`,
          (n) =>
            shifts(
              `Arriving:0-1 ${n} ${n === 1 ? 'change' : 'changes'};1-2 ${n} more;2-3 ${n} more|Disk:1-2* push;2-3* push;3-4* push`,
              'ms',
              '',
              '',
              4,
            ),
        ),
      ),
    ],
  ),
  2032: lesson(
    [
      page(
        'The list doesn’t fit anymore',
        `The store with one file and one list has a catch: every key has to be in memory. For a million stars, that’s no problem. Night Watch’s catalog has *forty billion* entries, and the list alone would need more than two terabytes.

It also can’t answer “everything from Andes on December 28”. The lines are in the order in which they arrived, and not in any that helps you.`,
        columns(
          '1 million:0.06|100 million:6|40 billion:2400',
          ' GB',
          'Memory for the list, at 60 bytes per key',
        ),
      ),
      page(
        'Sort first, then write',
        `Here’s the idea behind many large stores of the last twenty years, from Bigtable to Cassandra and RocksDB. New values go into memory, where they’re kept sorted. When there are enough, say 64 MB, the whole thing is written to a file in one go, already in order.

This file is never changed again. The memory is empty, and the next one begins. Together it’s called an [[LSM tree]].`,
        story(
          ':memory: In memory=New stars are sorted in as they come.|:list: Full=64 MB, from Algol to Zosma, all in order.|:disk: Written=One new file, in one go, without a jump.|:lock: Sealed=Nobody will ever change it.|:loop: Again=The memory is empty and starts over.',
        ),
      ),
    ],
    [
      page(
        'A small index is enough',
        `Because the file is sorted, you don’t need to remember every key. Every hundredth is enough. If you know that Mira is at 400 KB and Naos at 420 KB, then Mizar can only be in between. You read these twenty kilobytes and look.

Drag the distance, and see what happens to the index.`,
        dial(
          'One entry for every',
          '1|*100|10000',
          (n) =>
            `One entry for every {} keys: the index of 40 billion keys needs **${n === 1 ? '2,400 GB' : n === 100 ? '24 GB' : '0.24 GB'}**, and a read fetches ${n === 1 ? 'exactly one line' : n === 100 ? 'about 20 KB' : 'about 2 MB'}.`,
          (n) =>
            bands(
              `File:0-26 sorted|Index:${(n === 1 ? Array.from({ length: 26 }, (_, i) => i) : n === 100 ? [0, 5, 10, 15, 20] : [0, 13]).map((i, _, a) => `${i}-${a[1] ? Math.min(26, i + a[1] - a[0]) : 26}`).join(',')}|To read:${n === 1 ? '12-13' : n === 100 ? '10-15' : '0-13'} *`,
              26,
              '0 A|12 M|25 Z',
            ),
        ),
      ),
      page(
        'Which file is right?',
        `After a while, there are many files, and Mira is in several of them, each time with a different brightness. Which one counts? The newest. So a read starts with the memory, then looks into the newest file, then the next one, and stops at the first hit.

That’s quick for stars that were changed recently. And it’s slow for one that doesn’t exist at all, because then *every* file has to be opened.`,
        bands(
          'Memory:3-9 |File 3:1-22 |File 2:0-25 *|File 1:2-24 ~',
          26,
          '0 A|25 Z',
          'Mira turns up in file 2. File 1 has an older value, and nobody looks there',
          '12.5 Mira',
        ),
      ),
    ],
    [
      page(
        'The other family',
        `There’s an older way, and it’s far from dead: the B-tree, which most classic databases use. It changes the pages of a sorted file right where they are. A read is always the same three or four steps, but every write has to jump.

So what you choose depends on what you do more often. Ten million flashes come in every night, and most of them are never looked at again. That’s a clear case.`,
        parts(
          'row',
          ':disk: LSM tree=Writes one long run, tidies up later. **For many writes**: measurements, messages, logs.|:list: B-tree=Changes in place, always neat. **For many reads** and questions that change: accounts, orders, catalogs.',
        ),
      ),
    ],
  ),
  2033: lesson(
    [
      page(
        'The question that costs the most',
        `Is this flash new, or do we know the star already? The finder asks that ten million times a night. Most of the time, the answer is “not here”, and that’s exactly the expensive case: the store opens every single file, and finds nothing in any of them.

With 20 files on a disk, that’s 20 trips for a no. You’d like someone at the door who says: “Don’t bother.”`,
        columns(
          'A star that’s in file 1:1|A star that’s in file 9:9|A star that’s nowhere:20',
          '',
          'Files that have to be opened',
        ),
      ),
      page(
        'A field of light bulbs',
        `A [[Bloom filter]] is such a doorman, and it’s astonishingly small. Imagine a row of bulbs, all off. For each star in the file, you compute three numbers from its name and switch these three bulbs on.

If you’re looking for a star, you compute its three numbers. Is one of the bulbs off? Then that star was never here, guaranteed. Are all three on? Then it’s *probably* here. Other stars might have switched them on.`,
        logs(
          'Mira:0 1* 0 0 1* 0 0 1* 0 0 0 0|Vega:0 0 0 1* 1* 0 0 0 0 1* 0 0|Together:0 1 0 1 1 0 0 1 0 1 0 0'
            .replaceAll('*', '#d')
            .replaceAll(' 0', ' 0#b')
            .replaceAll(':0', ':0#b'),
          'Each star switches on three bulbs. Number 4 belongs to both',
        ),
      ),
    ],
    [
      page(
        'It only lies in one direction',
        `This one-sidedness is what makes it so useful. “No” is always true, and “yes” may be wrong. If it’s wrong, you’ve opened a file for nothing, which is what you’d have done without the filter anyway.

How often it’s wrong is up to you. Turn the number of bits. The surprising part: it doesn’t matter how long the names are, or how many stars there are. Only the bits per star count.`,
        dial(
          'Bits per star',
          '2|4|*10|16',
          (n) =>
            `With {} bits per star, **${{ 2: '38', 4: '15', 10: '0.8', 16: '0.05' }[n]} percent** of the unknown stars get through. Ten million stars need ${(n * 1.25).toFixed(1).replace('.0', '')} MB.`,
          (n) =>
            columns(
              `Opened for nothing:${{ 2: 38, 4: 15, 10: 0.8, 16: 0.05 }[n]}|Opened without a filter:100`,
              '%',
            ),
        ),
      ),
      page(
        'What you can’t do with it',
        `You can’t ask the filter *which* stars are in it. You also can’t take one out: if you switch Vega’s bulbs off, Mira might need one of them.

For files that never change, neither of these matters. The filter is built once, when the file is written, and thrown away together with it. It’s one of those cases in which two ideas fit together so well that you’d think they were invented for each other.`,
        tiles(
          ':x: No list=It only knows bulbs, no names.|:trash: No deleting=One bulb can belong to many stars.|:lock: Sealed files=They never change, so the filter never has to.',
        ),
      ),
    ],
    [
      page(
        'Wherever a no is cheap',
        `Once you know the trick, you’ll find it everywhere. A browser can use it to check whether an address might be on a list of dangerous pages. A cache can avoid storing things that are only asked for once. And a database can tell another one which rows it needn’t even send.

The pattern is always the same: a small thing nearby saves you a long trip to a big one.`,
        walk(
          ':globe: Browser=Is this address on the list? Mostly no, and then nobody has to be asked.|:copy: Cache=Seen this once before? Only then is it worth a place.|:database: Two databases=“Send me only rows that might match this filter.” A few KB save gigabytes.|:mail: Messages=Did we have this one already? If the filter says no, it’s certainly new.',
        ),
      ),
    ],
  ),
  2034: lesson(
    [
      page(
        'Yesterday’s leftovers',
        `Files that never change have a price: nothing ever goes away. Mira was measured 300 times, and all 300 values are still lying around. Deleted stars aren’t gone either, they just have a tombstone.

So the store tidies up in the background. It takes a few old files, reads them in parallel, keeps only the newest value of each star, and writes one new file. Then the old ones can go. This is [[compaction]].`,
        logs(
          'File 1:Algol_2.1~ Mira_3.4~ Vega_0.0|File 2:Algol_✕~ Mira_3.1 Rigel_0.1|New file:Mira_3.1 Rigel_0.1 Vega_0.0',
          'Two sorted files become one. Algol was deleted, so nothing’s left of it',
        ),
      ),
      page(
        'Merging is wonderfully simple',
        `Both files are sorted, so you only ever have to look at the first line of each. Take the smaller one, move on, and repeat. You don’t need memory for that, even if the files have a hundred gigabytes.

It’s like two people with sorted stacks of cards who make one stack out of them. If both have the same card, the newer one stays.`,
        python(
          `old = [("Algol", 2.1), ("Mira", 3.4), ("Vega", 0.0)]
new = [("Algol", None), ("Mira", 3.1), ("Rigel", 0.1)]

keep_graves = True                # try False
merged = []
while old or new:
    if new and (not old or new[0][0] <= old[0][0]):
        star, value = new.pop(0)
        if old and old[0][0] == star:
            old.pop(0)            # the older one is dropped
    else:
        star, value = old.pop(0)
    if value is not None or keep_graves:
        merged.append((star, value))
print(merged)`,
          'No older file is left, so the tombstone can go, too. Set `keep_graves` to `False`.',
          'keep_graves = True  ~> keep_graves = False ',
          "[('Mira', 3.1), ('Rigel', 0.1), ('Vega', 0.0)]",
        ),
      ),
    ],
    [
      page(
        'Three things you can’t all have',
        `How often should it tidy up? If it’s often, reads are quick and little space is wasted, but every byte is copied ten times or more over its life. If it’s rarely, you save this work, and pay with space and with more files per read.

Experts call these [[write|write amplification]], read and space amplification. You can choose any two of them to be small.`,
        table(
          'Tidy up…|Each byte is written|A read opens|Space for 1 TB\nright away, in levels|10 times or more|few files|1.1 TB\nlater, in piles|about 4 times|many files|up to 2 TB\nnever|once|all files|grows forever',
        ),
      ),
      page(
        'When the broom can’t keep up',
        `The dangerous moment comes slowly. New files arrive faster than they’re merged. Each read has to open a few more. So the disk is busier, and even less is left for merging. In the end the store slows down the writers, because otherwise it would choke.

You’ll recognize it by the number of files, and hours before anyone complains. So put this number on the wall.`,
        lines(
          'Files, enough time to merge:8 9 10 9 8 8 9|Files, too little:8 11 15 20 27 35 45',
          'hours after sunset',
          'files',
        ),
      ),
    ],
    [
      page(
        'The grave that opened again',
        `One more trap, and nearly everybody falls into it once. You’ve deleted Algol. One of the three copies was switched off at that moment and doesn’t know about it. Ten days later, the tidying up removes the tombstone, because the star’s gone after all.

Then the third copy comes back, and it still has Algol. Nobody can tell it that it was deleted. The star is alive again, on all three. So a tombstone has to stay longer than a copy may be away.`,
        walk(
          ':trash: Day 1=Algol is deleted. Copy 3 is switched off and misses it.|:hammer: Day 10=Tidying up removes the tombstone on copies 1 and 2.|:play: Day 12=Copy 3 returns and compares. “You don’t have Algol? Here you are!”|:shield: The rule=Keep tombstones for ten days, and never let a copy back that was away for longer.',
          (i) =>
            logs(
              [
                'Copy 1:Mira Algol_✕|Copy 2:Mira Algol_✕|Copy 3:Mira Algol',
                'Copy 1:Mira|Copy 2:Mira|Copy 3:Mira Algol',
                'Copy 1:Mira Algol!|Copy 2:Mira Algol!|Copy 3:Mira Algol!',
                'Copy 1:Mira Algol_✕|Copy 2:Mira Algol_✕|Copy 3:Mira Algol_✕+',
              ][i],
            ),
        ),
      ),
    ],
  ),
  2035: lesson(
    [
      page(
        'More than one server',
        `One server could just about hold all forty billion stars, but it couldn’t answer all the questions about them, and if it died, everything would be gone. So the keys have to be spread out, and everyone has to know who holds which one. A big list would work. It would also be a part that must never fail.

It’s nicer if everybody can *compute* it. Turn the name into a number, divide by the number of servers, and take the remainder. That’s quick, it’s fair, and it has one flaw.`,
        formula('h:hash of “Mira”|mod|n:4 servers|=|r:server 2'),
      ),
      page(
        'The day you buy a fifth server',
        `Now you add a server, and you divide by five instead of four. Nearly every star has a different remainder now, and so nearly all of them have to move. For 40 billion entries, that’s days of copying, only because you wanted to grow a little.

Run it, and then try it with the ring from the next page.`,
        python(
          `from hashlib import sha256
def number(text):
    code = sha256(text.encode()).digest()
    return int.from_bytes(code[:4], "big")

def by_rest(star, servers):
    return number(star) % servers

def by_ring(star, servers):          # the next one clockwise
    places = sorted((number(f"{s}-{i}"), s)
                    for s in range(servers) for i in range(50))
    here = number(star)
    return next((s for p, s in places if p >= here), places[0][1])

home = by_rest                       # try by_ring
stars = [f"star {i}" for i in range(400)]
moved = sum(home(s, 4) != home(s, 5) for s in stars)
print(round(moved / 4), "of 100 stars have to move")`,
          'Use the ring instead of the remainder. Set `home` to `by_ring`.',
          'home = by_rest  ~> home = by_ring  ',
          '/^(1\\d|2\\d) of 100/',
        ),
      ),
    ],
    [
      page(
        'A ring instead of a remainder',
        `Think of all the numbers as a circle. Every server gets a place on it, and so does every star. A star belongs to the next server clockwise. That’s [[consistent hashing]].

If a fifth server joins, it only takes over the stretch in front of it. All the others keep what they have. And if one is gone, its neighbor takes over. Nobody has to ask anyone, because the ring looks the same for everybody.`,
        ring('A@8|B@31|C@58|D@80', 'Mira@22|Vega@50|Algol@70*', 'Algol goes clockwise and lands on D'),
      ),
      page(
        'One place each is too few',
        `Four places on a circle are never evenly spread. One server gets 40 percent, another one 12. And if it fails, a single neighbor has to carry its whole load.

So every server gets many places, say 128, all over the ring. Then chance evens it out. If one fails, its load is split among all the others. And a stronger machine simply gets more places.`,
        dial(
          'Places per server',
          '1|4|*16|128',
          (n) =>
            `With {} ${n === 1 ? 'place' : 'places'} each, the fullest server has about **${{ 1: 1.7, 4: 1.8, 16: 1.3, 128: 1.1 }[n]} times** its fair share.`,
          (n) =>
            n < 5
              ? ring(
                  Array.from(
                    { length: n * 4 },
                    (_, i) =>
                      `${'ABCD'[(i * 3) % 4]}@${[8, 14, 41, 77, 23, 52, 60, 91, 33, 69, 84, 97, 3, 47, 73, 18][i]}`,
                  ).join('|'),
                )
              : columns(
                  n === 16 ? 'A:29|B:22|C:26|D:23' : 'A:26|B:24|C:25|D:25',
                  '%',
                  'Stars per server',
                ),
        ),
      ),
    ],
    [
      page(
        'Three homes for every star',
        `One home isn’t enough, because servers die. So a star also goes to the *next two* on the ring. If A is down, B and C still have it, and everybody knows without asking.

Watch out for one thing: these three mustn’t be in the same rack. If they are, all of them are gone with a single power strip. So you go on clockwise until you’ve found three different racks.`,
        flip(
          'The next three=A, B and C hold Mira. A and B hang on the same power strip.',
          'The next three racks=A, C and D hold Mira. Any single rack may go dark.',
          racks('Rack 1!=A:Mira,B:Mira|Rack 2=C:Mira|Rack 3=D:-'),
          racks('Rack 1!=A:Mira,B:-|Rack 2=C:Mira|Rack 3=D:Mira'),
        ),
      ),
    ],
  ),
  2036: lesson(
    [
      page(
        'Whom do you believe?',
        `Mira has three homes. You write the new value, and two of the three confirm it. The third one is busy and will get it later. Then somebody asks the third one, and gets the old value. Nothing’s broken, and still, the answer is wrong.

With three copies, you can choose: how many have to confirm a write, and how many do you ask when you read?`,
        logs(
          'Copy 1:Mira_3.4~ Mira_3.1|Copy 2:Mira_3.4~ Mira_3.1|Copy 3:Mira_3.4',
          'Two know the new value, one doesn’t yet',
        ),
      ),
      page(
        'The overlap does it',
        `Here’s the rule. If writes reach W copies, and reads ask R copies, and R plus W is more than N, then every read meets at least one copy that knows the last write. There’s no way around it, there simply aren’t enough copies to dodge.

The reader then gets two different answers and takes the newer one. For that, every value carries a version.`,
        choose(
          'R 1, W 1|R 2, W 2|R 1, W 3|R 3, W 1',
          [
            'With {} of 3, a read can miss the write. Quick, and sometimes **old**.',
            'With {} of 3, they overlap in one copy. **Fresh**, and one copy may be down.',
            'With {} of 3, reads are quick and **fresh**. But if one copy is down, nobody can write.',
            'With {} of 3, writes are quick, and reads are **fresh**. If one copy is down, nobody can read.',
          ],
          (i) =>
            table(
              [
                'Copy 1|Copy 2|Copy 3\nwritten||\n|asked|',
                'Copy 1|Copy 2|Copy 3\nwritten|written|\n|asked!!|asked',
                'Copy 1|Copy 2|Copy 3\nwritten|written|written\n||asked!!',
                'Copy 1|Copy 2|Copy 3\nwritten||\nasked!!|asked|asked',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The slowest one sets the pace',
        `If you wait for three answers, you wait for the slowest of three. That one may be tidying up right now, or its disk is having a bad day. So on average it’s hardly noticeable, but for the unlucky reads it’s terrible.

Look at the last bar. It’s the time that 99 of 100 reads stay below. That’s the one your users will talk about.`,
        columns(
          'Wait for 1:15|Wait for 2:15|Wait for 3:120',
          ' ms',
          '99 of 100 reads are quicker than this, if all three are asked',
        ),
      ),
      page(
        'Ask one more than you need',
        `There’s a cheap remedy. If two answers are enough, ask all three and take the first two. Or, a little thriftier: ask two, and if one of them hasn’t answered after a few milliseconds, ask the third one as well. This is called a [[hedged request]].

It costs a few percent more messages, and the long tail disappears almost completely.`,
        race(
          'Two, wait for both:200|A third after 20 ms:32|All three at once:15',
          'ms',
          'Copy 2 is having a bad day. The third one saves you',
        ),
      ),
    ],
    [
      page(
        'Not quite as safe as it sounds',
        `R plus W greater than N is a good rule, and it’s no magic spell. A write that only reached one copy, and then failed, may still turn up later. And if two people write at the same moment, the copies can’t agree on which one came last.

So such a store is wonderful for measurements, sessions and pictures. For “only one of us may steer the telescope”, you need something stricter. It has a unit of its own.`,
        compare(
          ':copy: Fine here=Brightness, sessions, small pictures. If in doubt, the newer one wins.',
          ':crown: Not here=Who’s steering, who gets the last place, how much money is left.',
        ),
      ),
    ],
  ),
  2037: lesson(
    [
      page(
        'What the finder needs',
        `Now you put it together. The finder needs a store for forty billion stars. During the night, it writes 3,000 entries a second and asks 20,000 times whether it already knows a star. By day, there’s hardly anything to do.

And the two promises: what’s been saved stays saved, even if a server burns down. And a read right after a write sees it.`,
        code(
          `entries      40 billion, 200 bytes each = 8 TB
writes       3,000 a second, 20:00 to 06:00
reads        20,000 a second, most of them "no"
saved means  on two of three disks
servers      12 with 4 TB each`,
          [3],
          'Everything you need to know before you begin',
        ),
      ),
      page(
        'One write, from start to finish',
        `Follow one flash through the store. Every part has exactly one task, and you know all of them by now.

It’s worth learning this path by heart. Many stores you’ll meet at work are built this way, and if you know the way of a write, you also know where to look when it’s slow.`,
        walk(
          ':loop: Ring=Compute the place of “Mira”. Its homes are B, E and K, in three racks.|:send: Send=All three get the value at the same time.|:list: Log=Each one writes a line at the end of its log, and pushes it to the disk.|:memory: Memory=Then it’s sorted into memory. Now it can be read.|:plus: Saved=Two have confirmed. The finder can go on.|:disk: Later=The memory fills up, becomes a file, and is merged at some point.',
          (i) =>
            topo(
              `box Finder:0:1${i === 0 ? '*' : ''}|disk B:1:0${i > 0 && i < 4 ? '*' : ''}|disk E:1:1${i > 0 && i < 4 ? '*' : ''}|disk K:1:2${i > 0 && i < 4 ? '*' : ''}|log Log:2:0${i === 2 ? '*' : ''}|cache Memory:2:1${i === 3 ? '*' : ''}|chunks Files:2:2${i === 5 ? '*' : ''}`,
              `Finder-B${i === 1 ? '*' : ''}|Finder-E${i === 1 ? '*' : ''}|Finder-K${i === 4 ? '~' : i === 1 ? '*' : ''}`,
            ),
        ),
      ),
    ],
    [
      page(
        'One read, and mostly a no',
        `Now the way back. The finder asks two of the three homes. Each one looks into its memory, then asks the filters of its files. Usually all of them say no, and the answer is on its way without a single disk having been touched.

That’s 20,000 questions a second, and the disks hardly notice. Without filters, it would be 100,000 files a second.`,
        columns(
          'Files opened without filters:100000|with filters:830',
          '',
          'Per second, at five files on each server',
        ),
      ),
      page(
        'What can break, and what then?',
        `Go through it once more with a pencil and cross things out, one after another. For each row, you should be able to say what the user notices.

There’s one row in which you lose something, and that’s all right. You wrote it down in the first unit: two sites gone at the same time isn’t in the plan.`,
        table(
          'Gone|What helps|Who notices\nthe power in a server|the log|nobody\na disk, for good|two more copies|nobody\na rack|three racks|nobody\na server is slow|ask all three|hardly anyone\ntwo racks|nothing, reads stop|everybody!!',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the store',
        `You’ve built what others download. That’s a good thing, too, because at work you’ll hopefully download it. But now, words like “compaction” or “quorum” in the settings are no longer spells. You know what happens when you turn them.

And that small file from the second lesson, the one that only ever grows? It gets a unit of its own now.`,
        cheat(
          'A store for small things',
          'Keys: Put into the key what you want to ask for|Log: Write one line at the end, then say “saved”|Files: Sorted, sealed, and with a small index|Filter: 10 bits per key, and 99 of 100 trips are saved|Tidying up: Watch the number of files|Ring: Many places each, three different racks|Quorum: R + W > N, and ask one more than you need',
        ),
      ),
    ],
  ),
}
