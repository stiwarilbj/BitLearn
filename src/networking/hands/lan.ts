import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1329: [
    hands(
      'Teach them some manners',
      'Each row is a computer. Green pieces arrive, and orange ones crashed into somebody. At the start, everybody just talks.',
      sim(
        'ether',
        {},
        'With 10 computers or more, make over 80% of the time useful.',
        'people>=10 useful>=80',
      ),
      'More people make the shouting worse. With good manners, they hardly matter.',
    ),
    hands(
      'Waiting at random',
      'Ten computers crashed and want to try again. Each picks a waiting time by chance. The first one that nobody else picked gets through.',
      python(
        `import random
random.seed(1)

computers = 10
waiting_times = 2  # try 64

rounds = 0
while True:
    rounds += 1
    picks = [random.randrange(waiting_times)
             for _ in range(computers)]
    first = min(picks)
    # Alone at the first moment means: no crash.
    if picks.count(first) == 1 or rounds == 1000:
        break

print("crashes before somebody gets through:", rounds - 1)`,
        'Let them choose from `64` waiting times.',
        'waiting_times = 2 ~> waiting_times = 64',
        'gets through: 0',
      ),
      'A wide range avoids crashes but wastes time when only two are waiting. That’s why it starts small and doubles.',
    ),
  ],
  1330: [
    hands(
      'Take a frame apart',
      'These are real bytes, in the order in which they go over the cable. Tap a field to see what it’s for, then fill the frame.',
      sim('dissect', {}, 'Address everybody, and get the extra below 3%.', 'all=1 extra<3'),
      'With a single byte inside, almost everything on the cable is envelope and filling.',
    ),
    hands(
      'Read it like a network card',
      'A card gets nothing but bytes. This program cuts them at the right places, just as the hardware does.',
      python(
        `# Try 0806 instead of 0800, or ffffffffffff at the front.
frame = "8c85907b21c4a483e72f901b0800450000541c46"

to = frame[0:12]
sender = frame[12:24]
kind = frame[24:28]

names = {"0800": "an IPv4 packet", "86dd": "an IPv6 packet",
         "0806": "a question about an address"}

def pretty(address):
    return ":".join(address[i:i + 2] for i in range(0, 12, 2))

everybody = to == "f" * 12
print("to    ", "everybody" if everybody else pretty(to))
print("from  ", pretty(sender))
print("inside", names.get(kind, "something unknown"))`,
        'Change the type in the frame from `0800` to `0806`.',
        '901b0800 ~> 901b0806',
        'inside a question about an address',
      ),
      'Two bytes decide which program gets the contents. Type nonsense there, and nobody wants them.',
    ),
  ],
  1331: [
    hands(
      'Watch the switch learn',
      'Send a few frames and look at the list below. Then pull Ana’s cable and plug it in somewhere else, without telling the switch.',
      sim(
        'bridge',
        {},
        'Move Ana’s cable, lose a frame because of it, and then get one delivered to Ana’s side again.',
        'moved>=1 lost>=1 got=1 copies=1',
      ),
      'Nobody corrected the list by hand. One frame from Ana was enough.',
    ),
    hands(
      'A switch in ten lines',
      'A dictionary is all the memory it needs. The program counts how many copies leave the box.',
      python(
        `sockets = {"Ana": 1, "Ben": 2, "Printer": 3, "Server": 4}
frames = [("Ana", "Server"), ("Ana", "Server"), ("Ben", "Server")]
server_speaks_first = False  # try True

if server_speaks_first:
    frames.insert(0, ("Server", "Ana"))

learned = {}
copies = 0
for sender, receiver in frames:
    learned[sender] = sockets[sender]   # learn from the sender
    if receiver in learned:
        copies += 1                     # one socket only
        print(sender, "->", receiver, "goes to", learned[receiver])
    else:
        copies += len(sockets) - 1      # everywhere else
        print(sender, "->", receiver, "goes everywhere")

print("copies sent:", copies)`,
        'Let the server speak first by setting `server_speaks_first` to `True`.',
        'server_speaks_first = False ~> server_speaks_first = True',
        'copies sent: 6',
      ),
      'One extra frame at the beginning saves three on the next ones. A device that never says anything is expensive.',
    ),
  ],
  1332: [
    hands(
      'Print a document',
      'Follow the messages one by one and watch Ana’s list. Then let a stranger join in, and send the same document again.',
      sim(
        'arp',
        {},
        'With the stranger lying, get the document to the right printer.',
        'liar=1 done=1 right=1',
      ),
      'The stranger still lies. But the switch knows better and doesn’t pass it on.',
    ),
    hands(
      'Believe the latest answer?',
      'Here’s the list in Ana’s laptop, fed with three answers. The last one is a lie.',
      python(
        `answers = [
    ("10.0.0.1", "40:9b"),
    ("10.0.0.7", "9a:40"),
    ("10.0.0.7", "66:66"),  # a stranger
]
# What the switch noted when it handed out the addresses
handed_out = {"10.0.0.1": "40:9b", "10.0.0.7": "9a:40"}
check = False  # try True

cards = {}
for address, card in answers:
    if check and handed_out[address] != card:
        print("thrown away:", address, "at", card)
        continue
    cards[address] = card  # the latest answer wins

print("printing on", cards["10.0.0.7"])`,
        'Turn the `check` on.',
        'check = False ~> check = True',
        'printing on 9a:40',
      ),
      'Without the check, the order decides. Whoever speaks last is right.',
    ),
  ],
  1333: [
    hands(
      'Shout once',
      'Let one shout run through these five switches and watch the number of copies. Then let them agree on a tree, and cut a cable that they use.',
      sim(
        'spanning',
        {},
        'With a tree and one cable cut, send a shout that reaches everybody and ends by itself.',
        'guard=1 cut>=1 reached=5 quiet=1',
      ),
      'The reserve opened without anybody plugging in a cable. That’s what it was laid for.',
    ),
    hands(
      'Count the copies',
      'Four switches, each connected to every other one. The program follows one shout for ten rounds.',
      python(
        `# "AB" is a cable between switch A and switch B.
cables = ["AB", "AC", "AD", "BC", "BD", "CD"]
tree = ["AB", "AC", "AD"]
use = cables  # try tree

copies = [("", "A")]  # where from, where to
for rounds in range(1, 11):
    onward = []
    for came_from, here in copies:
        for a, b in use:
            if here in (a, b):
                there = b if here == a else a
                if there != came_from:
                    onward.append((here, there))
    copies = onward

print("copies after 10 rounds:", len(copies))`,
        'Use only the cables of the `tree`.',
        'use = cables  ~> use = tree  ',
        'copies after 10 rounds: 0',
      ),
      'Three of the six cables are enough to reach everybody. The other three are the problem and the insurance at once.',
    ),
  ],
  1334: [
    hands(
      'Three networks, two floors',
      'Everything is in network 1 at the start. Tap a device to let it shout, and see who can hear it. The numbered sockets change their network when you tap them.',
      sim(
        'vlan',
        {},
        'Separate the three groups, and let each one reach its own people upstairs.',
        'mixed=0 apart=0',
      ),
      'The devices weren’t changed at all. Everything happened in the two switches and on the cable between them.',
    ),
    hands(
      'Who can hear the shout?',
      'The rule of a switch with several networks fits into one line. Give the till a network of its own.',
      python(
        `# Which network each socket belongs to
network = {
    "owner": 10,
    "guest 1": 20,
    "guest 2": 20,
    "till 1": 20,  # oops, try 30
    "till 2": 30,
}

def hears(shouting):
    return [device for device in network
            if device != shouting
            and network[device] == network[shouting]]

for device in network:
    print(f"{device:8} is heard by", hears(device) or "nobody")

print("guests reach a till:", "till 1" in hears("guest 1"))`,
        'Move the first till to network `30`.',
        '"till 1": 20, ~> "till 1": 30,',
        'guests reach a till: False',
      ),
      'One wrong number was enough. Real switches have hundreds of such lines, so people let a program check them.',
    ),
  ],
  1335: [
    hands(
      'Two laptops, one router',
      'The circles show how far each laptop can be heard. Pull them apart until neither circle reaches the other laptop, and watch the airtime.',
      sim(
        'hidden',
        {},
        'They can’t hear each other. Make at least 60% of the air useful.',
        'hidden=1 useful>=60',
      ),
      'Asking first costs a little time, and it saves a lot once two of them can’t hear each other.',
    ),
    hands(
      'Sharing by time',
      'Each device may send one megabyte per round. The program adds up how long that keeps the air busy.',
      python(
        `# Speed of each device in megabits per second
speeds = {"laptop": 600, "phone": 300, "garden camera": 6}
# Try 100 for the camera, as if it had a better antenna.

total = 0
for device, speed in speeds.items():
    seconds = 8 / speed  # one megabyte is 8 megabits
    total += seconds
    print(f"{device:14} needs {seconds * 1000:7.0f} ms")

print("one round takes", round(total * 1000), "ms")
print("the laptop gets", round(8 / total), "Mbit/s")`,
        'Give the garden camera `100` megabits per second.',
        '"garden camera": 6 ~> "garden camera": 100',
        'the laptop gets 67 Mbit/s',
      ),
      'The laptop didn’t change, and yet it’s more than ten times faster. The camera was holding everybody up.',
    ),
  ],
  1336: [
    hands(
      'The cupboard with the switch',
      'Read what people say, then look at the sockets. Change as little as you can. The next morning brings a new fault.',
      sim('silent', {}, 'Get the office working on three mornings.', 'fixed>=3'),
      'Four faults, and each one showed itself in a different line of the counters.',
    ),
    hands(
      'A program that looks for you',
      'You can’t read a thousand sockets by hand. This program compares two readings, ten seconds apart, and reports what looks wrong.',
      python(
        `# socket: (to everybody, damaged), read twice
before = {1: (400, 0), 4: (310, 48212), 6: (9000, 0), 7: (9000, 0)}
after = {1: (460, 0), 4: (370, 51640), 6: (9900000, 0), 7: (9900100, 0)}
too_many_shouts = 1_000_000  # per second, try 1_000

for socket in before:
    shouts = (after[socket][0] - before[socket][0]) / 10
    damaged = (after[socket][1] - before[socket][1]) / 10
    if shouts > too_many_shouts:
        print("socket", socket, "looks like a loop")
    if damaged > 1:
        print("socket", socket, "has a bad cable")

print("done")`,
        'Lower the limit for shouts to `1_000`.',
        'too_many_shouts = 1_000_000 ~> too_many_shouts = 1_000',
        'socket 7 looks like a loop',
      ),
      'The limit is the difficult part. Too high, and it sleeps through the loop. Too low, and it cries wolf every night.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
