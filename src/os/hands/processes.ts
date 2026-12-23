import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql, shell } from '../../run/model.ts'

export default {
  409: [
    hands(
      'One recipe, two cakes',
      'Two people open the same editor. The program is stored once. What each of them types is their own.',
      python(
        `program = "editor code"  # one copy for everybody

def start():
    # A process: the program, plus its own memory
    return {"code": program, "text": ""}

ann, ben = start(), start()
ann["text"] = "hi"
ben["text"] = ""  # try "hello"

print("same code:", ann["code"] is ben["code"])
print("same text:", ann["text"] == ben["text"])
print("ann:", ann["text"], "| ben:", ben["text"])`,
        'Let Ben type something else: `"hello"`.',
        'ben["text"] = "" ~> ben["text"] = "hello"',
        'ann: hi | ben: hello',
      ),
    ),
    hands(
      'Count what’s really in memory',
      'Ten windows of the same program don’t take ten times the space. The code is shared, and only the private parts add up.',
      js(
        `const windows = 10 // try 50
const code = 200 // MB, the same for all
const own = 50 // MB, tabs, text and pictures

const copied = windows * (code + own)
const shared = code + windows * own // the code is there once
chart({ copied, shared }, 'MB in memory')
console.log('copied:', copied, 'MB')
console.log('shared:', shared, 'MB')`,
        'Open `50` windows.',
        'const windows = 10 ~> const windows = 50',
        'shared: 2700 MB',
      ),
    ),
  ],
  410: [
    hands(
      'A day in the life of a process',
      'Ready means it could run. Running means it does. Blocked means it waits for something else, and giving it a core wouldn’t help.',
      python(
        `rules = {("ready", "gets the core"): "running",
         ("running", "waits for the disk"): "blocked",
         ("blocked", "disk is done"): "ready",
         ("running", "time is up"): "ready"}
events = ["gets the core", "waits for the disk", "disk is done"]

state = "ready"
for event in events:
    if (state, event) not in rules:
        # A waiting process can't start to wait again.
        print(event, "-> not possible while", state)
        break
    state = rules[state, event]
    print(event, "->", state)`,
        'Skip a step: remove `"gets the core"`.',
        '["gets the core", "waits for the disk", "disk is done"] ~> ["waits for the disk", "disk is done"]',
        'not possible',
      ),
    ),
    hands(
      'The key arrives, the core is busy',
      'The input it was waiting for is here. That doesn’t mean it runs right away.',
      lab('Stop right after the input arrives, while the other task still has the core.'),
    ),
  ],
  411: [
    hands(
      'Everything the kernel knows about you',
      'Before a program leaves the core, its numbers are copied into its record. When it comes back, they’re all put back in place.',
      python(
        `core = {"counter": 5, "sum": 30}  # the registers
saved = ["counter", "sum"]  # what goes into the record

record = {name: core[name] for name in saved}

# Someone else uses the core in between.
core["counter"], core["sum"] = 77, 99

for name, value in record.items():
    core[name] = value  # back to where it was
print("counter:", core["counter"], " sum:", core["sum"])`,
        'Forget to save the counter: remove `"counter"`.',
        'saved = ["counter", "sum"] ~> saved = ["sum"]',
        'counter: 77',
      ),
    ),
    hands(
      'Look through the records',
      'The kernel keeps one row for each process. Whoever wants to know what’s going on reads that table, and so can you.',
      sql(
        `SELECT id, name, minutes
FROM processes
-- R is running or ready, S sleeps until something happens
WHERE state = 'R' -- try 'S'
ORDER BY minutes DESC;`,
        "Look for the ones that wait: use `'S'`.",
        "WHERE state = 'R' ~> WHERE state = 'S'",
        'editor',
        'processes(id, name, state, minutes): 1, init, S, 2; 7, editor, S, 1; 12, video, R, 48; 15, backup, R, 9; 20, mail, S, 3',
      ),
    ),
  ],
  412: [
    hands(
      'Everyone makes a copy',
      'Each `fork` doubles the number of processes, because the copies fork as well. It gets out of hand quickly.',
      python(
        `calls = 2  # try 5

family = ["P"]
for call in range(calls):
    # Every process in the list makes one copy of itself.
    children = [name + str(call + 1) for name in family]
    family = family + children
    print("after call", call + 1, "->", len(family))

print(*family[:8])
print("processes:", len(family))`,
        'Call it `5` times.',
        'calls = 2 ~> calls = 5',
        'processes: 32',
      ),
    ),
    hands(
      'Seven children',
      'You start with a single process. Every round, everyone who’s there forks once, the new ones included.',
      lab('End up with exactly seven new processes.'),
    ),
  ],
  413: [
    hands(
      'A new program, the same number',
      '`exec` throws away the old program and loads another one. The process itself stays, with its number and its open files.',
      python(
        `programs = {"shell": "waits for commands", "editor": "opens a text"}
process = {"number": 7, "program": "shell", "files": ["terminal"]}
load = "editor"  # try "editr"

def execute(process, name):
    if name not in programs:
        return False  # nothing was replaced
    process["program"] = name
    return True

if not execute(process, load):
    print("not found, still the shell")
print("number", process["number"], "runs", process["program"])
print("open files:", process["files"])`,
        'Load a program that doesn’t exist: `"editr"`.',
        'load = "editor" ~> load = "editr"',
        'still the shell',
      ),
    ),
    hands(
      'Three ways to go on',
      'Copy yourself, turn into something else, or stop. Only one of them brings up the editor without a new process.',
      lab('Turn process 7 into the editor.'),
    ),
  ],
  414: [
    hands(
      'The last message of a child',
      'A child that’s done leaves one number behind: did it work? Its record stays until the parent has picked that number up.',
      python(
        `collect = False  # try True
table = {1: "parent", 2: "child"}

def finish(number, result):
    # Memory is freed, but the result still has to wait.
    table[number] = "zombie, result " + str(result)

finish(2, 0)
print(table)
if collect:
    print("the parent reads:", table.pop(2))
print("records left:", len(table))`,
        'Collect the result: set `collect` to `True`.',
        'collect = False ~> collect = True',
        'records left: 1',
      ),
    ),
    hands(
      'Six are done',
      'Each finished child leaves a record in the table. The parent collects them one at a time.',
      lab('Collect until exactly two are left.'),
    ),
  ],
  415: [
    hands(
      'Moving desks takes time',
      'The core works for a while, then it switches. Nobody’s work gets done during the switch.',
      python(
        `work = 4  # ms before each switch, try 19
switch = 1

row = []
while len(row) < 20:
    row += ["green"] * work + ["orange"] * switch

grid([row[:20]], "Green is work, orange is switching")
# The longer the turn, the less you notice the switch.
print("lost:", round(100 * switch / (work + switch)), "%")`,
        'Work longer before each switch: set `work` to `19`.',
        'work = 4 ~> work = 19',
        'lost: 5 %',
      ),
    ),
    hands(
      'At most a tenth',
      'Each switch costs one millisecond. The longer the turns, the smaller its share.',
      lab('Find the shortest turn that keeps the loss at 10% or less.'),
    ),
  ],
  416: [
    hands(
      'What happens when you press Enter',
      'The shell copies itself, the copy turns into `ls`, and the shell waits. These four steps run for every command you type.',
      python(
        `command = "ls"  # try "lss"
known = {"ls": "notes.txt  photos", "date": "Wednesday"}

print("1. fork: a copy of the shell")
if command in known:
    print("2. exec: the copy becomes", command)
    print("3. it prints:", known[command])
    result = 0
else:
    # The copy ends, and the shell itself is fine.
    print("2. exec: not found")
    result = 127
print("4. wait: result:", result)`,
        'Mistype the command: `"lss"`.',
        'command = "ls" ~> command = "lss"',
        'result: 127',
      ),
    ),
    hands(
      'See the result yourself',
      'Every command ends with a number, and the shell keeps the last one in `$?`. Zero means it worked.',
      shell(
        `ls photos  # try holiday

# $? is the result of the last command
echo "result: $?"

ls photos && echo "this only runs if it worked"`,
        'Look for a folder that isn’t there: `ls holiday`.',
        'ls photos ~> ls holiday',
        'result: 2',
        `photos/
photos/cat.png=x`,
      ),
    ),
  ],
} as Record<number, [Page, Page]>
