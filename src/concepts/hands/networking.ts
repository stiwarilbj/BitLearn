import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  737: [
    hands(
      'How long is the old address still used?',
      'Computers remember an address for a while. When you change it, they go on using the old one until that time is up.',
      python(
        `ttl = 60  # minutes it may be remembered, try 5
move = 10 * 60  # you change the address at 10:00

latest = 0
for looked_up in (9 * 60 + 35, 9 * 60 + 59, 10 * 60 + 1):
    until = looked_up + ttl
    old = looked_up < move
    clock = str(looked_up // 60) + ":" + str(100 + looked_up % 60)[1:]
    print("looked up at", clock, "- gets the",
          "old one" if old else "new one")
    if old:
        latest = max(latest, move + ttl)

# In the worst case, someone looked it up right before the change.
print("old address until: " + str(latest // 60) + ":"
      + str(100 + latest % 60)[1:])`,
        'Lower the time a day before: `ttl = 5`.',
        'ttl = 60 ~> ttl = 5',
        'old address until: 10:05',
      ),
    ),
    hands(
      'The first one who gets the new address',
      'An address was looked up and is remembered for a few minutes. In the meantime, it changes.',
      lab('Find the first question that fetches the new address.'),
    ),
  ],
  738: [
    hands(
      'Everyone knows who’s next',
      'Nobody knows all the addresses. But each server knows who to ask next, from the root down to the one that has the answer.',
      python(
        `servers = {
    "root": {"com": "the com server"},
    "the com server": {"example.com": "example's own server"},
    "example's own server": {"www.example.com": "93.184.215.14"},
}
name = "www.example.com"  # try "shop.example.com"

parts, ask = name.split("."), "root"
for n in range(1, len(parts) + 1):
    part = ".".join(parts[-n:])  # com, example.com, www.example.com
    answer = servers[ask].get(part)
    print("ask", ask, "for", part, "->", answer or "doesn't exist")
    if not answer:
        break
    ask = answer  # nobody knows it all, only who's next`,
        'Look for something that doesn’t exist: `"shop.example.com"`.',
        'name = "www.example.com" ~> name = "shop.example.com"',
        "doesn't exist",
      ),
    ),
    hands(
      'The second time is quick',
      'The one who asks for you remembers all the stops. So the second question often takes a single trip, and the third none at all.',
      js(
        `const questions = ['www.example.com', 'mail.example.com']
const known = new Set()
let trips = 0

for (const name of questions) {
  const parts = name.split('.')
  const stops = parts.map((_, i) => parts.slice(-i - 1).join('.'))
  let count = 0
  for (const stop of stops) {
    if (known.has(stop)) continue // still remembered
    known.add(stop)
    count++
  }
  console.log(name, 'takes', count, count === 1 ? 'trip' : 'trips')
  trips += count
}
console.log('trips:', trips)`,
        "Ask for `'www.example.com'` again.",
        "['www.example.com', 'mail.example.com'] ~> ['www.example.com', 'www.example.com']",
        'trips: 3',
      ),
    ),
  ],
  739: [
    hands(
      'The most precise road sign wins',
      'Several entries can fit an address. The router takes the one that matches the most bits, because it knows best.',
      python(
        `routes = {"10.0.0.0/8": "A", "10.1.0.0/16": "B",
          "10.1.2.0/24": "C", "0.0.0.0/0": "D"}
to = "10.1.2.7"  # try "10.2.0.9"

def number(address):
    n = 0
    for part in address.split("."):
        n = n * 256 + int(part)
    return n

best = -1
for route, exit_ in routes.items():
    start, bits = route.split("/")
    rest = 32 - int(bits)  # this many bits don't matter
    if number(to) >> rest == number(start) >> rest:
        print(route, "fits:", bits, "bits")
        if int(bits) > best:
            best, choice = int(bits), exit_

print("goes to:", choice)`,
        'Send it to `"10.2.0.9"`.',
        'to = "10.1.2.7" ~> to = "10.2.0.9"',
        'goes to: A',
      ),
    ),
    hands(
      'Get it out through C',
      'Three addresses, and several signs that could fit. Look for the one that leads through C.',
      lab('Send the packet through exit C.'),
    ),
  ],
  740: [
    hands(
      'One door, many conversations',
      'A server listens on a single port. It can tell the conversations apart because each one has another address or another port on the other side.',
      python(
        `arrivals = [
    ("Ann", 50001, "hello"),
    ("Ann", 50002, "a second tab"),  # try 50001
    ("Ben", 50001, "hi there"),
]

conversations = {}
for who, port, text in arrivals:
    # All of them go to the same port 443 on the server.
    key = (who, port, "server", 443)
    conversations.setdefault(key, []).append(text)

for key, texts in conversations.items():
    print(key[0], key[1], "->", texts)
print("conversations:", len(conversations))`,
        'Use the same port for the second tab: `50001`.',
        '50002 ~> 50001',
        'conversations: 2',
      ),
    ),
    hands(
      'What makes it a new one?',
      'Both sides together name a conversation. If a single one of the four parts is different, it’s another conversation.',
      js(
        `const open = { from: '10.0.0.7', port: 50001 }
const next = { from: '10.0.0.7', port: 50001 } // try '10.0.0.8'
const server = { to: '93.184.215.14', serverPort: 443 }

const a = { ...open, ...server }
const b = { ...next, ...server }
const different = Object.keys(a).filter((k) => a[k] !== b[k])

console.log(Object.values(a).join(' '))
console.log(Object.values(b).join(' '))
// One different part is enough.
if (different.length) console.log('new conversation:', different.join())
else console.log('the same conversation goes on')`,
        "Change only the address of the client: `'10.0.0.8'`.",
        "from: '10.0.0.7', port: 50001 } // ~> from: '10.0.0.8', port: 50001 } //",
        'new conversation: from',
      ),
    ),
  ],
  741: [
    hands(
      'Three steps to a conversation',
      'Before the first byte, both sides agree on where they start counting. Each one confirms the other’s number plus one.',
      python(
        `answer_lost = False  # try True
client, server = 700, 300  # where each one starts to count

print("client: SYN, I start at", client)
if answer_lost:
    print("... silence")
    print("client: SYN again, I start at", client)
    print("no connection yet, and it only cost time")
else:
    # Plus one means: I got it, go on with this one.
    print("server: SYN, I start at", server, "and ACK", client + 1)
    print("client: ACK", server + 1)
    print("connected, the first byte is number", client + 1)`,
        'Let the server’s answer get lost: set it to `True`.',
        'answer_lost = False ~> answer_lost = True',
        'no connection',
      ),
    ),
    hands(
      'Confirm it',
      'The client has said that it starts at 7. The server confirms that by naming the number it expects next.',
      lab('Choose the right number for the confirmation.'),
    ),
  ],
  742: [
    hands(
      'One gap stops everything',
      'Packets may arrive in any order. The program only gets what’s complete from the start, and everything after a gap has to wait.',
      python(
        `text = {1: "Once", 2: " upon", 3: " a", 4: " ti", 5: "me"}
arrived = [1, 2, 5, 4]  # 3 got lost, try adding it

waiting, next_, readable = set(), 1, ""
for n in arrived:
    waiting.add(n)
    while next_ in waiting:
        waiting.remove(next_)
        readable += text[next_]
        next_ += 1
    # The sender always hears which one is missing first.
    print("got", n, "- please send", next_)

print("readable:", readable)
print("waiting behind the gap:", sorted(waiting))`,
        'Let packet 3 arrive as well: `[1, 2, 5, 4, 3]`.',
        'arrived = [1, 2, 5, 4] ~> arrived = [1, 2, 5, 4, 3]',
        'readable: Once upon a time',
      ),
    ),
    hands(
      'Fill it bit by bit',
      'Some bytes are missing in the middle. With each one that arrives, the gap moves.',
      lab('Fill it until byte 6 is the first missing one.'),
    ),
  ],
  743: [
    hands(
      'What do you do with a late one?',
      'In a game, only the newest position counts. A message that comes late is worthless, and waiting for it would only make things worse.',
      python(
        `wait = False  # try True, like TCP
arrives = {1: 10, 2: 95, 3: 30, 4: 40, 5: 50}  # ms, 2 is late

shown, on_time, blocked_until = [], 0, 0
for n, ms in arrives.items():
    planned = n * 10 + 5
    if wait:
        blocked_until = max(blocked_until, ms)  # nobody overtakes
        ms = blocked_until
    if ms <= planned:
        on_time += 1
        shown.append("green")
    else:
        shown.append("orange" if wait else "gray")

grid([shown], "Orange comes too late, gray is skipped")
print("shown on time:", on_time, "of", len(arrives))`,
        'Wait for each one, in order: set `wait` to `True`.',
        'wait = False ~> wait = True',
        'shown on time: 1 of 5',
      ),
    ),
    hands(
      'Which one is the newest?',
      'The messages arrive mixed up. Each one has a number that says when it was sent.',
      lab('Always show the newest position right away.'),
    ),
  ],
  744: [
    hands(
      'Where do 240 ms go?',
      'The answer is tiny and the wire is fast. Still, it takes a while, because the two sides have to talk back and forth several times.',
      python(
        `mbit = 100  # try 1000
trip = 60  # ms there and back
size = 5  # kilobytes

parts = {
    "look up the address": trip,
    "connect": trip,
    "encrypt": trip,
    "ask and wait": trip,
    "send": round(size * 8 / mbit, 2),
}
chart(parts, "ms")

# Four conversations, and hardly any data
print("send:", parts["send"], "ms")
print("total:", round(sum(parts.values()), 1), "ms")`,
        'Take a wire that’s ten times as fast: `mbit = 1000`.',
        'mbit = 100 ~> mbit = 1000',
        'total: 240.0 ms',
      ),
    ),
    hands(
      'A single round trip',
      'If you already know the address, or the connection is still open, whole steps drop out.',
      lab('Get the request down to one round trip.'),
    ),
  ],
} as Record<number, [Page, Page]>
