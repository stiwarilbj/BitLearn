import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  121: [
    hands(
      'Which shelf holds the key?',
      'Three servers share the numbers from 0 to 99. Each one owns a range, so finding a key takes one look at the borders.',
      python(
        `borders = [30, 70, 100]  # each server ends below its number, try 50
servers = "ABC"

def owner(key):
    for server, end in zip(servers, borders):
        if key < end:
            return server

for key in (5, 42, 69, 88):
    print(key, "->", owner(key))`,
        'Move the first border: change `30` to `50`. Who holds key 42 now?',
        'borders = [30, 70, 100] ~> borders = [50, 70, 100]',
        '42 -> A',
      ),
    ),
    hands(
      'Ask only the servers you need',
      'A search for a range of keys has to visit every server whose shelf overlaps with it. Short ranges touch one. Long ones touch several.',
      sql(
        `-- How many keys of the search does each shard hold?
SELECT CASE WHEN key < 30 THEN 'A'
            WHEN key < 70 THEN 'B'
            ELSE 'C' END AS shard,
       COUNT(*) AS keys_found
FROM items
WHERE key BETWEEN 27 AND 62 -- try 35
GROUP BY shard;`,
        'Search a short range: from `35` to `62`.',
        'BETWEEN 27 AND 62 ~> BETWEEN 35 AND 62',
        '/shard \\| keys_found\\nB \\| \\d+(?![^]*\\n[AC] )/',
        'items(key): 3; 28; 29; 30; 37; 41; 48; 55; 62; 69; 71; 90',
      ),
    ),
  ],
  122: [
    hands(
      'Deal the keys like cards',
      'Divide the key by the number of buckets and look at the remainder. Neighbors end up in different buckets, so no single one gets a whole crowd.',
      python(
        `keys = [20, 21, 22, 23, 24, 25, 26, 27]
buckets = 4  # try 5

shelves = {b: [] for b in range(buckets)}
for key in keys:
    # The remainder is always smaller than the number of buckets.
    shelves[key % buckets].append(key)

for bucket, inside in shelves.items():
    print("bucket", bucket, inside)`,
        'Use `5` buckets and see who moves.',
        'buckets = 4 ~> buckets = 5',
        'bucket 4',
      ),
    ),
    hands(
      'Hunt for a bucket',
      'Now go the other way. You want a certain bucket, so step through the keys until the remainder fits.',
      lab('Find the first key from 20 on that lands in bucket 2.'),
    ),
  ],
  123: [
    hands(
      'More servers don’t help the star',
      'One page gets almost all visits, and it lives on one server. Add as many servers as you like. The star doesn’t move.',
      python(
        `servers = 4  # try 20
visits = {"Zoe": 9000, "Ann": 100, "Bo": 120, "Cy": 90, "Dee": 110}

load = [0] * servers
for place, (name, count) in enumerate(visits.items()):
    # One owner per page, so all its visits go there.
    load[place % servers] += count

print(servers, "servers, the busiest gets", max(load))
chart(load, "Visits per server")`,
        'Add servers: set `servers` to `20`. Does the busiest one get relief?',
        'servers = 4 ~> servers = 20',
        '20 servers',
      ),
    ),
    hands(
      'Give the star some doubles',
      'A copy of the page on several servers lets the visitors spread out. Each copy can handle only so much.',
      lab('Find the smallest number of copies that can take 900 reads per second.'),
    ),
  ],
  124: [
    hands(
      'Try three shard keys',
      'A shop shows people their own orders. Watch how many servers one visit has to ask with each shard key.',
      python(
        `orders = [("Mia", "Mon"), ("Tom", "Mon"), ("Mia", "Tue"),
          ("Ida", "Tue"), ("Mia", "Fri"), ("Tom", "Fri")]
shard_by = "date"  # try "customer"

def shard(order):
    customer, date = order
    text = customer if shard_by == "customer" else date
    return sum(ord(letter) for letter in text) % 4

# Mia opens "My orders".
asked = {shard(order) for order in orders if order[0] == "Mia"}
print("servers asked:", len(asked), sorted(asked))`,
        'Shard by customer: set `shard_by` to `"customer"`.',
        'shard_by = "date" ~> shard_by = "customer"',
        'servers asked: 1',
      ),
    ),
    hands(
      'One shard or all of them?',
      'The router knows only the customer. If the question names one, it goes straight to one shard. If not, everybody has to look.',
      js(
        `const question = { product: 'lamp', year: 2026 } // try customer: 'Mia'
const shards = 8

function route(question) {
  if (!question.customer) return 'all ' + shards + ' shards'
  // The same name always leads to the same shard.
  let sum = 0
  for (const letter of question.customer) sum += letter.charCodeAt(0)
  return 'one shard: number ' + (sum % shards)
}
console.log('ask', route(question))`,
        "Ask about a customer: use `{ customer: 'Mia', year: 2026 }`.",
        "{ product: 'lamp', year: 2026 } ~> { customer: 'Mia', year: 2026 }",
        'one shard',
      ),
    ),
  ],
  125: [
    hands(
      'Even out two shards',
      'One shard has 80 keys, the other 20. Move half of the difference, and both end up equal.',
      python(
        `shards = [80, 20]  # try 90, 10

difference = shards[0] - shards[1]
# Every key you move shrinks one side and grows the other.
move = difference // 2

shards[0] -= move
shards[1] += move
print("move", move, "keys")
print("now:", shards)`,
        'Start from `[90, 10]`.',
        'shards = [80, 20] ~> shards = [90, 10]',
        'move 40',
      ),
    ),
    hands(
      'Slide the border',
      'Here the border is yours. Slide it, and keys walk over from the full shard to the empty one.',
      lab('Move the border until both shards hold the same number of keys.'),
    ),
  ],
  126: [
    hands(
      'Walk around the ring',
      'Servers and keys sit on one ring from 0 to 99. A key belongs to the first server you meet when you walk clockwise.',
      python(
        `servers = [10, 40, 75]  # try without 40
keys = [5, 22, 38, 60, 90]

def owner(key):
    for server in servers:
        if key <= server:
            return server
    return servers[0]  # past the end, the ring starts again

for key in keys:
    print(key, "-> server", owner(key))`,
        'Remove the server at `40`. Whose keys move?',
        'servers = [10, 40, 75] ~> servers = [10, 75]',
        '22 -> server 75',
      ),
    ),
    hands(
      'A new server moves in',
      'D takes a spot at 35. It takes over the keys right before it, and nobody else notices a thing.',
      js(
        `const keys = [5, 22, 33, 38, 52, 60, 90]
const before = [10, 40, 75]
const spot = 35 // try 55
const after = [...before, spot].sort((a, b) => a - b)

const owner = (servers, key) =>
  servers.find((s) => key <= s) ?? servers[0]

let moved = 0
for (const key of keys) {
  const [old, now] = [owner(before, key), owner(after, key)]
  if (old !== now) moved++
  console.log(key, old === now ? 'stays' : \`moves \${old} -> \${now}\`)
}
console.log('moved:', moved, 'of', keys.length)`,
        'Put D at `55` instead. Who hands over its keys now?',
        'const spot = 35 ~> const spot = 55',
        'moved: 1',
      ),
    ),
  ],
  127: [
    hands(
      'One seat or many',
      `With one spot per server, luck decides who gets a large piece of the ring. Give each server many small spots, and the luck evens out.

There’s a second benefit: when a server fails, its small pieces go to many neighbors instead of one.`,
      python(
        `import random
spots = 1  # per server, try 100

ring = [(random.random(), name) for name in "ABCD"
        for _ in range(spots)]
ring.sort()

share = {name: 0 for name in "ABCD"}
last = 0
for place, name in ring:
    share[name] += place - last  # the piece before this spot
    last = place
share[ring[0][1]] += 1 - last

print(spots, "spots each")
chart({n: round(100 * s) for n, s in share.items()}, "Percent of keys")`,
        'Set `spots` to `100` and compare the bars.',
        'spots = 1 ~> spots = 100',
        '100 spots each',
      ),
    ),
    hands(
      'Hand over a few ranges',
      'A third server joins. It doesn’t take one huge piece, but a few small ones from each of the others.',
      lab('Give C as many ranges as the other two will have.'),
    ),
  ],
  128: [
    hands(
      'Don’t lose the last writes',
      'You copied the data to a new server. While the copy ran, people kept writing. Those writes are in the log, and the new server hasn’t seen them.',
      python(
        `snapshot = {"a": 1, "b": 2}  # the copy, taken at 9:00
log = [("b", 7), ("c", 5)]  # written since then
replay = False  # try True

old_server = dict(snapshot)
for key, value in log:
    old_server[key] = value

new_server = dict(snapshot)
if replay:
    for key, value in log:
        new_server[key] = value

missing = [k for k in old_server if old_server[k] != new_server.get(k)]
print("missing on the new server:", missing or "nothing is missing")`,
        'Replay the log: set `replay` to `True`.',
        'replay = False ~> replay = True',
        'nothing is missing',
      ),
    ),
    hands(
      'Move in the right order',
      'Copy, pause, catch up, switch, resume. The program walks through your plan and reports any write that gets lost.',
      python(
        `plan = ["copy", "pause writes", "catch up", "switch"]

old, new, serving, paused = 0, 0, "old", False
for step in plan:
    if step == "copy":
        new = old
    if step == "pause writes":
        paused = True
    if step == "catch up":
        new = old  # replay everything from the log
    if step == "switch":
        serving = "new"
    if not paused and serving == "old":
        old += 1  # someone writes right after this step
    if step == "catch up" or step == "switch":
        print(step + ":", "old has", old, "new has", new)
print("lost:", old - new)`,
        'Try to skip the pause: remove `"pause writes", `.',
        '"copy", "pause writes", "catch up" ~> "copy", "catch up"',
        'lost: 1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
