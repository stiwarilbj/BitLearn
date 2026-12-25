import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql, shell } from '../../run/model.ts'

export default {
  1273: [
    hands(
      'Flip the switches',
      'Here are all 32 switches of an address. Flip one on the left and one on the right, and see how differently they count.',
      sim(
        'octets',
        {},
        'This address is public. Turn it into a private one with a single switch.',
        'own=1 flips=1',
      ),
    ),
    hands(
      'From dots to one number',
      'Inside a router, an address is a single number. The program shows the switches of each part and then builds that number, one part after the other.',
      python(
        `address = "192.168.1.10"

number = 0
for part in address.split("."):
    value = int(part)
    # 08b shows eight switches.
    print(f"{value:3} is {value:08b}")
    # Make room for 256 more values, then add this part.
    number = number * 256 + value

print("as one number:", number)`,
        'Look at the computer’s own address, `127.0.0.1`.',
        '192.168.1.10 ~> 127.0.0.1',
        'as one number: 2130706433',
      ),
    ),
  ],
  1274: [
    hands(
      'Give every group a street',
      'An office has one block of 256 addresses for four groups. Tap a block and cut it in half. Each group moves into the smallest block that’s large enough.',
      sim('subnets', {}, 'Give all four groups a block of their own.', 'served=4 guests>=100'),
    ),
    hands(
      'Are they neighbors?',
      'Two addresses share a street if their front bits agree. The program does what your laptop does before it sends a packet.',
      python(
        `def as_number(address):
    number = 0
    for part in address.split("."):
        number = number * 256 + int(part)
    return number

prefix = 24
me = "192.168.1.23"

for other in ["192.168.1.99", "192.168.2.7", "198.51.100.7"]:
    # Cut off the house numbers and compare the streets.
    houses = 2 ** (32 - prefix)
    same = as_number(me) // houses == as_number(other) // houses
    print(other, "is a neighbor" if same else "goes to the router")`,
        'Make the street larger with a prefix of `22`, and see who moves in.',
        'prefix = 24 ~> prefix = 22',
        '192.168.2.7 is a neighbor',
      ),
    ),
  ],
  1275: [
    hands(
      'Run the café for a day',
      'The café has 60 addresses. Yellow ones are in use, and gray ones are still held for people who left. Run the day, then lend for a shorter time.',
      sim(
        'lease',
        {},
        'Serve 150 visitors without turning one away, and with fewer than 600 requests to the router.',
        'away=0 visitors>=150 asked<600',
      ),
    ),
    hands(
      'Which address is free again?',
      'The router keeps its loans in a table. Times are minutes since opening. An address can be lent again once its loan has run out.',
      sql(
        `-- It's minute 90. Whose loan is over?
SELECT address, device, ends_at
FROM loans
WHERE ends_at <= 90
ORDER BY address;`,
        'Look again at minute `120`.',
        'ends_at <= 90 ~> ends_at <= 120',
        'Omar’s laptop',
        'loans(address, device, ends_at): 192.168.1.100, Mia’s phone, 75; 192.168.1.101, Omar’s laptop, 118; 192.168.1.102, Ana’s tablet, 240; 192.168.1.103, Ben’s phone, 90; 192.168.1.104, Kim’s phone, 135',
      ),
    ),
  ],
  1276: [
    hands(
      'Look over the router’s shoulder',
      'Let two devices ask a shop and watch what the router writes on the packet. Then let the shop answer, and let a friend knock from outside.',
      sim('nat', {}, 'Let the friend outside reach the console.', 'guest>=1'),
    ),
    hands(
      'Write the notebook yourself',
      'A `Map` is all a router needs for this job. The key is the door number outside, and the value says who’s behind it.',
      js(
        `const notebook = new Map()
let nextDoor = 50000

function goingOut(device, port) {
  const door = nextDoor++
  notebook.set(door, device + ":" + port)
  return door
}
function comingIn(door) {
  // No note, no way in
  return notebook.get(door) ?? "dropped"
}

const laptopDoor = goingOut("laptop", 1024)
const phoneDoor = goingOut("phone", 1024)

console.log(phoneDoor, "goes to", comingIn(phoneDoor))
console.log(25565, "goes to", comingIn(25565))`,
        'Before the last two lines, add a fixed note for door 25565: `notebook.set(25565, "console:25565")`.',
        'const phoneDoor = goingOut("phone", 1024) ~> const phoneDoor = goingOut("phone", 1024)\\nnotebook.set(25565, "console:25565")',
        '25565 goes to console:25565',
      ),
    ),
  ],
  1277: [
    hands(
      'Two ways race for a page',
      'This hotel offers IPv6, but behind the lobby it leads nowhere. Open the page and see how long the browser is stuck. Then let both ways race.',
      sim(
        'eyeballs',
        { broken: true, both: false },
        'Open the page in under 400 ms, although the IPv6 way stays broken.',
        'total<400 broken=1',
      ),
    ),
    hands(
      'Shorten a long address',
      'The two rules for writing IPv6 fit in a few lines: drop zeros at the front of each group, then fold the longest row of empty groups into two colons.',
      js(
        `const long = "2001:0db8:0000:0000:0000:0000:0000:0001"

// Rule 1: no zeros at the front of a group
const groups = long.split(":").map(g => g.replace(/^0+(?=.)/, ""))
console.log(groups.join(":"))

// Rule 2: the longest row of empty groups becomes ::
const text = groups.join(":")
const rows = text.match(/(^|:)0(:0)+(:|$)/g) ?? []
const longest = rows.sort((a, b) => b.length - a.length)[0]
console.log(longest ? text.replace(longest, "::") : text)`,
        'Shorten a printer’s address: `"fe80:0000:0000:0000:0000:0000:0a00:0042"`.',
        '"2001:0db8:0000:0000:0000:0000:0000:0001" ~> "fe80:0000:0000:0000:0000:0000:0a00:0042"',
        'fe80::a00:42',
      ),
    ),
  ],
  1278: [
    hands(
      'Read the table like a router',
      'Choose a packet and see which rows fit its address. Green bits agree, red ones don’t. Delete a row, and the packet takes the next best one.',
      sim(
        'forward',
        {},
        'The 64 machines from 10.4.7.192 up have moved. Send exactly those to the new building.',
        'moved=64',
      ),
    ),
    hands(
      'The longest match wins',
      'This is the heart of a router. It keeps every row that fits and then takes the one with the most matching bits.',
      python(
        `def bits(address):
    return "".join(f"{int(p):08b}" for p in address.split("."))

routes = [
    ("0.0.0.0", 0, "internet"),
    ("10.0.0.0", 8, "main office"),
    ("10.4.0.0", 16, "warehouse"),
]

for packet in ["10.4.9.3", "10.8.1.1", "198.51.100.7"]:
    # A row fits if its first bits are the same.
    fits = [(size, way) for net, size, way in routes
            if bits(net)[:size] == bits(packet)[:size]]
    print(packet, "->", max(fits)[1])`,
        'Add a row for a single machine: `("10.4.9.3", 32, "repair shop"),`.',
        '("10.4.0.0", 16, "warehouse"), ~> ("10.4.0.0", 16, "warehouse"),\\n    ("10.4.9.3", 32, "repair shop"),',
        '10.4.9.3 -> repair shop',
      ),
    ),
  ],
  1279: [
    hands(
      'Win the visitors back',
      'An impostor has claimed a smaller part of the video site’s block. Red networks now send their traffic to the wrong place. Find a way to help them.',
      sim(
        'hijack',
        { fake: 'part' },
        'Bring all networks back while the impostor keeps on lying.',
        'wrong=0 fake=2',
      ),
    ),
    hands(
      'How a network decides',
      'Each story has a block size and a list of the networks it came through. Larger numbers after the slash mean smaller blocks, and those are compared first.',
      js(
        `const stories = [
  { from: "North", size: 22, path: ["North", "Video"] },
  { from: "Coast", size: 22, path: ["Coast", "North", "Video"] },
  { from: "Carrier C", size: 24, path: ["Carrier C", "Impostor"] },
]

// Smaller block first, then the shorter way
stories.sort((a, b) =>
  b.size - a.size || a.path.length - b.path.length)

const best = stories[0]
console.log("Next step:", best.from)
console.log("Ends at:", best.path.at(-1))`,
        'Let the real site answer over North with a `size` of 25.',
        '{ from: "North", size: 22, ~> { from: "North", size: 25,',
        'Ends at: Video',
      ),
    ),
  ],
  1280: [
    hands(
      'Repair the map',
      'Each line is a cable. Red dots are cut off, and thick red lines carry more than they can. Tap a city to see its way to Frankfurt.',
      sim(
        'cables',
        { cut: ['Lisbon–Lagos'] },
        'Leave the cable broken. Lay one spare so that nobody is cut off and nothing is too full.',
        'cuts>=1 offline=0 full=0',
      ),
    ),
    hands(
      'Trace the detour',
      'Run the program on this small pretend internet and look for the step where the time jumps. That’s where the packets leave the usual way.',
      shell(
        `# Which way do our packets take today?
traceroute files.example

# Is the clinic's own router all right?
ping -c 2 192.168.1.1`,
        'Trace the way to `mirror.example` as well. It stands in Lagos.',
        'traceroute files.example ~> traceroute files.example\\ntraceroute mirror.example',
        '/mirror\\.example \\(198\\.51\\.100\\.9\\)\\s+[\\d.]+ ms/',
        `@name files.example A 198.51.100.40 300
@name mirror.example A 198.51.100.9 300
@route 192.168.1.1 router.clinic/192.168.1.1/1
@route 198.51.100.40 router.clinic/192.168.1.1/1 lagos.carrier.example/203.0.113.1/4 capetown.carrier.example/203.0.113.9/38 nairobi.carrier.example/203.0.113.17/142 files.example/198.51.100.40/214
@route 198.51.100.9 router.clinic/192.168.1.1/1 lagos.carrier.example/203.0.113.1/4 mirror.example/198.51.100.9/6`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
