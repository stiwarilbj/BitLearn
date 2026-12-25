import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1369: [
    hands(
      'Run three programs at once',
      'One server, two guests, and you decide who moves next. Let Ana knock before the server is ready, then let it open.',
      sim(
        'socket',
        {},
        'Let somebody knock too early, then serve one guest to the end.',
        'refused>=1 served>=1',
      ),
      'While Ana is being served, let Ben connect. The system puts Ben in line, and the program doesn’t know yet.',
    ),
    hands(
      'Teach it to answer',
      'Here’s the inside of a web server. A question comes in as plain text, and an answer goes out as plain text. There’s no more to it.',
      python(
        `pages = {
    "/": "Welcome to the shop",
    "/bread": "Bread, 3.50",
}

def answer(question):
    # "GET /bread HTTP/1.1" has three words
    method, path, version = question.split(" ")
    if path in pages:
        return "200 OK: " + pages[path]
    return "404 Not Found"

for path in ["/", "/bread", "/cake"]:
    question = f"GET {path} HTTP/1.1"
    print(question, "->", answer(question))`,
        'Add a page for `/cake`.',
        '"Bread, 3.50", ~> "Bread, 3.50", "/cake": "Cake, 4.20",',
        '/cake HTTP/1.1 -> 200 OK',
      ),
      'Ask for something with `POST`, too. This server doesn’t care, and a real one should.',
    ),
  ],
  1370: [
    hands(
      'Cut the stream',
      'Three messages go in, and the network cuts wherever it likes. Decide how the receiver finds them again.',
      sim(
        'chunks',
        {},
        'Get all three through, even though one contains a line break.',
        'right>=1 tricky>=1 cuts>=3',
      ),
      'Cut elsewhere a few times. A good rule doesn’t care where the cuts are.',
    ),
    hands(
      'Collect the pieces',
      'This receiver looks for line breaks, which is a good idea. But it forgets the rest of each piece. Watch what becomes of the messages.',
      python(
        `pieces = ["HEL", "LO\\nBU", "Y 2\\nB", "YE\\n"]
buffer = ""

for piece in pieces:
    buffer = piece  # forgets what was there, use += instead
    while "\\n" in buffer:
        message, buffer = buffer.split("\\n", 1)
        print("message:", message)

print("left over:", repr(buffer))`,
        'Let it add each piece to the buffer.',
        'buffer = piece ~> buffer += piece',
        'message: BUY 2',
      ),
      'Then cut the pieces differently. As long as the letters are the same, so is the result.',
    ),
  ],
  1371: [
    hands(
      'Hire the right staff',
      'Start with one waiter who goes from table to table. Then fill the house, and find out what breaks first.',
      sim(
        'waiter',
        {},
        'Serve 10,000 guests with less than 1 GB and less than 10 ms, even if one wants a feast.',
        'guests>=10000 memory<=1000 wait<=10 feast>=1',
      ),
      'Now go down to ten guests. A waiter for each would be the simplest program again.',
    ),
    hands(
      'Build the loop yourself',
      'Ana orders 50 plates, and Ben wants one. The waiter stays at a table for up to 100 plates before going on.',
      python(
        `orders = [["Ana", 50], ["Ben", 1], ["Cleo", 2]]
stay = 100  # plates in a row at one table, try 1

served = 0
while orders:
    name, plates = orders.pop(0)
    now = min(stay, plates)
    served += now
    if plates > now:
        # Not done yet, so back to the end of the line.
        orders.append([name, plates - now])
    else:
        print(name, "is happy after plate", served)`,
        'Set `stay` to `1`.',
        'stay = 100 ~> stay = 1',
        'Ben is happy after plate 2',
      ),
      'Ana hardly notices. The last plate comes after 53 now, and it was 50 before.',
    ),
  ],
  1372: [
    hands(
      'Bring a server back',
      'For eight seconds, the server was gone. Now 200 phones want it back at once. Tell them when to try again.',
      sim(
        'backoff',
        {},
        'Get everybody served within 40 seconds, without a peak of over 100 per second.',
        'last<=40 peak<=100',
      ),
      'Compare the last two rules. The only difference is one roll of the dice.',
    ),
    hands(
      'Spread out the crowd',
      'All 200 phones come back within one second. The server manages 30 per second and falls over if there are more.',
      python(
        `import random

phones = 200
spread = 1  # seconds to spread them over, try 20

seconds = [0] * spread
for phone in range(phones):
    # Each phone picks its own moment.
    seconds[int(random.random() * spread)] += 1

print("phones in each second:", seconds)
busiest = max(seconds)
print("busiest second:", busiest)
if busiest > 30:
    print("The server falls over again.")
else:
    print("The server is fine.")`,
        'Spread them over `20` seconds.',
        'spread = 1 ~> spread = 20',
        'The server is fine.',
      ),
      'With 10 seconds, there are 20 per second on average. Does that work? Run it a few times.',
    ),
  ],
  1373: [
    hands(
      'Send 300, get 738,263,040?',
      'Ana’s computer writes the small end first. Ben’s computer reads the big end first. Make them understand each other.',
      sim(
        'endian',
        {},
        'Find settings that work for every pair of computers, with a number over 255.',
        'always>=1 right>=1 amount>=256',
      ),
      'Two computers of the same kind also understand each other without translating. That’s why this mistake hides so long.',
    ),
    hands(
      'Four bytes on a wire',
      'Python can show you what a number looks like as bytes. Here, the sender and the receiver don’t agree yet.',
      python(
        `amount = 300

# Ana packs the number into four bytes.
sent = amount.to_bytes(4, "little")  # try "big"
print("on the wire:", list(sent))

# Ben unpacks it in network order.
received = int.from_bytes(sent, "big")
print("Ben reads:", received)`,
        'Let Ana pack it with the `"big"` end first.',
        'amount.to_bytes(4, "little") ~> amount.to_bytes(4, "big")',
        'Ben reads: 300',
      ),
      'Try the amount `16843009` with both. It’s one of the few that don’t care.',
    ),
  ],
  1374: [
    hands(
      'Find the printer',
      'The devices have a network of their own, just as every guide recommends. Now the laptop is looking for the printer.',
      sim(
        'discover',
        {},
        'Find it in the other network by asking, without waking more than three devices.',
        'found>=1 away>=1 woken<=3 list<=0',
      ),
      'Put all devices into one network and ask everybody. It works, and 23 devices wake up for it.',
    ),
    hands(
      'Join a group',
      'This room has five devices. The program asks one of the groups who can print, and counts who had to listen.',
      python(
        `groups = {
    "everybody": ["lamp", "tv", "watch", "phone", "printer"],
    "printers": ["printer"],
}
can_do = {"printer": "print", "tv": "show pictures"}

ask = "everybody"  # try "printers"

woken = 0
for device in groups[ask]:
    woken += 1
    if can_do.get(device) == "print":
        print(device, "says: here I am")
print("devices that woke up:", woken)`,
        'Ask only the group `"printers"`.',
        'ask = "everybody" ~> ask = "printers"',
        'devices that woke up: 1',
      ),
      'Buy a second printer, and let it join. Nobody else has to know about it.',
    ),
  ],
  1375: [
    hands(
      'Share out the guests',
      'Four servers stand behind one address. One of them is slow today, and tomorrow, another one will only send errors.',
      sim(
        'balancer',
        {},
        'Find settings that survive both: at most 2% errors, and nobody waits over 60 ms.',
        'failed<=2 wait<=60',
      ),
      'Choose “the least busy one” without the check, and break a server. It gets the most guests of all.',
    ),
    hands(
      'One server leaves. Who has to move?',
      'Each guest always gets the same server. Now the fourth one is switched off. Watch how many guests end up somewhere new.',
      python(
        `def mix(a, b):  # two numbers in, one wild number out
    x = (a * 7919 + b * 104729) % 1000003
    return x * x % 1000003

def by_rest(guest, servers):
    return servers[mix(guest, 1) % len(servers)]

def by_score(guest, servers):
    # Each server gets a score, and the highest one wins.
    return max(servers, key=lambda s: mix(guest, s))

choose = by_rest  # try by_score
moved = 0
for guest in range(1000):
    old = choose(guest, [1, 2, 3, 4])
    if old != 4 and choose(guest, [1, 2, 3]) != old:
        moved += 1
print("guests of server 4 have to move anyway")
print("others who had to move as well:", moved)`,
        'Choose `by_score`.',
        'choose = by_rest ~> choose = by_score',
        'as well: 0',
      ),
      'If the servers remember something about their guests, this makes the difference between a hiccup and a bad hour.',
    ),
  ],
  1376: [
    hands(
      'Aim at a ghost',
      'The yellow player is on your screen, and the blue one is where the server sees them now. Your aim was perfect. Does it count?',
      sim(
        'lag',
        {},
        'With a ping of 200 ms, make it a hit, and turn back time by 200 ms at most.',
        'hit>=1 ping>=200 unfair<=200',
      ),
      'Now set the ping to 20 and the updates to 128. Nobody needs a time machine anymore.',
    ),
    hands(
      'Build a time machine',
      'A server writes down every 20 ms where each player is. When a shot comes in, it looks up the old position.',
      python(
        `step = 20  # ms between two notes
notes = [n * 0.1 for n in range(50)]  # position in meters
now = 49

picture_age = 120  # ms, how old the shooter's picture was
aim = notes[now - picture_age // step]

go_back = 0  # ms, try picture_age
runner = notes[now - go_back // step]

off = abs(runner - aim)
print(f"The shot is {off:.1f} m off.")
print("It's a hit!" if off < 0.25 else "Missed.")`,
        'Let the server go back by `picture_age`.',
        'go_back = 0 ~> go_back = picture_age',
        "It's a hit!",
      ),
      'With `go_back = 80`, it’s nearly right and still a hit. A player is half a meter wide.',
    ),
  ],
} as Record<number, Page[]>
