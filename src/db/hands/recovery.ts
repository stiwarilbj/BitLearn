import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1009: [
    hands(
      'Only what’s finished counts',
      'The power goes out. Whatever was only in memory is gone. The question is whether the change had been committed before that.',
      python(
        `committed = False  # before the power went out, try True
disk = 5  # teas
log = [("tea", -2)]
if committed:
    log.append("commit")

memory = disk - 2
print("just before, memory says", memory)
memory = None  # the power goes out

# On restart, the database reads its log.
if "commit" in log:
    disk += log[0][1]
    print("the change was finished, so do it again")
else:
    print("the change was never finished, so forget it")
print("after the restart:", disk)`,
        'Commit before the power goes out: `committed = True`.',
        'committed = False ~> committed = True',
        'after the restart: 3',
      ),
    ),
    hands(
      'Crash after the first line',
      'A has written something, but not committed it. So after the restart, everything is as it was before.',
      lab('Crash after record 1 and restore from the start, up to the latest state.'),
    ),
  ],
  1010: [
    hands(
      'Write it in the diary first',
      'If the power goes out between two steps, the order decides. With the page first, there’s a new number and nobody knows why. With the log first, you can sort it out.',
      python(
        `log_first = False  # try True
disk, log = {"tea": 5}, []

steps = ["log", "page"] if log_first else ["page", "log"]
for step in steps[:1]:  # the power goes out after the first one
    if step == "log":
        log.append("A changes tea from 5 to 3")
    else:
        disk["tea"] = 3

print("on the page:", disk["tea"])
print("in the log:", log[0] if log else "nothing")
if log:
    print("you can finish it, or undo it")
else:
    print("where does this 3 come from? Nobody knows")`,
        'Write the log first: set `log_first` to `True`.',
        'log_first = False ~> log_first = True',
        'you can finish it',
      ),
    ),
    hands(
      'One change to repeat',
      'A was committed right before the crash. That’s enough to bring the change back.',
      lab('Crash after record 2, restore from the start and repeat exactly one change.'),
    ),
  ],
  1011: [
    hands(
      'Who made it to the end?',
      'The log says who has changed what, and who has finished. Whoever didn’t finish doesn’t count, even if the change is in there.',
      python(
        `log = [("A", -2), ("A", "commit"), ("B", -1),
       ("C", 3), ("C", "commit")]  # try adding ("B", "commit")

finished = {who for who, what in log if what == "commit"}
print("finished:", ", ".join(sorted(finished)))

stock = 5
for who, what in log:
    if what == "commit":
        continue
    if who in finished:
        stock += what
        print("repeat", who, what, "->", stock)
    else:
        # It never happened, as far as anyone is concerned.
        print("skip", who, what)

print("stock:", stock)`,
        'Let B finish as well: add `("B", "commit")`.',
        '("C", "commit")]  # try ~> ("C", "commit"), ("B", "commit")]  # try',
        'stock: 5',
      ),
    ),
    hands(
      'Two winners',
      'Five records, three changes, two commits. Which of them count in the end?',
      lab('Use all five records from the start and get six units, with a complete archive.'),
    ),
  ],
  1012: [
    hands(
      'A bookmark in the log',
      'A checkpoint saves the current state. After a crash, you only have to read from there. More bookmarks mean less reading later, but more writing now.',
      python(
        `every = 1000  # changes between two checkpoints, try 100
changes = 950  # and then it crashes

last = changes // every * every
repeat = changes - last

row = ["gray"] * (last // 50) + ["orange"] * (repeat // 50)
grid([row], "Orange has to be repeated")

print("last checkpoint at", last)
print("repeat:", repeat, "changes")
print("open again after", round(repeat * 0.02, 1), "s")
# That's what you pay for it while everything is fine.
print("checkpoints written:", changes // every)`,
        'Set one every `100` changes.',
        'every = 1000 ~> every = 100',
        'repeat: 50 changes',
      ),
    ),
    hands(
      'Start further back or closer',
      'The later checkpoint already contains the first change. So there’s less left to read.',
      lab('From the later checkpoint, read only three of the five records, up to the latest state.'),
    ),
  ],
  1013: [
    hands(
      'Back to one minute before',
      'Somebody deleted everything by mistake at 14:03. Take last night’s backup, repeat what happened after it, and stop just before that.',
      js(
        `const until = '14:05' // try '14:02'
const log = [
  { at: '14:00', what: 'Ann buys 2', change: -2 },
  { at: '14:01', what: 'Ben buys 1', change: -1 },
  { at: '14:03', what: 'all deleted by mistake', change: -97 },
]

let stock = 100 // from last night's backup
for (const entry of log) {
  if (entry.at > until) {
    console.log('stop before:', entry.what)
    break
  }
  stock += entry.change
  console.log(entry.at, entry.what, '->', stock)
}
console.log('stock:', stock)`,
        "Stop in time: `'14:02'`.",
        "const until = '14:05' ~> const until = '14:02'",
        'stock: 97',
      ),
    ),
    hands(
      'Stop before the mistake',
      'The last record belongs to a change you don’t want. So don’t read quite that far.',
      lab('Use all five records from the start, but stop at record 4.'),
    ),
  ],
  1014: [
    hands(
      'One piece is missing',
      'The log is stored in numbered pieces. If piece 3 is gone, you can’t use 4 and 5 either, because they build on it.',
      python(
        `archive = [1, 2, 4, 5]  # try adding 3

needed = 1
for piece in archive:
    if piece != needed:
        print("piece", needed, "is missing, so stop here")
        break
    print("piece", piece, "repeated")
    needed += 1

print("restored up to piece", needed - 1)
# The newest file alone doesn't tell you if a backup works.
print("newest piece in the archive:", archive[-1])`,
        'Put the missing piece back: `[1, 2, 3, 4, 5]`.',
        'archive = [1, 2, 4, 5] ~> archive = [1, 2, 3, 4, 5]',
        'restored up to piece 5',
      ),
    ),
    hands(
      'So close',
      'You have a recent checkpoint and the newest record. But something is missing in between.',
      lab(
        'With all five records and the later checkpoint, let a missing archive block the latest state.',
      ),
    ),
  ],
  1015: [
    hands(
      'Two different promises',
      'How much may get lost? How long may it take? A backup every five minutes helps with the first question. It doesn’t change the second one at all.',
      python(
        `every = 60  # minutes between two backups, try 5
size, speed = 300, 20  # GB, and GB per minute

lost = every  # in the worst case
closed = size / speed + 2  # copy it back and start

chart({"lost": lost, "closed": closed}, "Minutes")
print("lose 5 minutes at most:", "yes" if lost <= 5 else "NO")
print("open within 20 minutes:", "yes" if closed <= 20 else "NO")
# You only know the second number once you've tried it.`,
        'Back up every `5` minutes.',
        'every = 60 ~> every = 5',
        'lose 5 minutes at most: yes',
      ),
    ),
    hands(
      'It works without the archive, too',
      'If you only want to go back to record 2, the checkpoint is already there. You don’t need to read anything else.',
      lab('With all five records and a missing archive, restore record 2 from the later checkpoint.'),
    ),
  ],
  1016: [
    hands(
      'The whole restore',
      'Find the latest backup before your goal. Then read from there up to the goal, and only repeat what was finished by then.',
      python(
        `goal = 5  # stop after this record, try 4
backups = {0: 5, 2: 3}  # after this record: so many units
log = {1: ("A", -2), 2: ("A", "commit"), 3: ("B", -1),
       4: ("C", 3), 5: ("C", "commit")}

start = max(n for n in backups if n <= goal)
units = backups[start]
part = [log[n] for n in range(start + 1, goal + 1)]
finished = [who for who, what in part if what == "commit"]

for who, what in part:
    if what != "commit" and who in finished:
        units += what
        print("repeat", who, what)
    elif what != "commit":
        print("skip", who, what)

print("backup after record", start, "- records read:", len(part))
print("units:", units)`,
        'Stop one record earlier: `goal = 4`.',
        'goal = 5 ~> goal = 4',
        'units: 3',
      ),
    ),
    hands(
      'As little as possible',
      'You want to go back to record 4. The later checkpoint saves you most of the work.',
      lab('Restore record 4 from the later checkpoint, with all five records and a complete archive.'),
    ),
  ],
} as Record<number, [Page, Page]>
