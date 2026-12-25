import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1289: [
    hands(
      'Close the right doors',
      'This machine runs a shop, and it’s also where you log in to look after it. Decide for each door whether its program runs and who may use it. Then knock as a stranger.',
      sim(
        'doors',
        {},
        'Let everybody into the shop and yourself in from the office. Strangers find nothing else, and the database keeps running.',
        'shop=1 login=1 leaks=0 base=1',
      ),
    ),
    hands(
      'Write a firewall',
      'The rules are read from the top, and the first one that fits decides. That’s all there is to it, and it’s why the order matters so much.',
      python(
        `rules = [
    ("allow", 443, "anywhere"),
    ("allow", 22, "office"),
    ("deny", "any", "anywhere"),
]

def decide(port, came_from):
    for action, rule_port, place in rules:
        port_fits = rule_port in (port, "any")
        place_fits = place in (came_from, "anywhere")
        # The first rule that fits has the last word.
        if port_fits and place_fits:
            return action

print("customer, 443:", decide(443, "home"))
print("you, 22:", decide(22, "office"))
print("stranger, 22:", decide(22, "far away"))
print("database, 5432:", decide(5432, "far away"))`,
        'A colleague puts `("allow", "any", "anywhere"),` at the top. What does that do to the database?',
        'rules = [ ~> rules = [\\n    ("allow", "any", "anywhere"),',
        'database, 5432: allow',
      ),
    ),
  ],
  1290: [
    hands(
      'Count the round trips',
      'Each arrow needs half a round trip. Try the four kinds of visits with the same distance, and then move the server to the other side of the world.',
      sim(
        'shake',
        {},
        'With a round trip of at least 150 ms, let the page begin after 300 ms or less.',
        'rtt>=150 first<=300',
      ),
    ),
    hands(
      'What a first visit costs',
      'The program lists every errand before the first word of a page. Each one waits for the one before it, so the distance counts several times.',
      js(
        `const roundTrip = 150    // milliseconds

const firstVisit = ["name", "hello", "lock", "page"]
const nextVisit = ["page"]

function waitFor(errands) {
  let ms = 0
  for (const errand of errands) {
    ms += roundTrip
    console.log(" ", errand, "done after", ms, "ms")
  }
}

console.log("First visit")
waitFor(firstVisit)
// The connection is still open, so the small talk is over.
console.log("Next page")
waitFor(nextVisit)`,
        'Bring the server closer, with a round trip of `20`.',
        'roundTrip = 150 ~> roundTrip = 20',
        'page done after 80 ms',
      ),
    ),
  ],
  1291: [
    hands(
      'Lose a packet on purpose',
      'Tap any of the eight packets to lose it. Watch how the receiver complains, and when the sender understands. Not every packet costs the same.',
      sim(
        'resend',
        {},
        'Lose just one packet, and pick the one that costs more than 250 ms.',
        'lost=1 late>250',
      ),
    ),
    hands(
      'Be the receiver',
      'Pieces arrive in any order. The receiver hands over everything without a gap, keeps the rest, and always says which piece it’s waiting for.',
      python(
        `arriving = [
    (1, "The "), (2, "lamp "), (4, "on "), (5, "Friday"),
    (3, "arrives "),
]

kept = {}
waiting_for = 1
text = ""

for number, piece in arriving:
    kept[number] = piece
    # Hand over whatever is complete now.
    while waiting_for in kept:
        text += kept.pop(waiting_for)
        waiting_for += 1
    print(f"got {number}, waiting for {waiting_for}: {text}")

print("on hold:", len(kept), "pieces")`,
        'Lose piece 3: delete `(3, "arrives "),` and see where the text stops.',
        '    (3, "arrives "),\n ~> ',
        'on hold: 2 pieces',
      ),
    ),
  ],
  1292: [
    hands(
      'Fill the line',
      'Yellow pieces travel out, and green receipts come back. The sender may only have so much on the way. Give it more, and watch the gaps close.',
      sim(
        'convoy',
        {},
        'Fill this line completely, with a round trip of 200 ms or more.',
        'fill>=100 rtt>=200',
      ),
    ),
    hands(
      'Double it until it’s done',
      'A new connection doesn’t know the line yet. It starts with ten packets and doubles the number with each round trip. Count the trips for a small and a large file.',
      python(
        `packet = 1460          # bytes
round_trip = 100       # milliseconds

def download(kilobytes):
    left = kilobytes * 1000
    window = 10
    trips = 0
    while left > 0:
        left -= window * packet
        # Everything arrived, so try twice as much.
        window *= 2
        trips += 1
    return trips

for size in [14, 100, 2000]:
    trips = download(size)
    print(f"{size} KB: {trips} trips, {trips * round_trip} ms")`,
        'Start with a window of `40` packets.',
        'window = 10 ~> window = 40',
        '100 KB: 2 trips, 200 ms',
      ),
    ),
  ],
  1293: [
    hands(
      'Four downloads, one line',
      'Each line in the chart is a download. They climb, lose a packet, and halve. Then make the first one greedy and see what happens to the others.',
      sim(
        'crowd',
        { habit: 'greedy' },
        'Download 1 stays greedy. Bring the fairness back to at least 90%.',
        'fair>=90 greedy=1 senders>=2',
      ),
    ),
    hands(
      'Two rules make it fair',
      'Add a little, and halve after a loss. Two downloads start far apart, and the program shows how they come together without talking to each other.',
      python(
        `room = 100
first, second = 80, 5

for round in range(60):
    if first + second > room:
        # Too much on the line: both lose a packet and halve.
        first, second = first / 2, second / 2
        print(f"{first:5.1f} {second:5.1f}  apart {first - second:.1f}")
    else:
        # All is well: both try a little more.
        first += 2
        second += 2`,
        'Make the first one greedy: it doesn’t halve anymore, with `first, second = first, second / 2`.',
        'first, second = first / 2, second / 2 ~> first, second = first, second / 2',
        '/apart 8\\d\\.\\d/',
      ),
    ),
  ],
  1294: [
    hands(
      'Race over a bad line',
      'The yellow car is what you see, and the dashed circle is where the other player really is. Drive, and compare what happens when a position gets lost.',
      sim(
        'late',
        {},
        'With at least 10% of the packets lost, never be more than 250 ms behind.',
        'worst<=250 loss>=10',
      ),
    ),
    hands(
      'Play what’s here',
      'A call plays one piece of sound every 20 ms. Whatever isn’t there by then is skipped. The waiting room gives each piece a little more time.',
      js(
        `// When did each piece arrive? null means that it got lost.
const arrived = [31, 48, 95, null, 112, 131, 175, 172]
const waitingRoom = 40

let played = ""
arrived.forEach((time, piece) => {
  const due = piece * 20 + waitingRoom
  const inTime = time !== null && time <= due
  // A missing piece is covered by the sound before it.
  played += inTime ? piece : "~"
})

console.log("played:", played)
console.log("delay:", waitingRoom, "ms")`,
        'Make the waiting room larger, `60` milliseconds.',
        'waitingRoom = 40 ~> waitingRoom = 60',
        'played: 012~4567',
      ),
    ),
  ],
  1295: [
    hands(
      'One gap, three files',
      'Packets of a page, a photo and a song travel mixed on one connection. Tap one to lose it, and see which files have to wait. Then change the road.',
      sim(
        'quic',
        {},
        'Lose a packet, leave the house halfway, and still have everything within 250 ms.',
        'lost>=1 move=1 total<=250',
      ),
    ),
    hands(
      'One row or three?',
      'The same packets arrive at the same times. The only difference is what a piece has to wait for: everything before it, or only its own file.',
      js(
        `// [file, arrives at]. The second photo piece was lost once.
const packets = [
  ["page", 40], ["photo", 50], ["song", 60],
  ["page", 70], ["photo", 170], ["song", 90],
]

function finished(file, oneRow) {
  const last = packets.findLastIndex(([name]) => name === file)
  // In one single row, a piece waits for everything before it.
  const needed = packets
    .slice(0, last + 1)
    .filter(([name]) => oneRow || name === file)
  return Math.max(...needed.map(([name, time]) => time))
}

for (const file of ["page", "photo", "song"]) {
  console.log(file, "TCP:", finished(file, true), "ms")
  console.log(file, "QUIC:", finished(file, false), "ms")
}`,
        'Now lose nothing: let the second photo piece arrive at `80`. Which road wins?',
        '["photo", 170] ~> ["photo", 80]',
        'song TCP: 90 ms\nsong QUIC: 90 ms',
      ),
    ),
  ],
  1296: [
    hands(
      'Keep the concert running',
      'Colors show the quality of each slice, and the blue area below is what’s in reserve. At 40 seconds, somebody at home starts a download. A red line is a freeze.',
      sim(
        'live',
        {},
        'No freeze, at most 12 seconds behind, and at least 3 Mbit/s on average.',
        'stalls=0 behind<=12 quality>=3',
      ),
    ),
    hands(
      'Teach the player to choose',
      'Before each slice, the player looks at how fast the last one came. It takes the largest size that fits with some room to spare.',
      python(
        `sizes = [0.8, 1.6, 3, 6]               # megabits per second
line = [9, 9, 9, 2.4, 2.4, 0.9, 8, 8]  # what the home really gets
careful = 0.8                          # use only this share

reserve = 6.0       # seconds on the shelf
guess = 6
for speed in line:
    fits = [s for s in sizes if s <= guess * careful]
    size = max(fits, default=sizes[0])
    # A slice holds 2 seconds and takes this long to load:
    loading = 2 * size / speed
    reserve = max(0, reserve + 2 - loading)
    frozen = "FREEZE" if reserve == 0 else ""
    print(f"{size} Mbit/s, {reserve:.1f} s left", frozen)
    guess = speed`,
        'Let the player be reckless with `careful = 2`, and look for a freeze.',
        'careful = 0.8 ~> careful = 2',
        'FREEZE',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
