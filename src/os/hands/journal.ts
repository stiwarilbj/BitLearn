import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  521: [
    hands(
      'Saved, but where?',
      '“Saved” often means that your text is in memory, and the disk gets it a little later. If the power fails in between, it’s gone.',
      python(
        `sync = False  # try True
memory, disk = {}, {"note": "old text"}

def write(name, text):
    memory[name] = text  # fast, because it's only memory

def fsync(name):
    disk[name] = memory[name]  # slow, but now it's safe

write("note", "my new text")
if sync:
    fsync("note")

memory.clear()  # power cut
print("after the power cut:", disk["note"])`,
        'Make sure it’s on the disk: set `sync` to `True`.',
        'sync = False ~> sync = True',
        'after the power cut: my new text',
      ),
    ),
    hands(
      'Program, memory, drive, flash',
      'The text goes through several places. This drive has a memory of its own, and that forgets everything without power, too.',
      lab('Stop at the first place that survives a power cut.'),
    ),
  ],
  522: [
    hands(
      'Two notes that belong together',
      'A new block needs two notes: “it belongs to this file” and “it’s taken”. If the power fails in between, they contradict each other.',
      python(
        `arrived = ["belongs to the file"]  # try ["taken"]

belongs = "belongs to the file" in arrived
taken = "taken" in arrived

if belongs and not taken:
    # The worst one: two files will share a block.
    print("danger: it may be given to someone else")
elif taken and not belongs:
    print("lost space: nobody uses it, but it counts as taken")
else:
    print("fine, both notes agree")`,
        'Let the other one arrive: `["taken"]`.',
        'arrived = ["belongs to the file"] ~> arrived = ["taken"]',
        'nobody uses it',
      ),
    ),
    hands(
      'The dangerous half',
      'Four ways in which the crash could have hit. One of them leads to two files that share a block.',
      lab('Find the state in which a used block looks free.'),
    ),
  ],
  523: [
    hands(
      'Count them again',
      'A checker goes through all the files and writes down which blocks are really in use. Then it compares that with the official list.',
      python(
        `files = {"letter": [1, 2], "photo": [5, 7]}
official = {1, 2, 4, 5}  # taken, says the list, try {1, 2, 5, 7}

really = set()
for blocks in files.values():
    really.update(blocks)

for block in sorted(official | really):
    if block not in really:
        print("block", block, "counts as taken, but nobody uses it")
    if block not in official:
        print("block", block, "is in use, but counts as free!")
if really == official:
    print("everything agrees")`,
        'Repair it: set `official` to `{1, 2, 5, 7}`.',
        'official = {1, 2, 4, 5} ~> official = {1, 2, 5, 7}',
        'everything agrees',
      ),
    ),
    hands(
      'A block with two owners',
      'The worst mistake is a block that belongs to two files. Whoever writes to one of them destroys the other.',
      sql(
        `SELECT block, group_concat(file, ' + ') AS owners
FROM uses
-- one row for each block
GROUP BY block -- add HAVING count(*) > 1
ORDER BY block;`,
        'Show only those: use `HAVING count(*) > 1`.',
        'GROUP BY block ~> GROUP BY block HAVING count(*) > 1',
        '/owners\\n12 /',
        'uses(file, block): letter, 10; letter, 11; photo, 12; song, 12; song, 13',
      ),
    ),
  ],
  524: [
    hands(
      'Write down the plan first',
      'Before anything is changed, the plan goes into a diary. With the last word, “done”, it counts. Only then does the real work start.',
      python(
        `crash_after = 4  # steps, try 2
diary, disk = [], {"list": "old", "file": "old"}

steps = [
    lambda: diary.append(("list", "new")),
    lambda: diary.append(("file", "new")),
    lambda: diary.append("done"),
    lambda: disk.update(list="new"),  # now for real
    lambda: disk.update(file="new"),
]
for step in steps[:crash_after]:
    step()

# After the restart, only the diary counts.
complete = "done" in diary
if complete:
    disk.update(dict(diary[:-1]))
print("diary:", diary)
print("list:", disk["list"], "file:", disk["file"])`,
        'Crash earlier: after `2` steps.',
        'crash_after = 4 ~> crash_after = 2',
        'list: old file: old',
      ),
    ),
    hands(
      'Any moment is fine',
      'The program lets the power fail after every single step, and checks what the restart makes of it.',
      js(
        `const diary = true // try false
const steps = diary
  ? ['plan', 'done', 'list', 'file', 'tidy up']
  : ['list', 'file']

for (let crash = 0; crash <= steps.length; crash++) {
  const did = steps.slice(0, crash)
  // A finished plan is simply carried out once more.
  const again = did.includes('done')
  const list = again || did.includes('list')
  const file = again || did.includes('file')
  const state = list === file ? (list ? 'new' : 'old') : 'half!'
  console.log('crash after', crash, 'steps:', state)
}`,
        'Leave out the diary: set `diary` to `false`.',
        'const diary = true ~> const diary = false',
        'half',
      ),
    ),
  ],
  525: [
    hands(
      'Done or not done?',
      'After a crash, the system reads its diary. If there’s a “done” at the end, it does everything again. If it’s missing, it throws the plan away.',
      python(
        `diary = ["42 set a=5", "42 done", "43 set b=7"]  # add "43 done"
disk = {"a": 1, "b": 1}

complete = {line.split()[0] for line in diary if "done" in line}
for line in diary:
    number, what = line.split(" ", 1)
    if what == "done":
        continue
    if number in complete:
        name, value = what[4:].split("=")
        disk[name] = int(value)
        print("again:", line)
    else:
        # Nobody was told that this one was saved.
        print("throw away:", line)
print(disk)`,
        'Finish entry 43: add `"43 done"`.',
        '"43 set b=7"] ~> "43 set b=7", "43 done"]',
        "{'a': 5, 'b': 7}",
      ),
    ),
    hands(
      'From when on is it safe?',
      'The writes reach the disk one after another. Move the moment of the crash.',
      lab('Find the earliest crash after which both new blocks come back.'),
    ),
  ],
  526: [
    hands(
      'Once or twice, the same result',
      'The power could fail during the repair as well. Then the same steps run again. They’d better lead to the same result.',
      python(
        `step = ("set", 60)  # try ("add", 10)
balance = 50

seen = []
for time in range(3):  # the repair crashes and starts over
    what, amount = step
    # "It is 60" is always right. "10 more" only once.
    balance = amount if what == "set" else balance + amount
    seen.append(balance)

print(seen)
print("safe to repeat" if len(set(seen)) == 1 else "money for free!")`,
        'Write down the change instead: `("add", 10)`.',
        'step = ("set", 60) ~> step = ("add", 10)',
        '[60, 70, 80]',
      ),
    ),
    hands(
      'Four, and again four',
      'Three ways to write down the same step. Run it twice and compare.',
      lab('Get to size four, and stay there the next time.'),
    ),
  ],
  527: [
    hands(
      'Never write over the original',
      'First write a new file, make sure it’s safe, and only then swap the names. That way, there’s always a complete version.',
      python(
        `safe = True  # try False
disk = {"text": "my old text"}
new = "my new text"

def write(name, text, letters):
    disk[name] = text[:letters]  # the power fails in the middle

if safe:
    write("text.new", new, 5)
    # We never get to the swap, so the original is untouched.
else:
    write("text", new, 5)

print('after the crash: "' + disk["text"] + '"')`,
        'Write directly into the original: set `safe` to `False`.',
        'safe = True ~> safe = False',
        'after the crash: "my ne"',
      ),
    ),
    hands(
      'The right order',
      'Write, make sure, swap, make sure again. Each of these steps protects against a different crash.',
      js(
        `const plan = ['write', 'sync file', 'rename', 'sync folder']
// Try it without 'sync file'.
const has = (step) => plan.includes(step)
const before = (a, b) => has(a) && plan.indexOf(a) < plan.indexOf(b)

// The power fails right after the last step.
const textIsSafe = before('sync file', 'rename')
const nameIsSafe = before('rename', 'sync folder')

if (nameIsSafe && !textIsSafe)
  console.log('the name leads to an empty file')
else if (!nameIsSafe) console.log('maybe you still see the old text')
else console.log('the new text is there, whatever happens')`,
        "Forget to make sure: remove `'sync file'`.",
        "['write', 'sync file', 'rename', 'sync folder'] ~> ['write', 'rename', 'sync folder']",
        'the name leads to an empty file',
      ),
    ),
  ],
  528: [
    hands(
      'Half moved, but the plan is there',
      'Two blocks were supposed to be copied to their places, and the power failed after the first. The diary still has both.',
      python(
        `diary = {"A": "new", "B": "new"}  # complete, try {}
disk = {"A": "old", "B": "old"}

disk["A"] = "new"  # the first one made it, then: crash
print("after the crash:", disk)

for block, content in diary.items():
    # A is written twice, and that doesn't hurt.
    disk[block] = content
print("after the repair:", disk)
same = disk["A"] == disk["B"]
print("they match" if same else "half new, half old!")`,
        'Lose the diary, too: use `diary = {}`.',
        'diary = {"A": "new", "B": "new"} ~> diary = {}',
        'half new, half old!',
      ),
    ),
    hands(
      'A mess that can be repaired',
      'Three moments for a crash. In one of them, the places are half new and half old, and still nothing is lost.',
      lab('Find the crash that leaves a mix behind, but can be repaired.'),
    ),
  ],
} as Record<number, [Page, Page]>
