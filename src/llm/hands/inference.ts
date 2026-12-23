import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  361: [
    hands(
      'A pause, and then a stream',
      'The whole prompt is read in one go. After that, the words come one at a time. A longer prompt makes the pause longer, and the stream stays the same.',
      python(
        `prompt = 200  # tokens, try 8000
reply = 5

pause = prompt / 5  # reading is fast, many tokens at once
beat = 30  # milliseconds for each new word

time = pause
print("first word after", round(time), "ms")
for word in range(2, reply + 1):
    time += beat  # writing is one at a time
    print("word", word, "after", round(time), "ms")`,
        'Paste in a long document: `8000` tokens.',
        'prompt = 200 ~> prompt = 8000',
        'first word after 1600 ms',
      ),
    ),
    hands(
      'The first one comes for free',
      'Reading the prompt already gives you the first new token. Each further one needs a small step of its own.',
      lab('Ask for as many tokens as it takes to need exactly four extra steps.'),
    ),
  ],
  362: [
    hands(
      'Read the book again for each word?',
      'Without notes, every new word means reading everything from the start. With notes, only the newest word is new work.',
      python(
        `notes = False  # try True
words = 8

work = []
for n in range(1, words + 1):
    # Without notes: read all n words. With notes: only one.
    work.append(1 if notes else n)

chart(work, "Words processed at each step")
print("work:", sum(work))`,
        'Keep notes: set `notes` to `True`.',
        'notes = False ~> notes = True',
        'work: 8',
      ),
    ),
    hands(
      'What’s new at this step?',
      'Eight words are in the text. Compare how many of them have to be processed again.',
      lab('Do as little new work as possible, and still pay attention to all eight.'),
    ),
  ],
  363: [
    hands(
      'Every word leaves notes in every layer',
      'Two lists for each head, in each layer, for each word. Multiply it all, and a long chat takes up real space.',
      python(
        `tokens = 1024  # try 8192
layers, heads, size = 16, 8, 64
bytes_each = 4

# Two notes: one key and one value
numbers = 2 * layers * heads * size * tokens
cache = numbers * bytes_each / 1024 ** 2

print("numbers:", numbers)
print("cache:", cache, "MiB")
print("chats in 2 GiB:", int(2048 // cache))`,
        'Keep a longer chat of `8192` tokens.',
        'tokens = 1024 ~> tokens = 8192',
        'cache: 512.0 MiB',
      ),
    ),
    hands(
      'How long can the chat get?',
      'There are 64 MiB for the notes of a single chat. Every thousand words takes the same amount.',
      lab('Find the longest chat that still fits.'),
    ),
  ],
  364: [
    hands(
      'Share the notes',
      'Eight heads ask questions. They don’t all need their own notes, though. Heads in the same group read from the same page.',
      python(
        `heads = 8
groups = 8  # sets of notes, try 2

rows = []
for h in range(heads):
    group = h * groups // heads  # who reads which page?
    rows.append(["head " + str(h), "->", "notes " + str(group)])
grid(rows, "Who reads what")

# The questions stay, only the notes get fewer.
print("cache:", 100 * groups // heads, "%")`,
        'Use `2` groups.',
        'groups = 8 ~> groups = 2',
        'cache: 25 %',
      ),
    ),
    hands(
      'A quarter of the space',
      'All eight heads keep asking. You choose how many sets of notes there are.',
      lab('Shrink the cache to exactly a quarter.'),
    ),
  ],
  365: [
    hands(
      'The table that waits for the slowest',
      'Three replies are written together. When a short one is done, its seat stays empty until the longest is finished.',
      python(
        `refill = False  # try True
replies = [2, 6, 3]  # words each reply needs
waiting = [4, 3, 1, 2]

seats = [[] for _ in replies]
left = list(replies)
for step in range(6):
    for s in range(3):
        if left[s] == 0 and refill and waiting:
            left[s] = waiting.pop(0)  # the next guest sits down
        seats[s].append("green" if left[s] else "gray")
        left[s] = max(0, left[s] - 1)

grid(seats, "One row for each seat, gray is empty")
print("empty seats:", sum(row.count("gray") for row in seats))`,
        'Fill empty seats at once: set `refill` to `True`.',
        'refill = False ~> refill = True',
        'empty seats: 0',
      ),
    ),
    hands(
      'Two ways to run a restaurant',
      'Either everyone leaves together, or each free chair is filled right away. The timeline shows the difference.',
      lab('Fill every free place before the longest request is done.'),
    ),
  ],
  366: [
    hands(
      'Fewer bits, coarser numbers',
      'Store a rough mark instead of the exact number. Eight bits give you a fine ruler with 255 marks. With fewer bits, the marks move apart and small weights lose their detail.',
      python(
        `weights = [0.82, -0.41, 0.05, -0.97]
bits = 8  # try 4 and 2

marks = 2 ** (bits - 1) - 1        # on each side of 0
step = max(abs(w) for w in weights) / marks

stored = [round(w / step) for w in weights]
back = [round(s * step, 3) for s in stored]

print("marks on each side:", marks)
print("stored:", stored)
print("back:  ", back)
if 0 in stored:
    print("One weight is gone.")`,
        'With `4` bits there are only 7 marks on each side.',
        'bits = 8  ~> bits = 4',
        'One weight is gone.',
      ),
    ),
    hands(
      'Choose the marks on the ruler',
      'A weight of 1.2 has to land on the nearest mark. Finer marks cost more bits and leave a smaller error.',
      lab('Get as close to 1.2 as you can.'),
    ),
  ],
  367: [
    hands(
      'Weights times bits, divided by eight',
      'Take the number of weights and multiply it by the size of each. Eight bits make a byte, so half the bits means half the space.',
      python(
        `billions = 8  # weights in the model
bits = 16  # for each of them, try 4
laptop = 16  # GB, and the system needs some of it

size = billions * bits / 8
print(size, "GB")

chart({str(b) + " bits": billions * b / 8 for b in (32, 16, 8, 4)},
      "Gigabytes for each precision")
# Leave room for the notes and everything else.
print("fits" if size <= laptop - 6 else "too large")`,
        'Store each weight in `4` bits.',
        'bits = 16 ~> bits = 4',
        '4.0 GB',
      ),
    ),
    hands(
      'Eight gigabytes, three of them taken',
      'The more bits, the better the answers. But the system and the notes need their space as well.',
      lab('Choose the highest precision that fits.'),
    ),
  ],
  368: [
    hands(
      'Who may come in?',
      'Every guest needs a place for the notes, up to the longest length they may reach. The door closes when the room is full.',
      python(
        `free = 160  # MiB for notes
most = 4000  # longest chat you allow, try 1000
per_thousand = 16  # MiB

guests = ["Ann", "Ben", "Cy", "Dee", "Eli"]
inside = []
for name in guests:
    need = most / 1000 * per_thousand
    if need <= free:
        free -= need  # reserved, even if it isn't used yet
        inside.append(name)
        print(name, "comes in,", free, "left")
    else:
        print(name, "has to wait")
print("inside:", len(inside))`,
        'Reserve less: set `most` to `1000`.',
        'most = 4000 ~> most = 1000',
        'inside: 5',
      ),
    ),
    hands(
      'Fill the room, safely',
      'Each request gets its full space from the start. One too many, and everything stops.',
      lab('Let in as many as possible within 512 MiB.'),
    ),
  ],
} as Record<number, [Page, Page]>
