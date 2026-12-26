import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell } from '../../run/model.ts'

export default {
  1581: [
    hands(
      'Change the order of the recipe',
      'You’ve changed one line of code and want to build the image again. Green layers come from last time, and yellow ones are made anew. Move lines up with the arrows.',
      sim(
        'layercake',
        {},
        'After a change in the code, build again within 5 seconds, with an image below 300 MB.',
        'ok=1 secs<=5 mb<=300',
      ),
    ),
    hands(
      'As soon as one line is new',
      'This is the whole trick of the builder. It goes from top to bottom, and from the first line that has changed, nothing is taken from last time anymore.',
      python(
        `recipe = ["base", "code", "libraries"]   # move "code" to the end
seconds = {"base": 25, "code": 2, "libraries": 90}
changed = "code"

fresh, total = False, 0
for line in recipe:
    if line == changed:
        fresh = True
    if fresh:
        total += seconds[line]
    print(line, "->", "build" if fresh else "keep")
print("wait", total, "seconds")`,
        'Put the libraries before the code.',
        '"base", "code", "libraries"]   # move "code" to the end ~> "base", "libraries", "code"]',
        'wait 2 seconds',
      ),
      'With 20 builds a day, one swapped line saves half an hour. And it’s the most common mistake in these recipes.',
    ),
  ],
  1582: [
    hands(
      'Fill the host, then break out',
      'One host with 64 GB, and many small programs that want in. Choose how they’re kept apart, and let more of them in. Then one of them finds a hole in the kernel.',
      sim(
        'density',
        {},
        'Get at least 100 programs onto the host, so that a break-in stays in a single room.',
        'n>=100 hole=1 hit=1',
      ),
    ),
    hands(
      'What does a wall cost?',
      'Each guest brings its program and whatever its wall needs. The program works out how many fit, and how much of the host is spent on walls.',
      js(
        `const host = 64000          // megabytes
const program = 400
const wall = 1000           // try 30, a micro-VM

const guests = Math.floor(host / (program + wall))
const walls = Math.round(100 * guests * wall / host)

console.log(guests, "guests fit")
console.log(walls + "% of the memory goes into walls")`,
        'Use a tiny kernel for each guest: `30` megabytes.',
        'const wall = 1000 ~> const wall = 30',
        '148 guests fit\n7% of the memory goes into walls',
      ),
      'The smaller the program, the more the wall matters. For one database with 32 GB, a full virtual machine is hardly noticed.',
    ),
  ],
  1583: [
    hands(
      'Break it, and watch',
      'You wish for a number of boxes, and somebody compares it with what’s there. At first, nobody’s on duty. Stop some boxes and pull a plug, once without and once with the watcher.',
      sim(
        'reconcile',
        {},
        'Lose at least three boxes and a machine, and have what you want again, without starting one by hand.',
        'lost>=3 dark>=1 gap=0 hands=0 want>=4',
      ),
    ),
    hands(
      'Compare, repair, repeat',
      'The heart of it is a loop that never ends. It doesn’t remember what happened. It only looks at how things are and how they should be.',
      js(
        `const wanted = 5
let boxes = ["a", "b"]          // try [] or seven letters
let name = 0

for (let look = 1; look <= 6; look++) {
  const gap = wanted - boxes.length
  if (gap > 0) boxes.push("new" + ++name)
  if (gap < 0) boxes.pop()
  console.log("look", look + ":", boxes.join(" "))
}`,
        'Pretend that everything’s gone: start with an empty list, `[]`.',
        'let boxes = ["a", "b"] ~> let boxes = []',
        'look 5: new1 new2 new3 new4 new5',
      ),
      'Too few, too many or none at all: the same few lines take care of each case. That’s why this idea is found everywhere in the cloud.',
    ),
  ],
  1584: [
    hands(
      'Fit twelve boxes in',
      'Twelve boxes shrink pictures. Usually each needs 500 MB and a quarter of a core. When it’s busy, it needs 800 MB and a whole core. Set what’s reserved and where it ends.',
      sim(
        'requests',
        {},
        'Run all twelve on a single machine, with nobody killed and nobody slowed down.',
        'placed=12 killed=0 slow=1 machines=1',
      ),
    ),
    hands(
      'Find the limit in the diary',
      'The number comes from measuring. This is how much memory one box used, hour by hour. At the limit, it’s stopped.',
      python(
        `used = [410, 480, 520, 495, 760, 802, 530, 470]    # MB each hour
limit = 600            # try max(used) * 1.2

for hour, memory in enumerate(used):
    if memory > limit:
        print("hour", hour, "killed at", memory, "MB")

usual = sorted(used)[len(used) // 2]
print("reserve about", usual, "MB, stop at", round(limit))`,
        'Allow a fifth more than the highest value ever seen.',
        'limit = 600            # try max(used) * 1.2 ~> limit = max(used) * 1.2',
        '/^reserve about 520 MB, stop at 962/',
      ),
      'Reserve what’s normal, and stop at what can’t be right anymore. A program with a leak still gets caught.',
    ),
  ],
  1585: [
    hands(
      'Four minutes in the life of a box',
      'The program needs 30 seconds to start. Later, its database is slow for 20 seconds, and at second 130, the program hangs. Decide which questions it gets asked, and when.',
      sim(
        'probes',
        {},
        'At most 10 seconds with errors, and only the one restart that’s really needed.',
        'errors<=10 restarts=1',
      ),
    ),
    hands(
      'Two addresses, two answers',
      'A program answers both questions itself. One of the two answers here is dangerous: it blames itself for somebody else’s trouble.',
      js(
        `let started = true
let database = "slow"

const ready = () => started && database === "ok"
const alive = () => started && database === "ok"    // try: started

console.log("ready?", ready() ? "yes" : "no, send nobody")
console.log("alive?", alive() ? "yes" : "no, RESTART ME")`,
        'Whether it’s alive has nothing to do with the database. Leave only `started`.',
        'const alive = () => started && database === "ok"    // try: started ~> const alive = () => started',
        'ready? no, send nobody\nalive? yes',
      ),
      'If a slow database makes all boxes restart, it gets a hundred new connections on top. That turns a cough into an outage.',
    ),
  ],
  1586: [
    hands(
      'Replace eight boxes',
      'Eight boxes with version 1 become eight with version 2. Decide how many more or fewer there may be on the way. Do it once with a good version and once with one that crashes.',
      sim(
        'rolling',
        {},
        'Roll out both versions, the good and the broken one. All eight should always stay at work.',
        'good>=8 bad>=8',
      ),
    ),
    hands(
      'What does 25 percent mean?',
      'Usually, nobody writes down numbers here but “25%”. Extra boxes are rounded up, and missing ones are rounded down. With few boxes, that makes a difference.',
      python(
        `copies = 10          # try 3
percent = 25

extra = -(-copies * percent // 100)      # rounded up
missing = copies * percent // 100        # rounded down

print("up to", copies + extra, "boxes at once")
print("at least", copies - missing, "at work")`,
        'What happens with only `3` boxes?',
        'copies = 10 ~> copies = 3',
        'up to 4 boxes at once\nat least 3 at work',
      ),
      'With three boxes, none may be missing, so there’s always a fourth one first. Does your cluster have room for it?',
    ),
  ],
  1587: [
    hands(
      'Take the sick one out',
      'Six boxes stand behind the door, and box 3 has a fever. The door doesn’t know any names. It only reads labels. Press a box, change its label, and see what happens.',
      sim(
        'labels',
        {},
        'No more errors, still six boxes behind the door, and the sick one keeps running so that you can look at it.',
        'errors=0 inside=6 kept=1',
      ),
    ),
    hands(
      'Does the label match?',
      'A door asks for some labels, and a box has to carry all of them. Further ones don’t matter.',
      js(
        `const boxes = [
  { name: "one", app: "shop", version: "1" },
  { name: "two", app: "shop", version: "2" },
  { name: "three", app: "mail", version: "1" },
]
const wanted = { app: "shop" }          // add version: "2"

const fits = (box) =>
  Object.entries(wanted).every(([key, value]) => box[key] === value)

const names = boxes.filter(fits).map((box) => box.name)
console.log("visitors go to:", names.join(", "))`,
        'Send visitors only to version 2: `{ app: "shop", version: "2" }`.',
        'const wanted = { app: "shop" }          // add version: "2" ~> const wanted = { app: "shop", version: "2" }',
        'visitors go to: two',
      ),
      'If you misspell a label, the list is simply empty. There’s no error message, so that’s the first thing to check.',
    ),
  ],
  1588: [
    hands(
      'Repair five boxes',
      'Friday, 4 pm, and five programs aren’t running. Press one of them, read what happened and what it said. Then change your wish until it’s green.',
      sim('fixpods', {}, 'Get all five running.', 'fine=5'),
    ),
    hands(
      'Sort by trouble',
      'With five boxes, you can look at each. With 500, let the machine count first. Here’s the list as it comes from the cluster.',
      shell(
        `# How are they doing? One line for each kind of trouble
cut -d" " -f2 boxes.txt | sort | uniq -c

# Which ones are waiting? Look for "Pending"
grep "OOMKilled" boxes.txt`,
        'Look for the boxes that are waiting for room: `grep "Pending" boxes.txt`.',
        'grep "OOMKilled" ~> grep "Pending"',
        '/report-2 Pending/',
        'boxes.txt=shop-1 Running\\nshop-2 Running\\nprints-1 OOMKilled\\nreport-1 Pending\\nmail-1 CrashLoopBackOff\\nreport-2 Pending\\nmail-2 CrashLoopBackOff\\ncart-1 Running',
      ),
      'The word tells you where to look. Pending: no room. OOMKilled: too little memory. CrashLoopBackOff: read the log.',
    ),
  ],
} as Record<number, [Page, Page]>
