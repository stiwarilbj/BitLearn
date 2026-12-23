import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, shell } from '../../run/model.ts'

export default {
  529: [
    hands(
      'Who may read this?',
      'Nine letters say who may do what: three for the owner, three for the group and three for everyone else. As a number, r counts 4, w counts 2 and x counts 1.',
      shell(
        `chmod 600 diary.txt  # try 640

# owner, group, others
stat -c '%a = %A' diary.txt

# The same with letters: chmod g+r diary.txt`,
        'The middle digit is for the group. Reading counts 4.',
        'chmod 600 diary.txt  # try 640 ~> chmod 640 diary.txt',
        '640 = -rw-r-----',
        'diary.txt=Dear diary',
      ),
    ),
    hands(
      'Owner, group, everyone else',
      'The system looks at who you are, and then at just one of the three groups of letters. It takes the first one that fits.',
      python(
        `file = {"owner": "ann", "group": "team", "rights": "rw-r-----"}
groups = {"ann": ["team"], "ben": ["team"], "cy": []}
who = "ben"  # try "cy", then "ann"

if who == file["owner"]:
    part = file["rights"][0:3]
elif file["group"] in groups[who]:
    part = file["rights"][3:6]
else:
    part = file["rights"][6:9]  # everyone else

# Only this one part counts, and nothing is added up.
print(who + ":", "reading ok" if "r" in part else "no reading")
print(who + ":", "writing ok" if "w" in part else "no writing")`,
        'Ask as somebody else: use `"cy"`.',
        'who = "ben" ~> who = "cy"',
        'cy: no reading',
      ),
    ),
  ],
  530: [
    hands(
      'Walk through or look around',
      'For folders, `x` means that you may walk through, and `r` means that you may see the names. If you know the name, you can do without the list.',
      python(
        `rights = "--x"  # for the folder, try "r--"
folder = {"report.txt": "all good", "secret-7.txt": "surprise"}

def list_names():
    return list(folder) if "r" in rights else "no"

def open_file(name):
    # You have to walk through the folder to get there.
    return folder[name] if "x" in rights else "no"

print("list the names:", list_names())
print("open report.txt:", open_file("report.txt"))`,
        'Take away the walking: use `"r--"`.',
        'rights = "--x" ~> rights = "r--"',
        'open report.txt: no',
      ),
    ),
    hands(
      'Just enough to get there',
      'You know what the file is called. Which right do you need for the folder?',
      lab('Give only what’s needed to reach a file whose name you know.'),
    ),
  ],
  531: [
    hands(
      'Only the keys you need',
      'A small program makes pictures smaller. If it gets hacked, the attacker can do whatever the program was allowed to do.',
      python(
        `needs = ["read photo", "write result"]
# Try only the two that it needs.
given = ["read photo", "write result", "read mail", "internet"]

works = all(right in given for right in needs)
print("the program works:", works)

# Whatever is left over only helps the attacker.
extra = [right for right in given if right not in needs]
print("an attacker gains:", ", ".join(extra) or "nothing")`,
        'Give it only what it needs: `["read photo", "write result"]`.',
        'given = ["read photo", "write result", "read mail", "internet"] ~> given = ["read photo", "write result"]',
        'an attacker gains: nothing',
      ),
    ),
    hands(
      'A box without a door',
      'You can hand a function only what it’s supposed to use. What it doesn’t get, it can’t break.',
      js(
        `const computer = { photo: 'big photo', mail: 'private' }

// This function has a nasty surprise inside.
function resize(access) {
  access.photo = 'small photo'
  if (access.mail) access.mail = 'sent to a stranger'
  return access.photo
}

// It only gets the photo. Try resize(computer).
const result = resize({ photo: computer.photo })

console.log('result:', result)
console.log('mail:', computer.mail)`,
        'Hand it everything: use `resize(computer)`.',
        'resize({ photo: computer.photo }) ~> resize(computer)',
        'mail: sent to a stranger',
      ),
    ),
  ],
  532: [
    hands(
      'Number 1 inside, 713 outside',
      'A container has its own list of processes. The same process is there twice, under two different numbers.',
      python(
        `processes = [
    {"name": "init", "host": 1},
    {"name": "web server", "host": 713, "container": 1},
    {"name": "helper", "host": 714, "container": 2},
    {"name": "backup", "host": 90},
]
view = "container"  # try "host"

for p in processes:
    # Whoever has no number in this view doesn't show up.
    if view in p:
        print(p[view], p["name"])`,
        'Look from the outside: use `"host"`.',
        'view = "container" ~> view = "host"',
        '713 web server',
      ),
    ),
    hands(
      'The same process, three views',
      'The host sees everyone, under the real numbers. Each container only sees its own processes.',
      lab('Find the view in which process 713 is number 1.'),
    ),
  ],
  533: [
    hands(
      'The budget runs out',
      'A group may use 20 ms in every 100 ms. If four threads work at once, the budget is gone in no time, and all of them have to wait.',
      python(
        `threads = 4  # try 1
budget = 20  # ms of core time
period = 100

runs = budget // threads  # they all use it up together
row = ["green"] * (runs // 5) + ["red"] * ((period - runs) // 5)

grid([row] * threads, "Green is work, red is a forced break")
print("the budget lasts", runs, "ms")
# This pause looks like a mysterious slowdown from outside.
print("pause:", period - runs, "ms")`,
        'Let only `1` thread work.',
        'threads = 4 ~> threads = 1',
        'pause: 80 ms',
      ),
    ),
    hands(
      'Two at the same time',
      'Both workers use up the budget of twelve milliseconds together. Move the time forward.',
      lab('Find the moment at which the budget is used up.'),
    ),
  ],
  534: [
    hands(
      'A tight spot in a large house',
      'The computer has plenty of memory, but this group has its own limit. When it gets there, it has to clear out its own things first.',
      python(
        `needs = 3  # MB, try 9
limit = 20
program, files = 12, 7  # what the group is using
free_in_computer = 9000  # doesn't help here

over = program + files + needs - limit
if over <= 0:
    print("fits")
elif over <= files:
    # Copies of files can be read again later.
    print("throw away", over, "MB of files, then it fits")
else:
    print("too much, a process in this group has to end")`,
        'Ask for a little more: `9` MB.',
        'needs = 3 ~> needs = 9',
        'too much',
      ),
    ),
    hands(
      'Make some room',
      'Something new needs space. Throw away just enough of the copied files.',
      lab('Clear out as little as possible, so that it fits.'),
    ),
  ],
  535: [
    hands(
      'Two translations in a row',
      'A computer inside a computer believes that it has real memory. In truth, its addresses are translated one more time.',
      python(
        `guest = {5: 2}  # the guest's own table
host = {2: 9}  # where the guest's memory really lies, try 6

page = 5
believed = guest[page]
# The guest never sees this second step.
real = host[believed]

print("program asks for page:", page)
print("the guest believes:", believed)
print("really:", real)`,
        'Give the guest another place: `{2: 6}`.',
        'host = {2: 9} ~> host = {2: 6}',
        'really: 6',
      ),
    ),
    hands(
      'What do they share?',
      'Containers share one system, and virtual machines each bring their own. You can see it in how much memory the systems need.',
      js(
        `const count = 3 // try 20
const system = 900 // MB for a system of its own
const app = 100

const machines = count * (system + app)
const containers = system + count * app // one system for all
chart({ machines, containers }, 'MB in memory')

console.log('virtual machines:', machines, 'MB')
console.log('containers:', containers, 'MB')
// The price: a bug in the shared system hits all of them.`,
        'Start `20` of them.',
        'const count = 3 ~> const count = 20',
        'virtual machines: 20000 MB',
      ),
    ),
  ],
  536: [
    hands(
      'Two limits at once',
      'Each service needs time and memory. It isn’t enough if one of them fits.',
      python(
        `have = {"ms": 100, "mb": 1000}
services = [
    {"name": "web", "ms": 40, "mb": 500},
    {"name": "batch", "ms": 30, "mb": 700},  # try 300
]

ok = True
for what in have:
    needed = sum(s[what] for s in services)
    fits = needed <= have[what]
    # One "no" is enough.
    ok = ok and fits
    print(what + ":", needed, "of", have[what], "ok" if fits else "NO")
print("both fit" if ok else "doesn't work out")`,
        'Make the second one smaller: `"mb": 300`.',
        '"mb": 700 ~> "mb": 300',
        'both fit',
      ),
    ),
    hands(
      'A plan for both',
      'Three ways to share. Both limits have to hold, and the batch job needs at least a little time.',
      lab('Find the plan that keeps both limits and leaves at least four ms for Batch.'),
    ),
  ],
} as Record<number, [Page, Page]>
