import { hands, lab, type Page } from '../../read/model.ts'
import { python, shell } from '../../run/model.ts'

export default {
  513: [
    hands(
      'A folder is a list of names',
      'A folder only knows a name and a number. Everything else, like the size or the owner, is stored under that number.',
      python(
        `folder = {"draft.txt": 42, "cat.png": 17}  # try "final.txt"
files = {
    42: {"size": 120, "owner": "ann"},
    17: {"size": 9000, "owner": "ben"},
}

for name, number in folder.items():
    # The name isn't part of the file.
    print(name, "-> number", number, files[number])`,
        'Give it a new name: put `"final.txt"` in the place of `"draft.txt"`.',
        'folder = {"draft.txt": 42 ~> folder = {"final.txt": 42',
        'final.txt -> number 42',
      ),
    ),
    hands(
      'Look for number 42',
      'The folder has four rows. Go through them and read the number next to each name.',
      lab('Find the name that belongs to number 42.'),
    ),
  ],
  514: [
    hands(
      'From folder to folder',
      'The system can’t jump to `/home/lee/report`. It opens one folder after another and looks for the next name in each.',
      python(
        `disk = {
    "/": {"home": "A", "etc": "B"},
    "A": {"lee": "C", "kim": "D"},
    "C": {"report": "the file!"},
}
path = "/home/lee/report"  # try /home/leo/report

at = "/"
for name in path.strip("/").split("/"):
    # One look in one folder for each part of the path
    if name not in disk[at]:
        print("no", name, "in", at)
        break
    at = disk[at][name]
    print(name, "->", at)`,
        'Look for a folder that isn’t there: `/home/leo/report`.',
        'path = "/home/lee/report" ~> path = "/home/leo/report"',
        'no leo',
      ),
    ),
    hands(
      'One dot, two dots',
      'A path may also go back up. Two dots mean “one folder back”, and a single dot means “stay here”.',
      shell(
        `cd /home/lee/texts
pwd

cd ../photos  # try ../..
pwd`,
        'Go back twice: `cd ../..`.',
        'cd ../photos ~> cd ../..',
        '/^/home$/',
        `/home/lee/texts/
/home/lee/photos/`,
      ),
    ),
  ],
  515: [
    hands(
      'Two names or a signpost',
      'A second name leads to the same file. A signpost only holds the name of another one. If that name is gone, it points to nothing.',
      shell(
        `ln -s note.txt b.txt  # try it without -s

rm note.txt
# Is there still a way to the text?
cat b.txt`,
        'Make it a real second name: `ln note.txt b.txt`.',
        'ln -s note.txt b.txt ~> ln note.txt b.txt',
        'buy milk',
        'note.txt=buy milk',
      ),
    ),
    hands(
      'A and B, and then A is gone',
      'B can be a second name, a signpost or a copy. Remove A and see what’s left of B.',
      lab('Keep B connected to the same file, even without A.'),
    ),
  ],
  516: [
    hands(
      'Gone, but still being read',
      'Deleting only removes the name. The file itself goes away when nobody has it open anymore either.',
      python(
        `is_open = True  # try False
names = ["film.mp4"]

names.remove("film.mp4")  # delete it
print("names left:", len(names))

if not names and not is_open:
    # No name and no reader: now it really goes away.
    print("free again: 500 MB")
else:
    print("the player keeps on reading, 500 MB still in use")`,
        'Close it: set `is_open` to `False`.',
        'is_open = True ~> is_open = False',
        'free again: 500 MB',
      ),
    ),
    hands(
      'When can it go?',
      'A file is opened, deleted, read once more and closed. Follow the events one after another.',
      lab('Stop when the space can be used again for the first time.'),
    ),
  ],
  517: [
    hands(
      'A few direct ones, then a list',
      'The first four addresses are right in the file’s record. For larger files, one more address leads to a whole block full of addresses.',
      python(
        `block = 2  # try 7
direct = [50, 51, 52, 53]
list_block = [80, 81, 82, 83, 84]  # lies on the disk, too

if block < len(direct):
    place, trips = direct[block], 1
else:
    # First fetch the list, and then the block itself.
    place, trips = list_block[block - len(direct)], 2

print("block", block, "is at", place)
print("trips to the disk:", trips)`,
        'Read block `7`.',
        'block = 2 ~> block = 7',
        'trips to the disk: 2',
      ),
    ),
    hands(
      'When does it need the list?',
      'The file grows block by block. At some point, the direct addresses run out.',
      lab('Find the first size that needs the extra list.'),
    ),
  ],
  518: [
    hands(
      '“From here, a hundred”',
      'If a file lies in one piece, you don’t need a list of all its blocks. The start and the length are enough.',
      python(
        `blocks = [7, 8, 9, 10, 11, 12]  # try [7, 8, 9, 30, 31, 12]

pieces = []
for b in blocks:
    # Does it follow right after the last one?
    if pieces and b == sum(pieces[-1]):
        pieces[-1][1] += 1
    else:
        pieces.append([b, 1])

for start, length in pieces:
    print("from", start, "on:", length)
print("pieces:", len(pieces))`,
        'Tear it apart: use `[7, 8, 9, 30, 31, 12]`.',
        'blocks = [7, 8, 9, 10, 11, 12] ~> blocks = [7, 8, 9, 30, 31, 12]',
        'pieces: 3',
      ),
    ),
    hands(
      'How many pieces is that?',
      'Three files on the same disk. Look for the places where a run of blocks breaks off.',
      lab('Choose the file that consists of exactly two pieces.'),
    ),
  ],
  519: [
    hands(
      'The second time, it’s already there',
      'What was read once stays in memory, as long as there’s room. You notice it when something starts faster the second time.',
      python(
        `room = 2  # try 3
reads = ["a", "b", "c", "a", "b", "c"]

memory, trips = [], 0
row = []
for block in reads:
    if block in memory:
        memory.remove(block)
        row.append("green")
    else:
        trips += 1  # off to the disk
        row.append("orange")
        if len(memory) == room:
            memory.pop(0)
    memory.append(block)

grid([reads, row], "Green came from memory")
print("from the disk:", trips)`,
        'Make room for `3` blocks.',
        'room = 2 ~> room = 3',
        'from the disk: 3',
      ),
    ),
    hands(
      'The second hit',
      'Read on, one after another, and watch where each block comes from.',
      lab('Stop when a block comes from memory for the second time.'),
    ),
  ],
  520: [
    hands(
      'One more line, four changes',
      'You add a line to a file, and it doesn’t fit into the last block. Then a lot more changes than just the text.',
      python(
        `adds = 200  # bytes, try 20
block_size = 100
size = 60

changed = ["the text", "size and time"]
room = block_size - size
if adds > room:
    # A new block, and somebody has to write that down.
    changed.append("which blocks belong to the file")
    changed.append("which blocks are still free")

for what in changed:
    print("-", what)
print("changed:", len(changed))`,
        'Add only `20` bytes.',
        'adds = 200 ~> adds = 20',
        'changed: 2',
      ),
    ),
    hands(
      'Watch the size',
      'The file grows byte by byte, but the disk hands out whole blocks. A small shell script shows both.',
      shell(
        `stat -c 'size %s' note.txt
echo "two words" >> note.txt  # two arrows add to the end

# The number stays the same, it's still the same file.
stat -c 'size %s, number %i' note.txt
cat note.txt`,
        'Write a longer text: add `and three more words`.',
        '"two words" ~> "two words and three more words"',
        'size 40',
        'note.txt=buy milk',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
