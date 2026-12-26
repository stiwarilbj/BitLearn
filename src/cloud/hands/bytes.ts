import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1573: [
    hands(
      'Change four kilobytes',
      'Three shelves, one file. Choose how big it is, how much a change touches and how often that happens. The bars show how much data has to move for it. The three jobs at the top are good places to start.',
      sim(
        'shelves',
        {},
        'Find a job that makes object storage move at least a thousand times as much as necessary.',
        'amp>=1000 moved>0',
      ),
    ),
    hands(
      'Add one line',
      'Object storage only knows two words: put and get. There’s no “add”. So a diary in a single file has to be fetched and stored completely for each new line.',
      js(
        `const storage = {}
let moved = 0            // letters that go over the line
const get = (name) => {
  moved += (storage[name] ?? "").length
  return storage[name] ?? ""
}
const put = (name, text) => {
  moved += text.length
  storage[name] = text
}

for (let day = 1; day <= 100; day++) {
  const line = "day " + day + ": all quiet\\n"
  put("diary", get("diary") + line)      // try put("diary/" + day, line)
}
console.log(Object.keys(storage).length, "files,", moved, "letters")`,
        'Give every line a file of its own: `put("diary/" + day, line)`.',
        'put("diary", get("diary") + line)      // try put("diary/" + day, line) ~> put("diary/" + day, line)',
        '100 files, 1792 letters',
      ),
      'From about 180,000 letters down to 1,792. That’s why logs arrive in many small files, one for every few minutes.',
    ),
  ],
  1574: [
    hands(
      'Search by the first letters',
      'Ten photos, and all the storage can do is list names that begin alike. Type a beginning or tap a yellow line. You can also build the names in another order.',
      sim(
        'prefix',
        {},
        'Find all five photos from Vienna with a single question, and nothing else.',
        'vienna=5 extra=0',
      ),
    ),
    hands(
      'Folders in seven lines',
      'This is how a storage pretends to have folders. It cuts each name at the next slash and shows every piece once.',
      js(
        `const names = ["2025/graz/11.jpg", "2025/vienna/12.jpg",
  "2026/linz/31.jpg", "2026/vienna/34.jpg", "readme.txt"]
const prefix = ""          // try "2026/"

const shown = new Set()
for (const name of names.filter((n) => n.startsWith(prefix))) {
  const slash = name.indexOf("/", prefix.length)
  shown.add(slash < 0 ? name : name.slice(0, slash + 1))
}
console.log([...shown].join("\\n"))`,
        'Open the “folder” `2026/`.',
        'const prefix = ""          // try "2026/" ~> const prefix = "2026/"',
        '2026/linz/\n2026/vienna/',
      ),
      'No folder has been stored anywhere. It’s only a way of looking at names.',
    ),
  ],
  1575: [
    hands(
      'Break some disks',
      'One photo in three houses. At the start, there are three complete copies. Cut the photo into pieces instead, add some spare ones, and break whatever you like.',
      sim(
        'spares',
        {},
        'Turn off a house, break one more disk, and keep the photo, with less than twice its space.',
        'alive=1 dark>=1 broken>=1 space<=1.9',
      ),
    ),
    hands(
      'How can a missing piece come back?',
      'Two pieces and a third that’s computed from both with `^`. This sign compares two numbers bit by bit. Whichever of the three gets lost, the other two still know it.',
      python(
        `first, second = b"OWL ", b"BOOK"
spare = bytes(a ^ b for a, b in zip(first, second))

lost = "nothing"       # try "first" or "second"

if lost == "first":
    first = bytes(s ^ b for s, b in zip(spare, second))
    print("computed again:", first)
if lost == "second":
    second = bytes(s ^ a for s, a in zip(spare, first))
    print("computed again:", second)
print((first + second).decode())`,
        'Lose the `"second"` piece.',
        'lost = "nothing" ~> lost = "second"',
        "computed again: b'BOOK'",
      ),
      'Three pieces instead of four halves. The big storages use the same idea with more pieces and cleverer arithmetic.',
    ),
  ],
  1576: [
    hands(
      'Send a movie from a train',
      'Five gigabytes, and every 90 seconds there’s a tunnel. Whatever is only half sent by then is lost. Decide how big the pieces are and how many travel at once.',
      sim(
        'multipart',
        {},
        'Finish within 4 minutes with at most 100 pieces, despite a tunnel every 90 seconds.',
        'finished<=240 pieces<=100 tunnel=1',
      ),
    ),
    hands(
      'Only what’s missing',
      'The storage keeps a list of the pieces that have arrived. After a break, your program asks for that list and sends the rest.',
      python(
        `pieces = 8
arrived = [1, 2, 3, 6]        # what the storage says it has
start_over = True             # try False

sent = 0
for number in range(1, pieces + 1):
    if start_over or number not in arrived:
        sent += 1
        print("send piece", number)
print(sent, "of", pieces, "sent after the break")`,
        'Don’t start over: set it to `False`.',
        'start_over = True ~> start_over = False',
        '4 of 8 sent after the break',
      ),
      'At the end, the program says “complete”, and only then does the storage put the pieces together. Until that moment, nobody sees half a movie.',
    ),
  ],
  1577: [
    hands(
      'Sign it, wait, cheat',
      'The shop signs a link, and the door only checks the signature and the time. Open the link once in time and once too late. Then change something in it, such as the time.',
      sim(
        'signedlink',
        {},
        'Get in once, come too late once, and get caught cheating once.',
        'open=1 late=1 sign=1',
      ),
    ),
    hands(
      'What the door computes',
      'The secret key never leaves the shop and the door. Everything in the link is signed along with it, so nothing in it can be changed.',
      python(
        `from hashlib import sha256
secret = "owl-key-7"

def sign(path, until):
    text = secret + path + str(until)
    return sha256(text.encode()).digest().hex()[:10]

path, until = "eva/81.jpg", 600
signature = sign(path, until)

until = 600          # a stranger tries 9000
print("link:", path, until, signature)
print("door:", "open" if sign(path, until) == signature else "closed")`,
        'Be the stranger, and give the link more time: `9000`.',
        'until = 600          # ~> until = 9000         #',
        'door: closed',
      ),
      'Real services use a slightly safer recipe called HMAC. The idea is the same: whoever doesn’t know the secret can’t sign.',
    ),
  ],
  1578: [
    hands(
      'A program runs wild',
      'Four files, and each new version either replaces the old one or lies down on top of it. Save and delete a little. Then let the program run wild, and try to get everything back.',
      sim(
        'revisions',
        {},
        'Get all four files back in order after the program has run wild.',
        'wild=1 fine=4',
      ),
    ),
    hands(
      'The newest card wins',
      'With versions, the storage is really a table. A deleted file has a newer row that says so. This question looks for the version that’s worth restoring.',
      sql(
        `-- What did each file look like before Monday, day 8?
SELECT name, MAX(day) AS day, content
FROM versions
WHERE day <= 99            -- try day < 8
GROUP BY name;`,
        'Only look at versions from before day 8.',
        'WHERE day <= 99            -- ~> WHERE day < 8              --',
        '/cover[^\\n]*two owls[^]*prices[^\\n]*from \\$29/',
        'versions(name, day, content): cover, 1, one owl; prices, 2, from $29; cover, 5, two owls; cover, 8, x9$k2; prices, 8, deleted',
      ),
      'You’ve traveled back in time with a single line. It only works because nobody threw anything away.',
    ),
  ],
  1579: [
    hands(
      'When may a photo move?',
      'Each column is a month in the life of a photo, from new on the left to two years old. Move the two lines, and watch what lying there and fetching it cost.',
      sim(
        'coldshelf',
        {},
        'Get below $210 a month. Photos younger than a year should open at once.',
        'cost<=210 waits=0',
      ),
    ),
    hands(
      'Cheap, if it stays long enough',
      'The cellar has a minimum: whatever you put in is paid for 180 days, even if you take it out tomorrow. Is it still the cheapest place?',
      python(
        `# dollars per TB and month, and the minimum in days
places = {"door": (23, 0), "back room": (12, 30), "cellar": (1, 180)}
days = 5             # try 60
moving_in = 5        # dollars per TB, not at the door

for name, (price, minimum) in places.items():
    paid = max(days, minimum) / 30 * price
    if name != "door":
        paid += moving_in
    print(name, round(paid, 1))`,
        'The files stay for `60` days instead of 5.',
        'days = 5             # try 60 ~> days = 60',
        'door 46.0',
      ),
      'For five days, the most expensive shelf is the cheapest one. Test files and temporary copies don’t belong in the cellar.',
    ),
  ],
  1580: [
    hands(
      'Build the path, then play a year',
      'Two million photos, ten terabytes. Six stations lead from the phone to the page, and each of them can be built in another way. Press them, then let the year begin.',
      sim('photovault', {}, 'Survive all five days for at most $250 a month.', 'ok=5 cost<=250'),
    ),
    hands(
      'Which photos have no preview?',
      'A program makes a small preview of each photo. Last night, it crashed. Both lists come from the storage, and comparing them shows what’s left to do.',
      js(
        `const originals = ["11.jpg", "12.jpg", "17.jpg", "19.jpg", "23.jpg"]
const previews = ["11.webp", "12.webp", "19.webp"]

const number = (name) => name            // try name.split(".")[0]

const done = new Set(previews.map(number))
const missing = originals.filter((photo) => !done.has(number(photo)))
console.log("still to do:", missing.join(", "))`,
        'All five seem to be missing, because the endings differ. Compare only the part before the dot.',
        'const number = (name) => name            // try name.split(".")[0] ~> const number = (name) => name.split(".")[0]',
        'still to do: 17.jpg, 23.jpg',
      ),
      'You could also start over with all two million. Comparing the lists first saves almost all of the work.',
    ),
  ],
} as Record<number, [Page, Page]>
