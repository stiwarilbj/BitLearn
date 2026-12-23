import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  833: [
    hands(
      'Sent, delivered, read',
      'One check mark can mean three things. Each means that the message got a bit further, and they should never be mixed up.',
      python(
        `phone_on = False  # the receiver's phone, try True
opened = False
log = []

def send(text):
    log.append(text)  # safely stored on the server
    state = "sent"
    if phone_on:
        state = "delivered"  # the phone has confirmed it
        if opened:
            state = "read"
    return state

marks = {"sent": "one check", "delivered": "two checks",
         "read": "two blue checks"}
state = send("See you at eight!")
print(state, "-", marks[state])
# Even if the phone is off, nothing gets lost.
print("stored:", log)`,
        'Switch the other phone on: set `phone_on` to `True`.',
        'phone_on = False ~> phone_on = True',
        'delivered',
      ),
    ),
    hands(
      'How many stations before the check mark?',
      'The check mark appears when the server has stored the message. Every stop on the way there takes time.',
      lab('Find the most stops with at most 103 ms until the check mark.'),
    ),
  ],
  834: [
    hands(
      'Which door is Ben behind?',
      'Every phone holds a connection to one of the servers. To reach Ben, you first have to know which one that is.',
      python(
        `where = {"Ann": "A", "Ben": "C", "Cy": None}  # try "B" for Ben

def deliver(sender, receiver, text):
    here, there = where[sender], where[receiver]
    if there is None:
        # Not online, so it waits in the history.
        return receiver + " is offline, it's in the history"
    if here == there:
        return "stays on " + here + ", " + receiver + " gets " + text
    return "from " + here + " to " + there + ", " + receiver \\
        + " gets " + text

print(deliver("Ann", "Ben", "'hi'"))
print(deliver("Ann", "Cy", "'hello?'"))`,
        'Let Ben move to server `"B"`.',
        '"Ben": "C" ~> "Ben": "B"',
        'from A to B',
      ),
    ),
    hands(
      'Not too many on one server',
      'Each open connection needs a bit of memory. So you spread them out.',
      lab('Find the fewest servers with at most 8,000 connections each.'),
    ),
  ],
  835: [
    hands(
      'In which order was it said?',
      'Clocks on phones are often wrong. So the room itself hands out the numbers, and everybody sorts by them.',
      python(
        `by = "clock"  # try "number"
wrong_by = {"Ann": 0, "Ben": -10}  # minutes, Ben's clock is slow

room = []
def say(minute, who, text):
    room.append({
        "number": len(room) + 1,  # counted in one single place
        "clock": minute + wrong_by[who],
        "text": text,
    })

say(3, "Ann", "Shall we go?")
say(4, "Ben", "Yes!")
say(5, "Ann", "Great")

room.sort(key=lambda m: m[by])
print(" | ".join(m["text"] for m in room))`,
        'Sort by the numbers of the room: `by = "number"`.',
        'by = "clock" ~> by = "number"',
        'Shall we go? | Yes! | Great',
      ),
    ),
    hands(
      'How many rooms at the same time?',
      'Each busy room writes a lot of messages. Together, they shouldn’t be too much for the log.',
      lab('Find the most busy rooms with at most 750 messages per second.'),
    ),
  ],
  836: [
    hands(
      'Did it get through?',
      'Your train is in a tunnel, and there’s no confirmation. The app sends the message again. A number that it makes up itself prevents doubles.',
      js(
        `const withNumber = true // try false
const chat = []
const seen = new Map()

function receive(message) {
  if (message.number && seen.has(message.number)) {
    return seen.get(message.number) // the same answer once more
  }
  chat.push(message.text)
  if (message.number) seen.set(message.number, chat.length)
  return chat.length
}

const message = { text: 'On my way' }
if (withNumber) message.number = 'ann-17' // made up on the phone

receive(message) // stored, but the answer gets lost in the tunnel
receive(message) // so the phone tries again
console.log('in the chat:', chat.length, chat)`,
        'Forget the number: set `withNumber` to `false`.',
        'const withNumber = true ~> const withNumber = false',
        'in the chat: 2',
      ),
    ),
    hands(
      'Trying costs something, too',
      'Each attempt is one more request. With many people in many tunnels, that adds up.',
      lab('Find the most attempts with at most 1,200 requests per second.'),
    ),
  ],
  837: [
    hands(
      'What did I miss?',
      'After the flight, your phone knows how far it got. It only asks for what’s missing, and not for the whole history.',
      python(
        `have = [40, 41, 43]  # 42 got lost somewhere
server = [38, 39, 40, 41, 42, 43, 44, 45]

# How far is it complete, without a gap?
complete = have[0]
while complete + 1 in have:
    complete += 1

start = have[-1]  # try complete
get = [n for n in server if n > start and n not in have]
print("complete up to:", complete)
print("get:", get)

missing = [n for n in server if n >= have[0] and n not in have + get]
print("still missing:", missing or "nothing")`,
        'Fill the gap, too: start from the last one without a gap.',
        'have[-1] ~> complete',
        'get: [42, 44, 45]',
      ),
    ),
    hands(
      'In what portions?',
      'Hundreds of messages are waiting. Small portions mean many trips, large ones take longer to arrive.',
      lab('Find the smallest portion with at most 24 trips.'),
    ),
  ],
  838: [
    hands(
      'Who’s really there?',
      'Nobody signs out when they lose the connection. So the phone says “I’m still here” every ten seconds. If that stops, the green dot goes out by itself.',
      python(
        `patience = 15  # seconds without a sign, try 35
signs = [0, 10, 20]  # then the laptop is closed

last, row, gone = 0, [], None
for second in range(0, 61):
    if second in signs:
        last = second
    online = second - last <= patience
    if not online and gone is None:
        gone = second
    if second % 5 == 0:
        row.append("green" if online else "gray")

grid([row], "The green dot, every 5 seconds")
# Too short, and it flickers. Too long, and it lies.
print("gone at second", gone)`,
        'Be more patient: `patience = 35`.',
        'patience = 15 ~> patience = 35',
        'gone at second 56',
      ),
    ),
    hands(
      'When does the dot go out?',
      'A few missed signs are normal. After a few more, somebody is really gone.',
      lab('Find the most missed signs with at most 40 seconds until the dot goes out.'),
    ),
  ],
  839: [
    hands(
      'The photo takes another road',
      'A photo is a thousand times as large as a message. It goes directly to a storage service, and the chat only gets a link.',
      python(
        `extra = True  # its own road for photos? try False
wire = 2_000_000  # bytes per second
photo, text = 8_000_000, 200

line = []
if extra:
    line.append(("link to the photo", 300))
else:
    line.append(("the photo itself", photo))
line.append(("'nice view'", text))

time = 0
for name, size in line:
    if name == "'nice view'":
        # Everything before it in the line has to go first.
        print("the text waits:", round(time, 1), "s")
    time += size / wire
    print("sent:", name)`,
        'Send it through the chat: set `extra` to `False`.',
        'extra = True ~> extra = False',
        'the text waits: 4.0',
      ),
    ),
    hands(
      'Who loads what?',
      'Not everyone needs the large version. A small preview is often enough.',
      lab('Find the most downloads with at most 40 MB.'),
    ),
  ],
  840: [
    hands(
      'Everybody comes back at once',
      'The network at the airport is back. If all phones reconnect in the same second, it breaks down again. A bit of chance spreads them out.',
      python(
        `import random
random.seed(1)
spread = 1  # seconds, try 10
phones = 80
can_do = 20  # per second

seconds = [0] * 12
for phone in range(phones):
    # Everyone picks a moment by chance.
    seconds[int(random.random() * spread)] += 1

chart(seconds, "Connections in each second")
print("busiest second:", max(seconds))
print("too many" if max(seconds) > can_do else "that works")`,
        'Spread them over `10` seconds.',
        'spread = 1 ~> spread = 10',
        'busiest second: 12',
      ),
    ),
    hands(
      'A window that’s wide enough',
      'The wider the window, the calmer it gets. But the last ones have to wait longer.',
      lab('Find the shortest window with at most 1,500 connections per second.'),
    ),
  ],
} as Record<number, [Page, Page]>
