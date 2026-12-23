import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  labels,
  lengths,
  lesson,
  links,
  note,
  page,
  steps,
  story,
  strip,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const files = [
  lesson(
    [
      page(
        'What’s in a name?',
        `You have a neighbor. In your phone, they’re called *Sam downstairs*, and for the office they’re *Dr. Lee*. It’s the same person. The names are in different phone books and not on the person.

With files, it’s just like that. A [[directory]] is a phone book: name on the left, number on the right. The number belongs to an [[inode]], and that’s the file itself.`,
        links(
          'report.txt|photo.jpg|notes',
          'inode 17|inode 42|inode 8',
          '0>0|1>1|2>2',
          'Directory|File',
        ),
      ),
      page(
        'What does the inode know?',
        `Everything that you see when you look at the properties, except for one thing.

The name isn’t in there. If you find a lost inode, you know its size, its owner and its contents, but not what it was called.`,
        labels(
          'grid',
          'Size=How many bytes it has.|Owner=Who it belongs to, and who may do what.|Times=When it was last read and changed.|Blocks=Where on the disk its contents are.',
        ),
      ),
    ],
    [
      page(
        'Renaming is easy',
        `You rename a movie of 40 GB. How long does it take?

And moving it to another folder on the same disk? It’s just as fast. An entry is crossed out in one phone book and written into another.`,
        compare(
          'What you might think=The file is copied under a new name, and the old one is deleted. That would take minutes.',
          'What really happens=One line in the directory changes. The 40 GB don’t move at all.',
          links('old name', 'inode 42', '0>0'),
          links('new name', 'inode 42', '0>0'),
        ),
      ),
      page(
        'But to another disk',
        `If you move the same movie to a USB stick, it does take minutes. Why?

Numbers of inodes are only valid on their own disk. The stick has its own phone books and its own inodes. So everything really has to be copied and then deleted. The same mouse movement, two completely different tasks.`,
        versus(
          'Same disk: Change an entry; Instantly',
          'Another disk: Copy everything; Delete the old one',
        ),
      ),
    ],
    [],
    ['', 'Count from zero and look for the line with the number 42. Which one is it?'],
    [
      'A name, a description and the contents are three different things, kept in three different places.',
      'The directory only knows names and numbers. Everything else is in the inode.',
    ],
    'It’s only an entry in a list.|The record about the file knows it.|They’re what the record points at.',
  ),
  lesson(
    [
      page(
        'Directions',
        `*From the station, take the second street, then the red house, then the third floor.* You can’t skip a step. Without the street, you won’t find the house.

A [[path]] is directions of this kind. At the beginning, there’s the root, written as a single slash. Everybody knows where that is.`,
        branch('/{home{lee{report;music};kim};etc}'),
      ),
      page(
        'Folder by folder',
        `What does the kernel do if you want to open \`/home/lee/report\`? It alternates between two things: read a list, read an inode.

For three names, that’s up to eight accesses to the disk. For a single little file!`,
        story(
          '/=The root’s inode has a fixed number. Read its list and look for “home”.|home=Its inode says where its list is. Look for “lee”.|lee=The same again. In this list is “report”.|report=Read its inode. May you open it? Then you get a number for it.',
        ),
      ),
    ],
    [
      page(
        'So why is it fast?',
        `If each path took eight trips to the disk, your computer would be unbearable.

A small trick, used everywhere. By now, you can guess what’s coming when something’s slow and happens again and again.`,
        python(
          `remember = True  # try False
known, looks = set(), 0

for time in range(100):
    for part in ("/home", "/home/lee", "/home/lee/report"):
        if part in known:
            continue  # it's still in memory
        looks += 1
        if remember:
            known.add(part)
print("looks:", looks)`,
          'Don’t remember anything: set `remember` to `False`.',
          'remember = True ~> remember = False',
          'looks: 300',
        ),
      ),
      page(
        'From here or from the top?',
        `If a path starts with a slash, the search starts at the root. If it doesn’t, it starts where you are at the moment. Each process has such a *current directory*.

There are two special entries in every folder. One dot means *here*, and two dots mean *one floor up*. They’re really there, as ordinary lines in the list.`,
        tiles(
          '/home/lee=Starts at the **root**, wherever you are.|music=Starts **where you are** at the moment.|../kim=Goes **one floor up** and then into “kim”.',
        ),
      ),
    ],
    [],
    ['', 'Start at the root. Each folder can only be opened once you’ve found it in the one before.'],
    [
      'A path is followed from left to right, and every folder on the way has to be opened.',
      'Nobody knows where “lee” is until “home” has been read.',
    ],
    'Everything starts here.|The first name after the slash.|It’s in “home”, so “home” comes first.|At the end, the file itself.',
  ),
  lesson(
    [
      page(
        'A nickname and a note',
        `Your cousin is called *Alexandra* and *Alex*. Both names mean the same person. If nobody says *Alexandra* anymore, Alex is still there.

A note on your door is different: *I’m at Alexandra’s*. If your cousin moves away, the note leads nowhere. The first is a [[hard link]], and the second is a [[symbolic link]].`,
        compare(
          'Hard link=Two names, one file. Neither of them is the original.',
          'Symbolic link=A small file that contains a path.',
          links('notes|copy', 'inode 7', '0>0|1>0'),
          links('notes|shortcut', 'inode 7|“see: notes”', '0>0|1>1'),
        ),
      ),
      page(
        'Counting the names',
        `In the inode, there’s a counter: how many names does this file have?

As long as at least one name is left, the file lives. There’s no *first* name with special rights.`,
        walk(
          'Create=The file gets its first name. The counter is 1.|Second name=A hard link is added. The counter is 2.|Delete the first=Only a name is crossed out. The counter is 1. The file is still there.|Delete the second=The counter is 0. Now the space is released.',
          (i) =>
            note(
              'inode 7',
              [
                'Names: 1|Size: 12 KB',
                'Names: 2|Size: 12 KB',
                'Names: 1|Size: 12 KB',
                'Names: 0|Size: free',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why do we need both?',
        `Hard links are more robust. But they have two limits: they can’t lead to another disk, and usually not to a folder.

On your desktop, you mostly have the second kind, called *shortcut* or *alias*.`,
        python(
          `folders = {"home": ["lee"], "lee": ["texts"]}  # add "home" to lee

def walk(name, way):
    if name in way:
        # A search would never come to an end here.
        return "a circle at " + name
    for inside in folders.get(name, []):
        found = walk(inside, way + [name])
        if found:
            return found

print(walk("home", []) or "every search comes to an end")`,
          'Hang a folder into itself: add `"home"` to the list of `"lee"`.',
          '"lee": ["texts"] ~> "lee": ["texts", "home"]',
          'a circle',
        ),
      ),
      page(
        'A backup with a thousand copies',
        `Clever backup programs use hard links. Every day, there’s a new folder with *all* the files. But anything that hasn’t changed since yesterday is just a second name for yesterday’s file.

So you have thirty complete folders, and they take up hardly more space than one. And if you delete the oldest, nothing is missing from the others.`,
        links(
          'Monday: photo|Tuesday: photo|Monday: letter|Tuesday: letter',
          'photo|letter, old|letter, new',
          '0>0|1>0|2>1|3>2',
        ),
      ),
    ],
    [],
    ['', 'B has to lead to the same inode by itself, without asking for A’s name.'],
    [
      'A hard link leads to the file, and a symbolic link leads to a name.',
      'A hard link doesn’t depend on the other name. Both are equally real.',
    ],
    'It leads directly to the file.|It holds the file itself, not the name.|It asks for a name that’s gone.',
  ),
  lesson(
    [
      page(
        'The last guest',
        `A restaurant takes down its sign in the evening. New guests can’t find it anymore. But those who are still sitting inside finish their meal in peace. Only when the last one has left are the lights turned off.

If you delete a file, the kernel takes down the sign. That’s why the call isn’t called *delete* but [[unlink]].`,
        note('inode 7', 'Names: 0|Open: 1|Space: still taken'),
      ),
      page(
        'The disk that’s full of nothing',
        `An administrator deletes a log file of 50 GB because the disk is full. Afterward, it’s still full. And the file is nowhere to be seen.

It’s a classic, and it has robbed many people of their sleep. The cure is simple: restart the program, or empty the file and don’t delete it.`,
        python(
          `restarted = False  # try True
disk_says_used = 90  # GB
files_add_up_to = 20

if restarted:
    # It lets go of the deleted file.
    disk_says_used = 20
print("missing:", disk_says_used - files_add_up_to, "GB")`,
          'Restart the program that holds it: set `restarted` to `True`.',
          'restarted = False ~> restarted = True',
          'missing: 0',
        ),
      ),
    ],
    [
      page(
        'Useful on purpose',
        `Some programs do this deliberately. They create a temporary file, open it and delete it right away. Then they work with it.

There’s nothing to clean up, whatever happens. An error turned into a tool.`,
        story(
          'Create=A file with a name.|Open=The program has a number for it.|Delete=The name is gone. Nobody else can find the file.|Work=The program reads and writes as usual.|End=Whether it finishes or crashes, the kernel closes the number, and the space is free.',
        ),
      ),
      page(
        'Updating without interruption',
        `Your system updates a library while programs are using it. How does that work?

The new version is stored under a new name and then takes over the old one. Running programs still hold on to the old file, with no name. Whoever starts from now on gets the new one. When the last old program ends, the old version disappears by itself.`,
        links('Running programs|New programs', 'Old version, no name|New version', '0>0|1>1'),
      ),
    ],
    [],
    [
      'The name is gone. But is there still somebody holding on to the file itself?',
      'Two things keep a file alive: names and open descriptors. When is the last of them gone?',
    ],
    [
      'Deleting takes away a name. Whoever already has the file open doesn’t need one.',
      'The space is only free when no name and no open descriptor is left.',
    ],
  ),
  lesson(
    [
      page(
        'The business card',
        `On a business card, there’s room for perhaps four phone numbers. If you have a thousand, you write on it: *for all the others, see the list in room 12*.

An [[inode]] is such a card. It has a fixed size. The first few blocks are written directly on it. For more, there’s a reference to an [[indirect block]], and that’s full of addresses.`,
        links('Card: 1|Card: 2|Card: list', 'Block 80|Block 81|List with 1,024 more', '0>0|1>1|2>2'),
      ),
      page(
        'How far does it reach?',
        `Blocks are 4 KB. A card has 12 direct addresses, then one list, then a list of lists.

Each additional level multiplies the reach by a thousand and costs one more access.`,
        choose('direct|one list|a list of lists', [
          'With only {} addresses, a file can have **48 KB**.',
          'With {} in addition, it’s about **4 MB**.',
          'With {} in addition, it’s about **4 GB**.',
        ]),
      ),
    ],
    [
      page(
        'Why so crooked?',
        `Wouldn’t it be tidier to treat all blocks the same way? Always go through a list, for example.

When you design something, look at what’s *common*. The rare case may be a bit slower.`,
        python(
          `limit = 4  # blocks that fit without a list, try 1000
sizes = [1, 1, 2, 1, 3, 2, 1, 900, 1, 4]  # files on your disk

# Most files are tiny, so the short way is made for them.
short = [s for s in sizes if s <= limit]
print(round(100 * len(short) / len(sizes)), "% take the short way")`,
          'Look at large files as well: set `limit` to `1000`.',
          'limit = 4 ~> limit = 1000',
          '100 %',
        ),
      ),
      page(
        'A tree in disguise',
        `Look at the picture. A root, some leaves right below it, others one level deeper. It’s a tree, only a lopsided one.

You’ve seen the same structure with the [[page table]]: small tables that point to other tables, and only where they’re needed. File systems and memory management have solved the same problem in nearly the same way.`,
        branch('inode{block 1;block 2;list{block 3;block 4;block 5}}'),
      ),
    ],
    [],
    [
      '',
      'Four addresses fit directly into the inode. What’s the first size that doesn’t get by with four?',
    ],
    [
      'One block full of addresses makes room for a thousand more blocks.',
      'Small files get by without a detour. Only the fifth block needs the table.',
    ],
  ),
  lesson(
    [
      page(
        'Pages 20 to 180',
        `Your professor says: *read pages 20 to 180*. They don’t say: *read page 20, page 21, page 22…* For things in a row, a start and an end are enough.

A file system can do that, too: *from block 500 on, 160 blocks*. Such a piece is called an [[extent]].`,
        versus('Block by block: 500; 501; 502; and 157 more', 'As an extent: start 500; length 160'),
      ),
      page(
        'A movie in one line',
        `A movie has a million blocks. If the disk has enough space in one piece, a single entry is enough.

The more broken up it is, the smaller the advantage. In the worst case, each block needs its own entry again.`,
        dial(
          'Pieces',
          '1|10|*1000|1000000',
          (n) =>
            'With {} piece' +
            (n > 1 ? 's' : '') +
            ', the list takes up about **' +
            (n * 12 < 1000
              ? n * 12 + ' bytes'
              : n * 12 < 1e6
                ? fmt((n * 12) / 1000) + ' KB'
                : fmt((n * 12) / 1e6) + ' MB') +
            '**. Block by block, it’s 4 MB.',
        ),
      ),
    ],
    [
      page(
        'How do you get long runs?',
        `A file grows bit by bit. If the file system put each new block in the first free place, everything would be scattered soon.

Waiting pays off here. The more you know, the better you can plan. It’s called *delayed allocation*.`,
        compare(
          'At once=With each write, the next free block is taken. Files that grow at the same time end up mixed together.',
          'Wait a little=The kernel collects for a few seconds. Then it knows how much is coming and looks for a gap that fits.',
          strip('A|B|A|B|A|B|A|B'),
          strip('A|A|A|A|B|B|B|B'),
        ),
      ),
      page(
        'Do you have to defragment?',
        `In the past, people let their computer run overnight to put the pieces of their files back together. For a disk with an arm, that was worth it: fewer trips.

For an SSD, it’s pointless and even harmful, because all that moving wears it out. If anybody recommends it to you today, they mean well. But the advice is from another age.`,
        strip('A|B|A|C|B|A', [0, 2, 5]),
      ),
    ],
    [],
    [
      'A hundred blocks in a row. Do you have to write down a hundred numbers, or is there a shorter description?',
      'Count the unbroken runs in each layout, and don’t skip the short ones. Which layout has exactly two?',
    ],
    [
      'A run is described by two numbers, however long it is.',
      'Every gap starts a new run, and every run needs its own entry.',
    ],
  ),
  lesson(
    [
      page(
        'Coffee in a thermos',
        `The coffee machine is in the kitchen, and you’re at your desk. If you go for each cup, you’ll be on your feet all day. So you fill a thermos.

The kernel has a thermos for files: the [[page cache]]. Everything that’s been read stays in memory, in case somebody wants it again.`,
        lengths(
          'From memory:0.001|From an SSD:0.1|From an old disk:8',
          'ms',
          'A hit is about a hundred times faster than an SSD and thousands of times faster than an old disk.',
        ),
      ),
      page(
        'Where has my memory gone?',
        `You look at your computer: 16 GB of memory, and 15 of them are in use. But you’ve only opened a text editor!

On Linux, there are therefore two numbers: *free* and *available*. Look at the second one.`,
        compare(
          'It looks like this=Nearly everything is taken. You think about buying more.',
          'It’s really like this=Most of it is the page cache. It can be released at any moment, when a program needs space.',
          waffle('Used:94|Free:6'),
          waffle('Programs:25|Cache:69|Free:6'),
        ),
      ),
    ],
    [
      page(
        'Writing works that way, too',
        `When a program writes, it goes into the thermos first. The program continues at once. The kernel takes it to the disk later.

That’s fast, and it has a price you already know: what’s only in memory is lost in a power cut.`,
        story(
          'Write=The program writes. The page in the cache is now dirty.|Continue=The program thinks it’s done and goes on.|Later=A few seconds later, the kernel writes the page to the disk.|Clean=Memory and disk are the same again.',
        ),
      ),
      page(
        'How to measure honestly',
        `You test how fast your disk is. You read a file twice. The first time, it takes 2 seconds, and the second time 0.1.

The second time, you didn’t measure the disk. You measured your memory. If you want to know something about the disk, empty the cache beforehand or use a file that’s larger than your memory. Quite a few benchmarks on the internet have fallen into this trap.`,
        bars('First time|Second time', [2, 0.1], 'Seconds for the same file'),
      ),
    ],
    [
      page(
        'When somebody wants more than there is',
        `At some point, even the cache is full. Then old pages have to leave.

It’s all connected: the same memory, the same frames, the same rules for choosing a victim.`,
        python(
          `program = 6  # GB, try 2
total = 8

# Files get whatever is left, and give it back when needed.
print("for files:", total - program, "GB")`,
          'Give your program less: `2` GB.',
          'program = 6 ~> program = 2',
          'for files: 6',
        ),
      ),
    ],
    [
      '',
      'Write down which blocks are already in memory. A block that comes for the second time is a hit. You need the second hit.',
    ],
    [
      'After the first read, a block is in memory, and every further read is almost free.',
      'Whether it’s a hit depends on this very block, not on how many others are already there.',
    ],
    'It’s new, so it comes from the disk.|This one is new, too.|It’s been here before.|Another new one.|You’ve read it earlier.|By now, it’s the third time.',
  ),
  lesson(
    [
      page(
        'A new page in the binder',
        `You add a page to a binder. For that, you take an empty sheet from the drawer, write on it, put it in, and enter it in the table of contents.

Four steps for one page. When a file grows into a new block, exactly these four things happen.`,
        steps('Take a free block|Write the data into it|Enter it in the inode|Correct the size'),
      ),
      page(
        'Follow it on the disk',
        `File *log* has one block. You append a text, and it doesn’t fit in the first block anymore.

Look at how far apart these places are: a map at the front, inodes in the middle, data at the back.`,
        walk(
          'Map=In the map of free blocks, block 91 is marked as taken.|Data=The text is written into block 91.|Inode=The inode gets a second address: 91.|Size=The size changes from 4,000 to 5,200 bytes. Now everyone can see the new text.',
          (i) =>
            note(
              'File “log”',
              [
                'Size: 4,000|Blocks: 90|Map: 91 taken',
                'Size: 4,000|Blocks: 90|In 91: new text',
                'Size: 4,000|Blocks: 90, 91|In 91: new text',
                'Size: 5,200|Blocks: 90, 91|In 91: new text',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'And if there’s still room?',
        `Suppose the last block still has 1,000 bytes free, and you only append 200.

That’s the reason why small additions are often cheap, and every now and then one is more expensive.`,
        python(
          `adds = 10  # try 50
room = 40  # free bytes in the last block

# Only the full block sets everything else in motion.
print("new block:", "yes" if adds > room else "no")`,
          'Add more than fits: `50`.',
          'adds = 10 ~> adds = 50',
          'new block: yes',
        ),
      ),
      page(
        'Four writes, one power cut',
        `Look at the list again. Four changes in different places. The disk does them one after the other.

And if the power goes out after the second one? Or after the third? Then the map says one thing, and the inode says another. Which one’s right? This question is so important that the whole next unit is about it.`,
        strip('map|data|-|-', [2, 3], 'done|done|missing|missing'),
      ),
    ],
    [
      page(
        'Names, numbers and blocks',
        `You can now follow a file from its path to its last byte.

If you’re ever asked in an interview what happens when you open a file: that’s the answer.`,
        tiles(
          'Path=Leads from folder to folder to an **inode**.|Inode=Knows everything about the file, except its **name**.|Blocks=Contain the data. They’re found through **addresses or extents**.|Page cache=Makes sure that you don’t have to do it all **twice**.',
        ),
      ),
    ],
    [
      'If a file grows beyond its last block, someone needs a new block. And someone has to write down that it belongs to this file.',
      'For each part, ask whether an additional block changes it. The name was there before and stays the same.',
    ],
    [
      'A longer file means more than new bytes. The bookkeeping has to follow.',
      'Four things change, and one doesn’t. They’re in different places on the disk.',
    ],
  ),
]
