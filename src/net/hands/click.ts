import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql, shell } from '../../run/model.ts'

export default {
  1265: [
    hands(
      'Send a click and pull a plug',
      'Click the link and follow the message from helper to helper. Then unplug one of them and click again. The browser tells you which errand failed.',
      sim(
        'click',
        {},
        'Pull one plug so that the page still opens, only without its pictures.',
        'words=1 pictures=0',
      ),
    ),
    hands(
      'Add up the errands',
      'Every errand of a visit has a price in milliseconds. A browser that has been there before remembers the address and the pictures, and skips those errands.',
      js(
        `const errands = {
  "find the address": 22,
  "shake hands": 40,
  "agree on a lock": 40,
  "ask for the page": 95,
  "fetch the pictures": 60,
}
const remembered = ["find the address"]

let total = 0
for (const [errand, ms] of Object.entries(errands)) {
  // What the browser still knows costs nothing.
  if (remembered.includes(errand)) continue
  total += ms
  console.log(errand, ms, "ms")
}
console.log("open after", total, "ms")`,
        'Let the browser remember `"fetch the pictures"` as well.',
        '["find the address"] ~> ["find the address", "fetch the pictures"]',
        'open after 175 ms',
      ),
    ),
  ],
  1266: [
    hands(
      'Ten parts, or one shared line',
      'First, every home gets a reserved part of the line. Watch how many of them lie idle. Then let everybody send packets, and add homes until a queue appears.',
      sim(
        'share',
        {},
        'Serve at least 35 homes on this line, with a queue in fewer than 1 of 1,000 moments.',
        'homes>=35 busy>=10 shared=1 trouble<0.1',
      ),
    ),
    hands(
      'Watch a line fill up',
      'Each home flips a coin that says “busy” one time in ten. The program does this for 2,000 moments and counts how often more than ten want the line at once.',
      python(
        `import random

homes = 35
busy_share = 0.10
room_for = 10

too_full = 0
for moment in range(2000):
    # Count the homes that are busy right now.
    busy = sum(random.random() < busy_share for home in range(homes))
    if busy > room_for:
        too_full += 1

print(f"{homes} homes: too full in {too_full / 20:.1f}% of all moments")`,
        'Connect 100 homes to the same line and see whether it still works.',
        'homes = 35 ~> homes = 100',
        '/^100 homes: too full in [345]\\d/',
      ),
    ),
  ],
  1267: [
    hands(
      'Four ways to a friend',
      'Pick something to send to a friend 300 kilometers away. On this scale, each mark is many times as long as the one before it. Try the smallest load first and then the largest.',
      sim('haul', {}, 'Find something for which the van full of disks is the fastest way.', 'van=1'),
    ),
    hands(
      'Wait or flow?',
      'The program splits a page load into its two parts: waiting for answers, and the flow of data. Try a line that is ten times as wide, and see which part shrinks.',
      python(
        `megabits_per_second = 100
latency_ms = 40

page_kilobytes = 2500
questions_in_a_row = 12

waiting = questions_in_a_row * latency_ms
flowing = page_kilobytes * 8 / megabits_per_second

print("waiting:", waiting, "ms")
print("flowing:", round(flowing), "ms")
# Which of the two should you work on?
print("together:", round(waiting + flowing), "ms")`,
        'Leave the line as it is, and get by with 3 questions in a row.',
        'questions_in_a_row = 12 ~> questions_in_a_row = 3',
        'together: 320 ms',
      ),
    ),
  ],
  1268: [
    hands(
      'Raise the satellite',
      'A cable runs along the sea floor, and a satellite passes the message overhead. Drag it up from 300 kilometers to where it seems to stand still.',
      sim(
        'orbit',
        { pair: 'atlantic' },
        'Find the height at which the satellite and the cable take about the same time.',
        'gap<=4',
      ),
    ),
    hands(
      'The best ping there can be',
      'Nothing beats light in glass, so distance sets a lower limit for every answer. Compare the limit with what people really measure.',
      js(
        `const kmPerMs = 200    // light in glass

const trips = {
  "London to New York": { km: 5570, measured: 71 },
  "Frankfurt to Singapore": { km: 10260, measured: 158 },
  "Lagos to Lisbon": { km: 3800, measured: 92 },
}

for (const [trip, { km, measured }] of Object.entries(trips)) {
  // There and back again
  const limit = (2 * km) / kmPerMs
  const detour = (measured / limit).toFixed(1)
  console.log(trip, "limit", Math.round(limit), "ms, detour", detour)
}`,
        'Add `"Los Angeles to Sydney"` with 12080 km and 139 ms measured.',
        '"Lagos to Lisbon": { km: 3800, measured: 92 }, ~> "Lagos to Lisbon": { km: 3800, measured: 92 },\\n  "Los Angeles to Sydney": { km: 12080, measured: 139 },',
        'Los Angeles to Sydney limit 121 ms, detour 1.2',
      ),
    ),
  ],
  1269: [
    hands(
      'Move the router',
      'This is a flat from above, and thick lines are concrete. Tap a square to put the router there. Green squares have a good signal, and in red ones hardly anything arrives.',
      sim(
        'wifi',
        {},
        'Give all five devices a usable signal with a single router on the slow band.',
        'good=5 boxes=1',
      ),
    ),
    hands(
      'What a wall costs',
      'Signal strength is counted in decibels. Three fewer means half the power. Doubling the distance costs six, and each wall takes its own share on top.',
      python(
        `from math import log2

start = -40            # next to the router
wall_cost = 8          # one brick wall on the fast band

for meters, walls in [(1, 0), (2, 0), (4, 1), (8, 2)]:
    # Each doubling of the distance costs 6.
    signal = start - 6 * log2(meters) - walls * wall_cost
    usable = "usable" if signal > -67 else "gone"
    print(f"{meters} m, {walls} walls: {signal:.0f} dB, {usable}")`,
        'Switch to the slow band, where a brick wall costs only 4.',
        'wall_cost = 8 ~> wall_cost = 4',
        '8 m, 2 walls: -66 dB, usable',
      ),
    ),
  ],
  1270: [
    hands(
      'Wrap a message',
      'One letter gets four labels before it leaves. Make the message longer and watch the packets below fill up. Then pick a reader to see which label is for them.',
      sim('envelope', {}, 'Bring the labels below 6% of everything that’s sent.', 'share<6'),
    ),
    hands(
      'One letter or a whole line?',
      'Every packet costs 80 bytes of labels, however little is in it. The program sends the same text letter by letter and then collects some letters first.',
      js(
        `const text = "The blue lamp is the nicest one."
const labels = 80    // bytes around every packet

function sentBytes(lettersPerPacket) {
  const packets = Math.ceil(text.length / lettersPerPacket)
  return packets * labels + text.length
}

// How many letters does it wait for?
for (const letters of [1, 4]) {
  console.log(letters, "per packet:", sentBytes(letters), "bytes")
}`,
        'Also try sending 32 letters in a single packet.',
        '[1, 4] ~> [1, 4, 32]',
        '32 per packet: 112 bytes',
      ),
    ),
  ],
  1271: [
    hands(
      'Run a small provider',
      'Your customers use ten gigabits per second, and all of it goes through an expensive carrier. Find cheaper ways for the traffic that has one.',
      sim(
        'peers',
        {},
        'Bring the bill down to $1,700 with an average delay below 10 ms.',
        'cost<=1700 ms<10',
      ),
    ),
    hands(
      'Who should we meet?',
      'A provider keeps a table of where its traffic goes. Networks that also have a cable to the exchange can be reached for free. This query finds the ones worth talking to.',
      sql(
        `-- Traffic we still pay for, although they're at the exchange
SELECT name, gigabits
FROM networks
WHERE paid = 1 AND at_exchange = 1
ORDER BY gigabits DESC;

-- Change this one: how much is that altogether?
SELECT count(*) AS networks
FROM networks
WHERE paid = 1 AND at_exchange = 1;`,
        'Let the second query add up the gigabits with `sum(gigabits)`.',
        'count(*) AS networks ~> sum(gigabits) AS networks',
        '6.4',
        'networks(name, gigabits, at_exchange, paid): Video One, 3.1, 1, 1; Photo World, 1.9, 1, 1; Cloudy, 1.4, 1, 1; Game Hall, 0.8, 0, 1; Old Carrier, 1.2, 0, 1; City Net, 0.6, 1, 0',
      ),
    ),
  ],
  1272: [
    hands(
      'Break a call, then repair it',
      'Three rows show test packets to your router, your provider and the meeting. Make some trouble, see which row turns restless first, and choose a repair that fits.',
      sim(
        'choppy',
        { mess: { oven: true, upload: true } },
        'Bring the call back to 90 or more while the microwave and the upload keep running.',
        'quality>=90 oven=1 upload=1',
      ),
    ),
    hands(
      'Three pings, one culprit',
      'This terminal sits on a small pretend internet. Ping the router first, then the provider, then the meeting, and look at the lost packets.',
      shell(
        `# How is the way to my own router?
ping -c 3 192.168.1.1

# Does the trouble start at the provider?
ping -c 3 gw.fiber.example`,
        'Add a line that sends 5 pings to `meet.example`, and see how many get lost.',
        'ping -c 3 gw.fiber.example ~> ping -c 3 gw.fiber.example\\n\\nping -c 5 meet.example',
        '5 packets transmitted, 4 received, 20% packet loss',
        `@name gw.fiber.example A 100.64.0.1 300
@name meet.example A 198.51.100.20 300
@route 192.168.1.1 router.home/192.168.1.1/2
@route 100.64.0.1 router.home/192.168.1.1/2 gw.fiber.example/100.64.0.1/11
@route 198.51.100.20 router.home/192.168.1.1/2 gw.fiber.example/100.64.0.1/11 meet.example/198.51.100.20/96
@loss 198.51.100.20 20`,
      ),
    ),
  ],
} as Record<number, [Page, Page]>
