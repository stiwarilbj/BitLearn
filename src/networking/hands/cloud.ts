import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1377: [
    hands(
      'Wire a data center',
      'Add switches below until there’s room for all servers, and above until there’s enough speed. Then break one at the top.',
      sim(
        'fabric',
        {},
        'Connect 150 servers for at most $150,000. With one broken switch, at most 2 bits may want each free spot.',
        'servers>=150 ratio<=2 cost<=150',
      ),
      'Try the two giants with the same number of racks. The spare costs $120,000 and does nothing all day.',
    ),
    hands(
      'How much is left for each?',
      'The program calculates what a server gets if everybody talks at once. Right now, two switches stand at the top.',
      python(
        `servers = 24        # in one rack
server_speed = 25   # Gbit/s
spines = 2          # one 100 Gbit/s cable to each, try 6

wanted = servers * server_speed
fits = spines * 100

print("the rack wants", wanted, "Gbit/s")
print("the cables carry", fits, "Gbit/s")
print("ratio:", wanted / fits, "to 1")

each = min(server_speed, fits / servers)
print("each server gets", round(each, 1), "Gbit/s")`,
        'Put `6` switches at the top.',
        'spines = 2 ~> spines = 6',
        'ratio: 1.0 to 1',
      ),
      'Ask yourself what your servers really need. Websites are fine with a ratio of 3 to 1.',
    ),
  ],
  1378: [
    hands(
      'Two companies, one address',
      'The Bakery and the Garage both have a machine 10.0.0.2. Send something, then move the receiver to another host and send again.',
      sim(
        'overlay',
        {},
        'Move the receiver to another host, and still get a packet through to it.',
        'moved>=1 arrived>=1 wrapped>=1 fresh>=1',
      ),
      'Take off the wrapping. Now it only works if both live on the same host.',
    ),
    hands(
      'Whose 10.0.0.2 is it?',
      'This list remembers which host a machine lives on. But it only looks at the address, so one company overwrites the other.',
      python(
        `def key(company, ip):
    return ip  # try (company, ip)

where = {}
where[key("bakery", "10.0.0.2")] = "host B"
where[key("garage", "10.0.0.2")] = "host C"

for company in ["bakery", "garage"]:
    host = where[key(company, "10.0.0.2")]
    print(company, "-> 10.0.0.2 lives on", host)

print("lines in the list:", len(where))`,
        'Use the company *and* the address as the key.',
        'return ip ~> return (company, ip)',
        'bakery -> 10.0.0.2 lives on host B',
      ),
      'VXLAN does just this. The network number is the company, and it’s part of every packet.',
    ),
  ],
  1379: [
    hands(
      'Write the list for the tunnel',
      'Everything goes into the tunnel, and suddenly nothing works. Find a list that keeps everybody happy.',
      sim(
        'vpn',
        {},
        'Reach both offices, keep the printer at home, and keep the video call fast.',
        'offices>=2 printer>=1 video>=1',
      ),
      'Now try “everything” with the entrance kept outside. It works, but look at the video call.',
    ),
    hands(
      'Tunnel or not?',
      'For each address, the program checks whether it belongs to a range in the list. It compares the first bits, like every router does.',
      python(
        `tunnel = [("10.20.0.0", 16)]  # add ("10.30.0.0", 16)

def number(ip):
    a, b, c, d = [int(part) for part in ip.split(".")]
    return a * 2**24 + b * 2**16 + c * 2**8 + d

def fits(ip, network, bits):
    rest = 2 ** (32 - bits)
    return number(ip) // rest == number(network) // rest

for ip in ["10.20.0.5", "10.30.4.8", "198.51.100.7"]:
    inside = any(fits(ip, n, bits) for n, bits in tunnel)
    print(ip, "->", "tunnel" if inside else "straight out")`,
        'Add the warehouse, `10.30.0.0/16`, to the list.',
        '[("10.20.0.0", 16)] ~> [("10.20.0.0", 16), ("10.30.0.0", 16)]',
        '10.30.4.8 -> tunnel',
      ),
      'With the range `("0.0.0.0", 0)`, everything fits, because no bits are compared at all.',
    ),
  ],
  1380: [
    hands(
      'Give each floor its way out',
      'Web, app and database each have their own subnet. For each one, choose where packets go that aren’t meant for the inside.',
      sim('vpc', {}, 'Fulfill all four wishes at once.', 'passed>=4'),
      'Give the database a way to the Internet, and watch how many ticks you lose with one click.',
    ),
    hands(
      'Read the tables, not the names',
      'Someone has set up four subnets and given them nice names. The query looks for those that are really open to the Internet.',
      sql(
        `-- Which subnets lead straight to the Internet?
SELECT subnet, target
FROM routes
WHERE target = 'nat gateway'
ORDER BY subnet;`,
        'Search for `internet gateway` instead.',
        "target = 'nat gateway' ~> target = 'internet gateway'",
        'private-db',
        'routes(subnet, destination, target): web, 10.0.0.0/16, local; web, 0.0.0.0/0, internet gateway; app, 10.0.0.0/16, local; app, 0.0.0.0/0, nat gateway; private-db, 10.0.0.0/16, local; private-db, 0.0.0.0/0, internet gateway; private-logs, 10.0.0.0/16, local',
      ),
      'One of the two doesn’t belong there, whatever its name says. Such a query is worth running every night.',
    ),
  ],
  1381: [
    hands(
      'Put the rules in order',
      'All five rules are right, but they’re in the wrong order. Tap a packet to see which rule catches it.',
      sim('rulebook', {}, 'Treat all six packets as intended.', 'right>=6'),
      'Look at how often each rule is used. A zero means that something above it was faster.',
    ),
    hands(
      'Build a firewall in ten lines',
      'The rules are fine, but they’re read in the order `[2, 0, 1]`, with “drop everything” first.',
      python(
        `rules = [
    ("allow", "anyone", 443),
    ("allow", "office", 22),
    ("drop", "anyone", "any"),
]
order = [2, 0, 1]  # which rule is read first?

def decide(who, port):
    for i in order:
        action, source, gate = rules[i]
        if source in (who, "anyone") and gate in (port, "any"):
            return action  # the first match decides

print("customer, port 443:", decide("customer", 443))
print("office, port 22:   ", decide("office", 22))
print("stranger, port 22: ", decide("stranger", 22))`,
        'Read them from top to bottom.',
        'order = [2, 0, 1] ~> order = [0, 1, 2]',
        'customer, port 443: allow',
      ),
      'Leave out rule 2 altogether: `[0, 1]`. The stranger gets `None`, and nobody has decided what that means.',
    ),
  ],
  1382: [
    hands(
      'Fill the table wisely',
      'A switch has fast memory for 24 lines. If nothing fits, it has to ask the controller. Turn up the number of conversations.',
      sim(
        'match',
        {},
        'With 200 conversations, treat video on its own, shut out laptop 1, and ask for less than 5% of the packets.',
        'talks>=200 video>=1 blocked>=1 asked<5',
      ),
      'One line per conversation is the most precise way, and it’s the first to break down.',
    ),
    hands(
      'If this, then that',
      'A table with three lines, and one small function that uses it. Change the table, and the same box gets another job.',
      js(
        `const table = [
  { if: { port: 22 }, then: "drop" },
  { if: { kind: "backup" }, then: "cheap line" },
  { if: {}, then: "fast line" }, // fits everything
]

function act(packet) {
  const fits = (rule) =>
    Object.keys(rule.if).every((key) => rule.if[key] === packet[key])
  return table.find(fits).then
}

console.log("video: ", act({ kind: "video", port: 443 }))
console.log("backup:", act({ kind: "backup", port: 873 }))
console.log("guest: ", act({ kind: "guest", port: 22 }))`,
        'Send `video` over the cheap line as well: change `backup` to `video` in the table.',
        'if: { kind: "backup" } ~> if: { kind: "video" }',
        'video:  cheap line',
      ),
      'Add `to: "server 3"` to a packet and a line for it. Now you’ve built the beginnings of a load balancer.',
    ),
  ],
  1383: [
    hands(
      'Rescue forty answers',
      'The curve shows how full the buffer is. If it hits the red line, pieces are lost, and then a timer starts.',
      sim(
        'incast',
        {},
        'Get all 40 answers within 3 ms, without buying more than 256 KB of room.',
        'time<=3 servers>=40 buffer<=256',
      ),
      'Try the shorter timer with “all at once”. It loses just as much, but nobody waits long.',
    ),
    hands(
      'Ask in smaller groups',
      'The program asks all 40 servers at once. The switch has room for 256 KB, and each lost group costs 200 ms.',
      python(
        `servers = 40
answer = 32   # KB from each server
room = 256    # KB in the switch
group = 40    # how many to ask at once, try 8

time = 0
lost = 0
for start in range(0, servers, group):
    asked = min(group, servers - start)
    arrives = asked * answer
    time += arrives / 1250  # ms at 10 Gbit/s
    if arrives > room:
        lost += 1
        time += 200  # wait for the timer
print("groups that lost something:", lost)
print("done after", round(time, 1), "ms")`,
        'Ask `8` at a time.',
        'group = 40 ~> group = 8',
        'done after 1.0 ms',
      ),
      'With 9 at a time, nearly every group loses something again. That’s how sharp the edge is.',
    ),
  ],
  1384: [
    hands(
      'Move the shop',
      'This is the shop as it was in the cellar, only somewhere else. Improve it until all four tests pass, then set building A on fire.',
      sim('lift', {}, 'Pass all four tests for less than $1,000 a month.', 'passed>=4 cost<1000'),
      'Two web servers per building would be cheaper. Set it on fire and count what’s left.',
    ),
    hands(
      'Test it before it burns',
      'The program takes away one building after the other and checks if enough web servers are left. There are six of them.',
      python(
        `web = {"A": 4, "B": 2}  # try 3 and 3
needed = 3

safe = True
for burning in ["A", "B"]:
    left = sum(n for place, n in web.items() if place != burning)
    print("without", burning, "there are", left, "left")
    if left < needed:
        safe = False

if safe:
    print("The shop stays open, whatever burns.")
else:
    print("One fire, and the shop is closed.")`,
        'Spread the six servers evenly.',
        '{"A": 4, "B": 2} ~> {"A": 3, "B": 3}',
        'The shop stays open, whatever burns.',
      ),
      'With a third building, five servers are enough: `{"A": 2, "B": 2, "C": 1}`. Add `"C"` to the loop and see for yourself.',
    ),
  ],
} as Record<number, Page[]>
