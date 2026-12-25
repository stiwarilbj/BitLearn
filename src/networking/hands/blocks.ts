import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1337: [
    hands(
      'Two addresses, one border',
      'The blue bits are the network. Move the border and see when Ana and Ben stop being neighbors. You can also type other addresses.',
      sim('mask', {}, 'Find the smallest network that has room for both.', 'same=1 front>=19'),
      'The first bit that differs is the 20th. So 19 is the most that they can have in common.',
    ),
    hands(
      'Let the computer hold the stencil',
      'An address is one large number. The mask keeps the front bits and erases the rest.',
      python(
        `border = 24  # try 19

def number(address):
    result = 0
    for part in address.split("."):
        result = result * 256 + int(part)
    return result

# A mask is a row of ones followed by zeros.
mask = (2 ** border - 1) << (32 - border)
ana = number("10.1.66.5") & mask
ben = number("10.1.95.7") & mask

print("mask:", f"{mask:032b}")
print("Ana :", f"{ana:032b}")
print("Ben :", f"{ben:032b}")
print("same network" if ana == ben else "different networks")`,
        'Move the `border` to `19`.',
        'border = 24 ~> border = 19',
        '\nsame network',
      ),
      'The sign `&` is the stencil. It keeps a bit only where the mask has a one.',
    ),
  ],
  1338: [
    hands(
      'Four teams, 256 addresses',
      'Each colored block belongs to a team. Change the sizes, and use the arrow to place a team earlier. Two teams don’t have enough room yet.',
      sim('allot', {}, 'Give all four teams enough room.', 'good=4'),
      'With the largest block in front, everything fits. It’s the same with moving boxes.',
    ),
    hands(
      'Let a program do the plan',
      'For each team, it finds the smallest block that’s big enough. Then it lays the blocks out one after the other.',
      python(
        `teams = {"Kitchen": 25, "Guests": 100, "Tills": 10, "Office": 50}
largest_first = False  # try True

order = list(teams)
if largest_first:
    order.sort(key=lambda team: -teams[team])

start = 0
for team in order:
    size = 4
    while size - 2 < teams[team]:  # two addresses are reserved
        size *= 2
    # A block starts at a multiple of its own size.
    start = -(-start // size) * size
    print(f"{team:8} {size:4} addresses from .{start}")
    start += size

print("needed:", start, "of 256")`,
        'Sort the teams by setting `largest_first` to `True`.',
        'largest_first = False ~> largest_first = True',
        'needed: 240 of 256',
      ),
      'The same four teams need twice as much room if they come in the wrong order.',
    ),
  ],
  1339: [
    hands(
      'Two settings are wrong',
      'Somebody typed in Ana’s settings by hand. Tap a destination and see where the packet goes. The yellow area is where Ana’s cable really leads.',
      sim('gateway', {}, 'Reach the printer, the server and the website.', 'printer=1 server=1 world=1'),
      'The printer always worked. That’s what makes this fault confusing.',
    ),
    hands(
      'Decide like a laptop',
      'This is the whole decision, in one function. It compares the network bits of two addresses.',
      python(
        `me = "10.0.0.5"
border = 16  # try 24
way_out = "10.0.0.1"

def number(address):
    a, b, c, d = map(int, address.split("."))
    return ((a * 256 + b) * 256 + c) * 256 + d

def next_station(destination):
    # Drop the device bits and compare what's left.
    devices = 32 - border
    if number(destination) >> devices == number(me) >> devices:
        return f"call for {destination} right here"
    return f"hand it to {way_out}"

print("printer", next_station("10.0.0.7"))
print("server ", next_station("10.0.1.20"))
print("website", next_station("203.0.113.80"))`,
        'Make the network smaller, with a `border` of `24`.',
        'border = 16 ~> border = 24',
        'server  hand it to 10.0.0.1',
      ),
      'With /16, the laptop calls for the server in its own network, where nobody can hear it.',
    ),
  ],
  1340: [
    hands(
      'Make the list short',
      'Seven networks belong to the north, and number 5 has moved to the south. Enlarge the block until the list below is as short as possible.',
      sim(
        'summary',
        {},
        'Use two lines at most and send nothing the wrong way.',
        'lines<=2 wrong=0 missed=0',
      ),
      'Tap network 5 and look at the list. Two lines fit, and the more exact one wins.',
    ),
    hands(
      'The longest match',
      'The program looks for all lines that fit and takes the one with the most bits.',
      python(
        `routes = [
    ("0.0.0.0", 0, "south"),
    ("10.4.0.0", 21, "north"),
    # Branch 5 has moved. Add: ("10.4.5.0", 24, "south"),
]
def number(address):
    a, b, c, d = map(int, address.split("."))
    return ((a * 256 + b) * 256 + c) * 256 + d

def find(destination):
    best = ("", -1, "")
    for network, bits, way in routes:
        rest = 32 - bits
        fits = number(destination) >> rest == number(network) >> rest
        if fits and bits > best[1]:  # more bits: more exact
            best = (network, bits, way)
    return f"{best[2]} (because of {best[0]}/{best[1]})"

print("branch 3 is", find("10.4.3.9"))
print("branch 5 is", find("10.4.5.9"))`,
        'Add the line for branch 5 from the comment.',
        '    # Branch 5 has moved. Add: ("10.4.5.0", 24, "south"), ~>     ("10.4.5.0", 24, "south"),',
        'branch 5 is south (because of 10.4.5.0/24)',
      ),
      'The rule for the north stayed untouched. That’s the charm of it: exceptions don’t change the rule.',
    ),
  ],
  1341: [
    hands(
      'Get the file through the tunnel',
      'Send the file with full packets and read what comes back. Then turn on the firewall, and try it again.',
      sim(
        'mtu',
        {},
        'With the firewall on, get the file through in 44 packets or fewer.',
        'mute=1 done=1 packets<=44',
      ),
      'You found the limit by trying. A computer that never gets an answer has to do the same.',
    ),
    hands(
      'Feel your way to the limit',
      'Without error messages, there’s only one signal: did it arrive or not? The program searches for the largest size that does.',
      python(
        `narrowest = 1420  # nobody tells us this number

def arrives(size):
    return size <= narrowest

works, fails = 500, 1501
tries = 0
step_by_step = True  # try False

while fails - works > 1:
    tries += 1
    # Halving gets there much faster than single steps.
    guess = works + 1 if step_by_step else (works + fails) // 2
    if arrives(guess):
        works = guess
    else:
        fails = guess

print("largest packet:", works)
print("tries:", tries)`,
        'Set `step_by_step` to `False`.',
        'step_by_step = True ~> step_by_step = False',
        'tries: 10',
      ),
      'Modern systems really do this if a connection hangs. They call it probing for the path’s size.',
    ),
  ],
  1342: [
    hands(
      'Draw the map with dying packets',
      'Send a packet with one life, then with two, and go on. Each note that comes back adds a line to the list.',
      sim('probe', {}, 'Find six stations, including the server.', 'found>=6 end=1'),
      'Station 4 never answered, and you still know that it’s there.',
    ),
    hands(
      'Find the real delay',
      'Where does the time get lost? The naive answer is the slowest-looking jump. It’s wrong here, and the program can do better.',
      python(
        `# Milliseconds until the note came back. None means no answer.
times = [2, 9, 85, None, 88, 91, 93]
clean = False  # try True

known = [(i + 1, t) for i, t in enumerate(times) if t is not None]
if clean:
    known = [(i, 13 if t == 85 else t) for i, t in known]

# A station can't really be slower than those behind it.
jumps = []
for (a, before), (b, after) in zip(known, known[1:]):
    jumps.append((after - before, a, b))

size, a, b = max(jumps)
print(f"biggest jump: {size} ms, between stations {a} and {b}")`,
        'Measure station 3 a few times and keep the fastest answer. Set `clean` to `True`.',
        'clean = False ~> clean = True',
        'between stations 3 and 5',
      ),
      'One slow note pointed at the wrong place. Three measurements per station are standard for exactly this reason.',
    ),
  ],
  1343: [
    hands(
      'Can the website recognize you?',
      'Open the website from different places and on different days. It only sees your address. Look at how many visitors it counts.',
      sim(
        'slaac',
        {},
        'Visit from all three places, and look like a different visitor each time.',
        'visits>=3 places=3 people>=3',
      ),
      'The network half still gives away which café you’re in. Only the device half is yours to change.',
    ),
    hands(
      'Two rules for short addresses',
      'The program applies both rules. The second one looks for the longest row of zeros.',
      python(
        `address = "2001:0db8:0000:0000:0000:0000:0000:0007"
skip_zeros = False  # try True

groups = [g.lstrip("0") or "0" for g in address.split(":")]

if skip_zeros:
    # Find the longest row of zero groups and leave it out.
    for length in range(8, 1, -1):
        row = ":".join(["0"] * length)
        text = ":".join(groups)
        if row in text:
            short = text.replace(row, "", 1)
            groups = [short if "::" in short else short + ":"]
            break

print(":".join(groups))
print("characters:", len(":".join(groups)))`,
        'Turn on the second rule with `skip_zeros`.',
        'skip_zeros = False ~> skip_zeros = True',
        '2001:db8::7',
      ),
      'From 39 characters down to 11. Now put your own address in, if your network has one.',
    ),
  ],
  1344: [
    hands(
      'Bring the two together',
      'Yellow offices belong to the first company, and blue ones to the second. Red means that an address exists twice. Pick a blue office, then tap a free field.',
      sim('merger', {}, 'No clashes, and one line for the whole second company.', 'clash=0 lines=1'),
      'A free place isn’t always a good place. The four offices have to start at a multiple of four.',
    ),
    hands(
      'Check the plan before Monday',
      'Each block is a range of numbers, from a first to a last address. The program compares every office with every other one.',
      python(
        `offices = {
    "Oslo": ("10.0.0.0", 16),
    "Bergen": ("10.1.0.0", 16),
    "Rome": ("10.8.0.0", 16),
    "Lyon": ("10.1.64.0", 18),  # try ("10.9.0.0", 16)
}
def first_and_last(office):
    address, bits = offices[office]
    a, b, c, d = map(int, address.split("."))
    first = ((a * 256 + b) * 256 + c) * 256 + d
    return first, first + 2 ** (32 - bits) - 1

clashes = 0
for one in offices:
    for two in offices:
        if one < two:
            a, b = first_and_last(one), first_and_last(two)
            # They overlap if each starts before the other ends.
            if a[0] <= b[1] and b[0] <= a[1]:
                clashes += 1
                print(one, "overlaps", two)
print("clashes:", clashes)`,
        'Give Lyon the block `("10.9.0.0", 16)`.',
        '"Lyon": ("10.1.64.0", 18), ~> "Lyon": ("10.9.0.0", 16),',
        'clashes: 0',
      ),
      'The two blocks didn’t even begin with the same number. That’s why nobody should check this by eye.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
