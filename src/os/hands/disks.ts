import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  505: [
    hands(
      'Move, turn, read',
      'Before a hard drive reads a single byte, its arm has to move and the disk has to turn. Reading itself takes almost no time.',
      python(
        `mb = 0.004  # one small block, try 50

parts = {
    "move the arm": 8,  # ms
    "wait for the turn": 4,
    "read": mb / 250 * 1000,  # 250 MB per second
}
chart({name: round(ms, 2) for name, ms in parts.items()}, "ms")

total = sum(parts.values())
# Small and scattered is the worst thing you can ask for.
print("read:", round(100 * parts["read"] / total), "% of the time")
print("total:", round(total, 1), "ms")`,
        'Read a large file: `50` MB.',
        'mb = 0.004 ~> mb = 50',
        'read: 94 %',
      ),
    ),
    hands(
      'A little time for the arm',
      'The turn and the reading always take the same time. Only the arm is up to you.',
      lab('Find the longest way for the arm that still meets the target.'),
    ),
  ],
  506: [
    hands(
      'A smarter order for the arm',
      'The arm of a disk has to move to each requested track. In the order of arrival, it crosses the disk again and again. It could also always go to the nearest one.',
      python(
        `requests = [98, 183, 37, 122, 14, 124, 65, 67]
arm = 53
nearest_first = False  # try True

path = [arm]
travelled = 0
while requests:
    if nearest_first:
        track = min(requests, key=lambda t: abs(t - arm))
    else:
        track = requests[0]
    requests.remove(track)
    travelled += abs(track - arm)
    arm = track
    path.append(arm)

chart(path, "Position of the arm")
print("travelled:", travelled, "tracks")`,
        'Turn on `nearest_first`.',
        'nearest_first = False  # try True ~> nearest_first = True',
        'travelled: 236 tracks',
      ),
    ),
    hands(
      'Who’s closest?',
      'The arm is at track 40, and three requests are waiting on its left and right.',
      lab('Choose the one that needs the least movement.'),
    ),
  ],
  507: [
    hands(
      'Up like an elevator, then down',
      'The arm goes in one direction as long as there’s something to pick up. Only then does it turn around.',
      python(
        `position = 40
up = True  # try False
requests = [55, 10, 90]

above = sorted(r for r in requests if r >= position)
below = sorted((r for r in requests if r < position), reverse=True)
order = above + below if up else below + above

way, at = 0, position
for track in order:
    way += abs(track - at)
    at = track
# Everyone gets a turn, also the one far out at the edge.
print("order:", *order)
print("way:", way)`,
        'Start by going down: set `up` to `False`.',
        'up = True ~> up = False',
        'order: 10 55 90',
      ),
    ),
    hands(
      'A long way or a short one',
      'The same requests, once in the order in which they came in and once in a sweep. The arm has to travel each time.',
      js(
        `const sweep = false // try true
const start = 50
const came = [82, 14, 60, 33, 97] // in this order

const up = came.filter((t) => t >= start).sort((a, b) => a - b)
const down = came.filter((t) => t < start).sort((a, b) => b - a)
const order = sweep ? [...up, ...down] : came

let at = start
let way = 0
for (const track of order) {
  way += Math.abs(track - at)
  at = track
}
console.log(order.join(' -> '))
console.log('way:', way)`,
        'Serve them in a sweep: set `sweep` to `true`.',
        'const sweep = false ~> const sweep = true',
        'way: 130',
      ),
    ),
  ],
  508: [
    hands(
      'Never write over it',
      'Flash can’t change a page in place. The new version goes to a free page, and a table remembers where it is. The old one is garbage.',
      python(
        `saves = 1  # try 3
flash = ["photo v1"] + ["free"] * 5
where = {"photo": 0}

for n in range(saves):
    new_place = flash.index("free")
    flash[new_place] = "photo v" + str(n + 2)
    flash[where["photo"]] = "garbage"
    where["photo"] = new_place  # only the table changes

print(flash)
print("photo is at", where["photo"])
print("garbage:", flash.count("garbage"))`,
        'Save it `3` more times.',
        'saves = 1 ~> saves = 3',
        'garbage: 3',
      ),
    ),
    hands(
      'Which place is it now?',
      'Each time you save, the page moves. The table always points to the newest one.',
      lab('Find the first step at which a read ends up at P7.'),
    ),
  ],
  509: [
    hands(
      'Save the good ones, then clear out',
      'Flash can only be erased in large blocks. Pages that are still needed have to move out first.',
      python(
        `# Try ["old"] * 7 + ["good"]
block = ["good", "old", "old", "good", "old", "old", "good", "old"]
fresh = []

for page in block:
    if page == "good":
        fresh.append(page)  # move it out
block = ["free"] * len(block)  # erased, all at once

print("copied:", len(fresh))
# The fewer copies, the cheaper the free space.
print("space gained:", len(block) - len(fresh), "pages")`,
        'Take a block with fewer good pages: `["old"] * 7 + ["good"]`.',
        '["good", "old", "old", "good", "old", "old", "good", "old"] ~> ["old"] * 7 + ["good"]',
        'copied: 1',
      ),
    ),
    hands(
      'The cheapest block',
      'Three blocks could be erased. Look at how many good pages would have to move.',
      lab('Choose the block with the least to copy.'),
    ),
  ],
  510: [
    hands(
      'Four written, six counted',
      'You write four pages, but the drive also moves some old ones along the way. So it writes more than you asked for.',
      python(
        `yours = 4  # pages you wrote
moved = 2  # old ones it had to move, try 12

written = yours + moved
factor = written / yours
print("written:", written, " factor:", factor)

# Every flash cell only survives so many writes.
life = 3000 / factor
print("lifetime:", round(life), "full writes of your data")`,
        'Let it move `12` old pages.',
        'moved = 2 ~> moved = 12',
        'factor: 4',
      ),
    ),
    hands(
      'No more than one and a half',
      'You write eight pages. How many more can the drive move along?',
      lab('Allow as many extra pages as the limit of 1.5 takes.'),
    ),
  ],
  511: [
    hands(
      'Twice the same, or half and half?',
      'Two disks. On both the same thing, and you can lose one. Half on each, and you have twice the space, but no safety.',
      python(
        `mirror = True  # try False
data = list("letter")

if mirror:
    disks = [data, list(data)]
else:
    disks = [data[0::2], data[1::2]]  # taking turns

disks[1] = None  # one of them breaks

if mirror:
    print("after the crash:", "".join(disks[0]))
else:
    # Every second letter was over there.
    print("after the crash:", "".join(c + "?" for c in disks[0]))
print("room for data:", "1 disk" if mirror else "2 disks")`,
        'Split it up: set `mirror` to `False`.',
        'mirror = True ~> mirror = False',
        'after the crash: l?t?e?',
      ),
    ),
    hands(
      'Two disks fail',
      'Four disks in two pairs. The program goes through every way in which two of them can break at the same time.',
      js(
        `const pairs = 2 // try 3
const disks = Array.from({ length: pairs * 2 }, (_, i) => i)
let all = 0
let lost = 0

for (const a of disks)
  for (const b of disks) {
    if (b <= a) continue
    all++
    // Disks 0 and 1 are a pair, then 2 and 3, and so on.
    const same = Math.floor(a / 2) === Math.floor(b / 2)
    if (same) lost++
    if (pairs < 3) console.log(a, 'and', b, same ? 'lost' : 'fine')
  }
console.log('data lost:', lost, 'of', all)`,
        'Use `3` pairs.',
        'const pairs = 2 ~> const pairs = 3',
        'data lost: 3 of 15',
      ),
    ),
  ],
  512: [
    hands(
      'The number that brings it back',
      'A fourth disk stores the XOR of the other three. If one breaks, the XOR of the rest gives you exactly the missing one.',
      python(
        `disks = ["cat", "dog", "owl"]
broken = 1  # try 0

parity = [0, 0, 0]
for word in disks:
    for i in range(3):
        parity[i] ^= ord(word[i])
print("parity:", parity)

rest = [w for n, w in enumerate(disks) if n != broken]
back = list(parity)
for word in rest:
    for i in range(3):
        # What went in twice cancels itself out.
        back[i] ^= ord(word[i])
print("brought back:", "".join(chr(n) for n in back))`,
        'Break the first one: set `broken` to `0`.',
        'broken = 1 ~> broken = 0',
        'brought back: cat',
      ),
    ),
    hands(
      'The missing bit',
      'Two bits are still there, and the parity bit, too. Only one value fits.',
      lab('Pick the bit that makes the sum right again.'),
    ),
  ],
} as Record<number, [Page, Page]>
