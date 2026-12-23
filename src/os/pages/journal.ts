import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  labels,
  lengths,
  lesson,
  lines,
  links,
  note,
  page,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const journal = [
  lesson(
    [
      page(
        'The letter in the mailbox',
        `You drop a letter in the mailbox. Has it been *sent*? You’d say so. Has it *arrived*? No. In between, a lot can happen.

With *Save*, it’s similar. The word appears quickly, and still the data is often only in memory. We say that it’s [[durable]] only when it would survive a power cut.`,
        steps('In the program|In the kernel’s memory|In the disk’s memory|On the disk'),
      ),
      page(
        'Four stations',
        `Data comes through four places on its way, and each one survives a little more than the one before.

Even the disk has a small, fast memory of its own. It reports *done* as soon as the data’s there, though it isn’t really stored yet.`,
        labels(
          'row',
          'Program=A crash of the program, and everything’s gone.|Kernel=Survives a crash of the program. Lost if the computer stops.|Disk’s memory=Nearly there. Lost in a power cut, unless the disk has its own battery.|Flash or platter=Survives everything, except the end of the disk.',
        ),
      ),
    ],
    [
      page(
        'One call makes sure',
        `If something really matters, a program can call [[fsync]]: *don’t come back until it’s on the disk*. It takes longer, since now you’re waiting for the slowest one.

So the question isn’t *which one’s right?* It’s: how bad would it be to lose the last few seconds?`,
        lengths(
          'write only:0.002|with fsync, SSD:1|with fsync, disk:10',
          'ms',
          'Writing without waiting is hundreds of times faster. That’s why it’s so tempting.',
        ),
      ),
      page(
        'Who should wait?',
        `Not every program has to be so careful. Which of these needs an [[fsync]]?

A bank that says *transfer complete* has made a promise. And a promise has to survive a power cut.`,
        tiles(
          'A money transfer=**Yes**, before the customer sees “complete”.|A video being converted=**No.** If the power goes out, you start again.|A text you’re writing=**Now and then.** Every few seconds is a good compromise.',
        ),
      ),
    ],
    [],
    [
      '',
      'The disk has a small memory of its own that needs power. At which stage is the data beyond even that?',
    ],
    [
      'Each step protects against a bit more: first against a crash of the program, then against a power cut.',
      'An answer of *received* isn’t the same as *stored for good*.',
    ],
    'If the editor crashes, it’s gone.|It survives the editor, but not a power cut.|It’s on the disk and survives both.',
  ),
  lesson(
    [
      page(
        'Interrupted in the middle of moving',
        `You’re moving house. The old address has been canceled, but the new one isn’t registered yet. Right at that moment, the phone goes dead. Where do you live now?

Changing a file means changing several places on the disk. If the power goes out in between, they no longer fit together. If they always do, we speak of [[crash consistency]].`,
        strip('map: yes|pointer: no|data: yes', [1]),
      ),
      page(
        'Why can’t it be done in one go?',
        `A disk writes one block completely or not at all. That’s usually guaranteed. But the map, the inode and the data are in *three* blocks.

You could wait after each one to make sure of the order. But then every little write would take three trips.`,
        python(
          `in_order = False  # try True
writes = ["text", "taken", "belongs"]

if in_order:
    # None, the first one, the first two, or all of them
    states = len(writes) + 1
else:
    states = 2 ** len(writes)  # any mix of them
print(states, "states after a crash")`,
          'Force the order: set `in_order` to `True`.',
          'in_order = False ~> in_order = True',
          '4 states',
        ),
      ),
    ],
    [
      page(
        'Which half is the worst?',
        `Two of the three writes made it. Compare what can happen.

Wasted space is annoying. A mix-up is a disaster, since it often shows up only weeks later.`,
        compare(
          'Marked as taken, but no pointer=The block belongs to nobody. A bit of space is lost, and nothing else happens.',
          'A pointer, but not marked as taken=The next file gets the same block. Now two files write to the same place, and both are ruined.',
          links('File A', 'Block 90|Block 91 (taken)', '0>0'),
          links('File A|File B', 'Block 90|Block 91', '0>1|1>1'),
        ),
      ),
      page(
        'Three ways out',
        `What can be done? People have tried three things in the past fifty years.

Clean up afterward: check everything after a crash and repair it. Write it down first: keep a diary of what you’re about to do. Or never overwrite: always write new versions and switch over at the end. We’ll look at the first two in detail.`,
        versus('Afterward: Check everything; Repair', 'Beforehand: Write it down; Then do it'),
      ),
    ],
    [],
    [
      '',
      'For a reachable block that’s also considered free, one entry has to be there and another one missing. Which is which?',
    ],
    [
      'Each possible half has its own kind of damage. Some of it is harmless, and some isn’t.',
      'The pointer without the map is the dangerous half, because the block will be given away again.',
    ],
    'The text exists, but no file leads to it.|It’s marked as taken, though nobody uses it.|The map says free, so it’ll be given out again.',
  ),
  lesson(
    [
      page(
        'Taking stock',
        `Once a year, a store closes and counts everything. According to the list, there should be twelve lamps. On the shelf, there are eleven. So one of the two is wrong.

A file system can do this as well. After a crash, a [[consistency check]] goes through all the files and compares them with the map. On Unix, the program is called *fsck*.`,
        table('Block,Map says,Files say/90,taken,used/91,free,used/92,taken,unused/93,free,free'),
      ),
      page(
        'Two kinds of disagreement',
        `Look at the table. In two lines, the map and the files say different things.

For the check, the files are right. It rebuilds the map from what it finds.`,
        tiles(
          '91: used, but marked as free=Dangerous. Mark it as **taken** right away, before somebody else gets it.|92: marked as taken, but unused=Harmless. Mark it as **free**, and you’ve won back some space.',
        ),
      ),
    ],
    [
      page(
        'It can’t work miracles',
        `The check makes sure that everything fits together again. Does that mean your text is back?

*Consistent* doesn’t mean *correct*. It only means: there’s no contradiction.`,
        python(
          `text = "%#x!"  # garbage from before, try "hello"
belongs, taken = True, True

# Only the notes are compared. Nobody looks at the text.
print("check:", "all good" if belongs == taken else "problem")
print("file:", text)`,
          'Let the text arrive, too: set `text` to `"hello"`.',
          'text = "%#x!" ~> text = "hello"',
          'file: hello',
        ),
      ),
      page(
        'It gets slower and slower',
        `In 1980, a disk had 100 MB, and a check took two minutes. Today, a server may have a hundred terabytes. The check would have to read every inode and every list.

A hundred terabytes would mean more than a day in which nobody can work, after every power cut. We need something better.`,
        dial(
          'Disk in TB',
          '0.1|*1|20|100',
          (n) =>
            'If the check manages 1 GB of disk per second, {} TB take **' +
            (n * 1000 < 3600 ? fmt((n * 1000) / 60) + ' minutes' : fmt((n * 1000) / 3600) + ' hours') +
            '**.',
        ),
      ),
    ],
    [],
    [
      'The checker has made its own list of all the blocks that files really use. What does it make sense to compare it with?',
      'Go block by block: does the map say the same as the files? Mark the ones where it doesn’t.',
    ],
    [
      'The same fact is written down in two places. If they disagree, something went wrong.',
      'The two mistakes are opposite: one is used and marked as free, the other is unused and marked as taken.',
    ],
  ),
  lesson(
    [
      page(
        'Write it down first',
        `You want to rearrange your kitchen, and you know you’ll be interrupted. So you write on a note: *plates to the left, glasses to the right*. If you’re interrupted, you read the note and know what’s still to be done.

File systems do that with a [[journal]]. Before anything changes in its real place, the entire plan is written down.`,
        note('Journal', 'Map: 91 taken|Inode: pointer to 91|Size: 5,200|Complete: yes'),
      ),
      page(
        'Four steps',
        `Each step begins only when the one before is safely on the disk.

The [[commit mark]] is the decisive moment. Before it, nothing has happened. After it, everything has, even if the work isn’t done yet.`,
        story(
          'Plan=All the changes are written to the journal.|Commit=A small mark says: this plan is complete.|Checkpoint=The changes are copied to their real places.|Clear=The entry isn’t needed anymore. Its space can be used again.',
        ),
      ),
    ],
    [
      page(
        'Pull the plug',
        `Pull out the plug at any moment you like. What does the computer find when it starts again?

There’s no moment at which it wouldn’t know what to do. That’s the entire magic.`,
        choose('during the plan|after the commit|during the copying', [
          'The power fails {}. There’s no mark. **The plan is thrown away**, and the old state is intact.',
          'The power fails {}. The plan is complete. **It’s carried out now.**',
          'The power fails {}. Some of it is done. **It’s carried out once more**, from the start.',
        ]),
      ),
      page(
        'Doesn’t that cost twice as much?',
        `Everything’s written twice, once into the journal and once in its real place. It’s true, and it’s less bad than it sounds.

Only the bookkeeping goes into the journal by default, not your movie. It’s small. Besides, the journal is written in one piece, front to back, and disks love that. Several changes can also share one commit.`,
        table(
          'Mode,In the journal,After a crash/Everything,data and records,both are right/Default,only records,structure is right/None,nothing,check everything',
        ),
      ),
    ],
    [
      page(
        'You’ve been using it all along',
        `Nearly every file system you’ll meet has something like this. NTFS on Windows, ext4 on Linux. Databases call it a *write-ahead log*.

If you know the rule *first write down, then do*, you’ll recognize it everywhere.`,
        python(
          `diary_mb = 128  # try 0
disk_gb = 1000

# Read only the diary, or check the whole disk
look_at = diary_mb if diary_mb else disk_gb * 1000
print("ready after", look_at / 200, "s")`,
          'Go without a diary: set `diary_mb` to `0`.',
          'diary_mb = 128 ~> diary_mb = 0',
          '5000.0 s',
        ),
      ),
    ],
    [
      '',
      'The original places may only be touched when the plan is safe. And the plan may only be thrown away when the original places are safe.',
    ],
    [
      'First the plan, then the promise, then the work. In this order, no crash can do any harm.',
      'At every moment, there’s at least one complete version on the disk.',
    ],
    'First you say what you’re about to do.|Now the plan is complete.|Only now are the originals touched.|It’s done, so the note can go.',
  ),
  lesson(
    [
      page(
        'The signature',
        `There’s a contract on the table. All the pages have been filled in, but it isn’t signed. Is it valid? No. And if it’s signed, but the furniture hasn’t been delivered yet? Then it’s valid, and somebody has to deliver.

The [[commit mark]] is the signature. After a crash, the system looks only for that.`,
        branch('Signed?{yes~Carry it out;no~Throw it away}'),
      ),
      page(
        'Read the diary',
        `The computer starts again and finds three entries in the [[journal]].

This is called [[replay]]. It’s surprisingly simple, because the difficult decision has already been made.`,
        walk(
          'Entry 41=Complete, with a mark. The changes are carried out again.|Entry 42=Complete, with a mark. Carried out again, too.|Entry 43=No mark. The power must have failed here. It’s ignored.|Done=The journal is empty, and the file system is ready.',
          (i) =>
            note(
              'Journal',
              [
                '41: mark ✓, replay|42: mark ✓|43: no mark',
                '41: done|42: mark ✓, replay|43: no mark',
                '41: done|42: done|43: ignored',
                '41: done|42: done|43: ignored',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What about entry 43?',
        `Somebody saved a file, and the change wasn’t recorded in time. It’s lost.

That’s an honest deal. *All or nothing* is worth more than *a bit of everything*.`,
        python(
          `answered = False  # did the program hear "saved"? try True
in_diary = False

if answered and not in_diary:
    # That's why the answer only comes after "done".
    print("broken promise")
else:
    print("fine, nobody was told it was saved")`,
          'Let the program hear back: set `answered` to `True`.',
          'answered = False ~> answered = True',
          'broken promise',
        ),
      ),
      page(
        'How do you know the mark is real?',
        `The commit mark is a write, too. What if it reaches the disk before the plan it belongs to? Then half a plan would be signed.

So the system waits until the plan is safely written before it sends the mark. Newer ones do it more cleverly: the mark contains a *checksum* of the plan. If it doesn’t match, the signature isn’t valid.`,
        steps('Write the plan|Wait|Write the mark|Wait|Report: done'),
      ),
    ],
    [],
    [
      '',
      'A new version is guaranteed as soon as the journal has all of it, with the mark. How many writes does that take?',
    ],
    [
      'The mark decides alone. How much of the work was already done doesn’t matter.',
      'The promise is made with the commit, not when the last block has been copied.',
    ],
    'The plan is complete, so it counts.|Copying the first half again does no harm.|Nobody ever said that it was complete.|Only half a plan. Nobody can work with that.',
  ),
  lesson(
    [
      page(
        'Close the window',
        `*Close the window.* If you hear it twice, nothing bad happens. The window is closed. *Turn the key once more.* If you hear that twice, the key may break off.

Some instructions can be repeated without harm. They’re called [[idempotent]]. For a [[journal]], that’s exactly what’s needed, since the power can fail during the cleanup, too.`,
        versus(
          'Safe to repeat: Close the window; Set the clock to 8',
          'Not safe: Turn the key again; One hour forward',
        ),
      ),
      page(
        'Two diaries',
        `There are two ways to write down the same change: size from 100 to 120.

Both are the same length. Only one of them can cope with a second power cut.`,
        compare(
          '“Add 20”=First replay: 120. Second replay: **140**. Wrong.',
          '“Set it to 120”=First replay: 120. Second replay: **120**. Right.',
          lines('Size:100 120 140 160', 'Replays', 'Bytes'),
          lines('Size:100 120 120 120', 'Replays', 'Bytes'),
        ),
      ),
    ],
    [
      page(
        'A crash within the crash',
        `The computer starts, begins with the replay, and the power fails again. And again.

Nobody has to remember how far they got. *Start again from the beginning* is always right.`,
        story(
          'First start=Three of five changes are carried out. Then darkness.|Second start=It starts again at the first. Changes 1 to 3 are made a second time. Then darkness.|Third start=From the beginning once more, and this time to the end. Everything’s right.',
        ),
      ),
      page(
        'You need this everywhere',
        `A website sends an order, and the answer gets lost. The browser sends it again. Did you just buy two washing machines?

In the course on distributed systems, this is one of the main characters. A good idea is at home in many places.`,
        python(
          `check = False  # try True
clicks = ["order 7", "order 7"]  # you clicked twice

known, sent = set(), 0
for order in clicks:
    if check and order in known:
        continue  # had that one already
    known.add(order)
    sent += 1
print("shoes sent:", sent)`,
          'Give the order a number: set `check` to `True`.',
          'check = False ~> check = True',
          'shoes sent: 1',
        ),
      ),
    ],
    [],
    [
      '',
      'The first time, 3 has to become 4, and the second time, it has to stay a 4. Which of the actions does that?',
    ],
    [
      'It’s harmless to repeat something if it says what should be true, and not what should be added.',
      'If you write down the result, you can carry it out as often as you like.',
    ],
    'Afterward it’s 12, no matter how often.|The same letters in the same place.|Twice gives 24.|Then it says “catcat”.',
  ),
  lesson(
    [
      page(
        'Don’t paint over the original',
        `You want to improve a letter, and it’s important that there’s *always* a complete version. So you don’t scribble on the original. You write a new one next to it, check it, and then swap them.

For files, it’s the same trick. If a program overwrites the old file directly and crashes in the middle, both versions are gone.`,
        compare(
          'Overwrite=In the middle of it, the file is half old and half new. If it crashes now, nothing is left.',
          'Swap=The old one stays intact until the new one is ready.',
          strip('new|new|old|old', [1, 2]),
          strip('old|old|old|old|new|new|new|new', [4, 5, 6, 7]),
        ),
      ),
      page(
        'The swap in one step',
        `The last step has to be indivisible. There must be no moment without a file. For that, there’s the [[atomic rename]].

Whoever opens the file gets either the old one or the new one. Never half of each, and never nothing.`,
        walk(
          'Before=The name leads to the old version. The new one has a temporary name.|Rename=The name now leads to the new version, in a single step.|After=The old version has no name anymore and is cleared away.',
          (i) =>
            links(
              ['config|config.tmp', 'config', 'config'][i],
              'Old version|New version',
              ['0>0|1>1', '0>1', '0>1'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The order on the disk',
        `Now the power cut comes into play. The disk likes to rearrange things. What if it stores the rename *before* the new content?

This isn’t a made-up story. Around 2009, many people lost their settings like this after a crash.`,
        python(
          `text_first = False  # try True

on_disk = ["new name"]  # small, so it arrives early
if text_first:
    on_disk = ["the text"] + on_disk
# The crash comes before the rest arrives.
print("you find:", "the new text" if "the text" in on_disk
      else "an empty file")`,
          'Save the text first: set `text_first` to `True`.',
          'text_first = False ~> text_first = True',
          'the new text',
        ),
      ),
      page(
        'The full recipe',
        `For something important, you need four steps, and a check after each one. It’s tedious, and that’s why it’s often forgotten.

If you can, let others do it. A small database such as SQLite has all of this built in, and it’s been tested with many thousands of simulated power cuts.`,
        code(
          'with open("config.tmp", "w") as f:\n    f.write(new)\n    f.flush()\n    os.fsync(f.fileno())\nos.replace("config.tmp", "config")\nsync_dir(".")      # the list of names',
          [3, 4, 5],
          'Content, name, list of names',
        ),
      ),
    ],
    [],
    [
      'A rename is a single step for everyone who’s *looking*. But is the change already on the disk?',
      'First the content has to be safe. Then the name is switched. And last, the list with the names has to be safe as well.',
    ],
    [
      '*Nobody sees anything half done* and *it survives a power cut* are two different promises.',
      'If the new content is safe before the name points to it, there’s a complete file at every moment.',
    ],
  ),
  lesson(
    [
      page(
        'The worst moment',
        `You’ve written down everything, you’ve signed it, and you’re just carrying the furniture. The sofa is in the new apartment, the table still in the old one. Then the lights go out.

It looks like chaos. But your list is complete, and it’s signed. You only have to go through it once more from the top.`,
        links('Sofa|Table', 'New apartment|Old apartment', '0>0|1>1'),
      ),
      page(
        'Go through every moment',
        `Two blocks, A and B, are to get new contents. Move the power cut through time.

There’s not a single position in which you’re left with a mixture.`,
        choose(
          '1|2|3|4',
          [
            'The power fails after step {}: the plan is written, but there’s no mark. Afterward: **old and old**.',
            'The power fails after step {}: the mark is there. Afterward: **new and new**.',
            'The power fails after step {}: A is new, B is old. After the replay: **new and new**.',
            'The power fails after step {}: both are new. The replay changes nothing. **New and new.**',
          ],
          (i) =>
            strip(['plan|-|-|-', 'plan|mark|-|-', 'plan|mark|A|-', 'plan|mark|A|B'][i], [i], '1|2|3|4'),
        ),
      ),
    ],
    [
      page(
        'When may the plan be thrown away?',
        `The journal has limited space. At some point, old entries have to go. When’s the right time?

Remember the main rule of this unit: at every moment, there has to be at least one complete version.`,
        python(
          `planned = {"A", "B"}
safe = {"A"}  # really on the disk, try {"A", "B"}

# As long as one is missing, the plan is all you have.
missing = planned - safe
print("you can throw it away" if not missing
      else "keep it, still missing: " + ", ".join(missing))`,
          'Wait until both are there: use `{"A", "B"}`.',
          'safe = {"A"} ~> safe = {"A", "B"}',
          'you can throw it away',
        ),
      ),
      page(
        'Another way: never overwrite',
        `Some newer file systems, such as ZFS, Btrfs and APFS, do without overwriting altogether. Every change goes to a new place. At the end, a single pointer at the very top is switched.

It’s the swap from the last lesson, applied to the entire disk. As a bonus, you get snapshots: if you keep the old pointer, you’ve got the state from yesterday.`,
        branch('Top{Old tree{A;B};New tree{A new;B}}'),
      ),
    ],
    [
      page(
        'What’s left when the lights go out',
        `You now know what’s behind the word *saved*, and why it’s worth asking.

A crash isn’t a rare exception that you may forget about. It’s a state that good systems plan for.`,
        tiles(
          'Is it on the disk?=Only after **fsync**.|Does it fit together?=Thanks to the **journal**.|Can I repeat it?=If it says the **result** and not the change.|Can anyone see something half done?=Not with an **atomic rename**.',
        ),
      ),
    ],
    [
      'The transaction is complete in the journal. Only the copying was interrupted. What’s still there, undamaged?',
      'In one of the three moments, one block is new and the other is old. Is there also a complete plan at that point?',
    ],
    [
      'The originals may be half finished as long as a complete plan exists.',
      'After the commit, any mixed state can be turned into the new one by a replay.',
    ],
  ),
]
