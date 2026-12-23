import { js, python, sql } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

export const examples: Examples = {
  90: [
    after(
      'A pulse detector in ten lines',
      `Each server sends a short "I'm alive" every second. The watcher only knows how long ago it last heard something. Server B is just slow today, and server C really crashed. Where do you draw the line?`,
      python(
        `
# seconds since the last heartbeat
silent_for = {"server A": 0.4, "server B": 2.6, "server C": 45}
deadline = 2  # try 10

for name, seconds in silent_for.items():
    if seconds > deadline:
        print(name, "→ declared dead after", seconds, "s")
    else:
        print(name, "→ alive")`,
        'Server B is only slow, but it gets declared dead. Give everyone `10` seconds.',
        'deadline = 2  ~> deadline = 10  ',
        'server B → alive',
      ),
    ),
  ],
  91: [
    between(
      'Race the answer against the clock',
      `This is how a timeout looks in real code. Two promises run at the same time, the reply and an alarm, and whichever finishes first decides what the user sees.`,
      js(
        `
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function askServer() {
  await wait(300) // the server needs 300 ms
  return 'Here are your messages'
}
async function alarm(ms) {
  await wait(ms)
  return 'Timeout, please try again'
}

const patience = 200 // try 500
const winner = await Promise.race([askServer(), alarm(patience)])
console.log(winner)`,
        'The server would have answered after 300 ms. Raise your patience to `500`.',
        'patience = 200 ~> patience = 500',
        'Here are your messages',
      ),
    ),
  ],
  92: [
    between(
      'One lost reply, two pizzas',
      `The kitchen did everything right. Only the reply got lost, so the app asked again. Without a way to recognize the second call, the kitchen bakes a second pizza.`,
      python(
        `
kitchen = []
replies_lost = 1       # try 3

def order(pizza):
    global replies_lost
    kitchen.append(pizza)   # the work happens
    if replies_lost > 0:
        replies_lost -= 1
        return None         # the reply gets lost
    return "Your pizza is coming"

attempts = 0
reply = None
while reply is None:
    attempts += 1
    reply = order("margherita")

print(reply)
print("attempts:", attempts, "| pizzas baked:", len(kitchen))`,
        'Lose `3` replies. The customer still sees one friendly message, but look at the kitchen.',
        'replies_lost = 1  ~> replies_lost = 3  ',
        'pizzas baked: 4',
      ),
    ),
  ],
  93: [
    first(
      'Change the command so that sending it three times has the same effect as sending it once.',
      'The network delivered the same command three times. Raising the volume by 10 adds up, but setting it to a fixed value can’t. Run the program and look at where the volume ends.',
      python(
        `
volume = 20

def handle(command, amount):
    global volume
    if command == "raise by":
        volume = volume + amount
    if command == "set to":
        volume = amount

command = ("raise by", 10)  # try ("set to", 30)

for copy in range(3):       # it arrives three times
    handle(command[0], command[1])
    print("volume is now", volume)

print("Safe to repeat!" if volume == 30 else "Too loud!")`,
        'Say where the volume should end up: `set to` 30.',
        '("raise by", 10) ~> ("set to", 30)',
        'Safe to repeat!',
      ),
      'Setting the volume to 30 twice changes nothing the second time. Raising it depends on what was there before.',
      'An operation is idempotent if repeating it changes nothing. Naming the result instead of the change often gets you there.',
    ),
  ],
  94: [
    between(
      'Let the database recognize the ticket',
      `The table allows every payment ID only once. A repeated request bounces off that rule, so the customer pays once, however often the app retries.`,
      sql(
        `
CREATE TABLE payments(id TEXT PRIMARY KEY, amount INT);

INSERT OR IGNORE INTO payments VALUES ('order-7', 30);
INSERT OR IGNORE INTO payments VALUES ('order-7', 30);
-- one more retry, try 'order-8'
INSERT OR IGNORE INTO payments VALUES ('order-7', 30) ;

SELECT COUNT(*) AS payments, SUM(amount) AS charged
FROM payments;`,
        'Give the last insert its own ID, `order-8`. That’s a new intention, so it counts.',
        "('order-7', 30) ; ~> ('order-8', 30);",
        '2 | 60',
      ),
    ),
  ],
  95: [
    between(
      'Double the wait, then roll the dice',
      `Each failed attempt doubles the waiting time. The random part keeps a thousand clients from coming back in the same second.`,
      python(
        `
import random
clients = 1000
jitter = False  # try True

returns = [0] * 9  # how many come back in each second
for client in range(clients):
    wait = 8       # seconds, after three doublings
    if jitter:
        wait = random.uniform(0, 8)
    returns[int(wait)] += 1

chart(returns, "Clients coming back in second 0 to 8")
print("busiest second:", max(returns), "clients")
if max(returns) < 200:
    print("The server can breathe.")`,
        'Turn on `jitter`. The same thousand clients come back, but no longer all at once.',
        'jitter = False  # try True ~> jitter = True',
        'The server can breathe.',
      ),
    ),
  ],
  97: [
    after(
      'The newer text loses',
      `Two laptops save the same note. The database keeps the one with the larger timestamp. That works until one of the clocks is wrong.`,
      python(
        `
clock_error = {"Ann": 0, "Bo": -5}  # Bo's clock is 5 s behind

saves = [            # (real time, who, text)
    (100, "Ann", "Meet at 6"),
    (103, "Bo",  "Meet at 7"),
]

kept = (0, "")
for real_time, who, text in saves:
    stamp = real_time + clock_error[who]
    print(who, "saves at", real_time, "with the stamp", stamp)
    if stamp > kept[0]:
        kept = (stamp, text)

print("the note says:", kept[1])`,
        'Bo saved last, and still lost. Repair the clock by setting the error to `0`.',
        '"Bo": -5} ~> "Bo": 0}',
        'the note says: Meet at 7',
      ),
    ),
  ],
  100: [
    between(
      'A clock that only counts',
      `Every computer has a counter. It adds 1 for each thing it does. A message carries the number along, and the receiver jumps ahead if its own number is too small.`,
      python(
        `
clock = {"A": 0, "B": 0}

def work(who, times=1):
    clock[who] += times
    print(who, "works   →", clock[who])

def send(sender, receiver):
    clock[sender] += 1
    stamp = clock[sender]
    clock[receiver] = max(clock[receiver], stamp) + 1
    print(sender, "sends", stamp)
    print(receiver, "is now at", clock[receiver])

work("A", 4)
work("B")
send("A", "B")   # try send("B", "A")
work("B")`,
        'Turn the message around, from `B` to `A`. This time nobody has to jump, because A is ahead anyway.',
        'send("A", "B")  ~> send("B", "A")  ',
        'A is now at 5',
      ),
    ),
  ],
  102: [
    between(
      'One counter for each person',
      `A vector clock remembers how much it has seen from everybody. When two copies meet, they keep the larger number for each name.`,
      python(
        `
ann = {"Ann": 2, "Bo": 0}
bo  = {"Ann": 1, "Bo": 3}

def merge(mine, theirs):
    return {name: max(mine[name], theirs[name]) for name in mine}

def has_seen_all(mine, theirs):
    return all(mine[name] >= theirs[name] for name in mine)

print("Bo has seen all of Ann's work:", has_seen_all(bo, ann))
# try: bo = merge(bo, ann)

print("Bo's clock:", bo)
print("After syncing:", has_seen_all(bo, ann))`,
        'Let Bo sync with Ann: turn the comment into code with `bo = merge(bo, ann)`.',
        '# try: bo = merge ~> bo = merge',
        'After syncing: True',
      ),
    ),
  ],
  103: [
    first(
      'Edit Bo’s clock so that the two versions really conflict.',
      'One version came first if all of its counters are smaller or equal. If each side is ahead somewhere, nobody came first, and the two people wrote without knowing about each other.',
      python(
        `
ann = {"Ann": 2, "Bo": 1}
bo  = {"Ann": 1, "Bo": 1}  # change me

def includes(a, b):
    return all(a[name] >= b[name] for name in a)

if includes(ann, bo) and includes(bo, ann):
    print("the same version")
elif includes(ann, bo):
    print("Ann is newer, she knew Bo's version")
elif includes(bo, ann):
    print("Bo is newer")
else:
    print("Conflict! Neither knew about the other")`,
        'Bo needs to be ahead of Ann in one place, for example with `Bo: 2`.',
        'bo  = {"Ann": 1, "Bo": 1} ~> bo  = {"Ann": 1, "Bo": 2}',
        'Conflict!',
      ),
      'Ann has seen more of her own work, and Bo has seen more of his own. Neither clock includes the other one.',
      'Vector clocks can tell “later” apart from “at the same time, without knowing”. A single number can’t.',
    ),
  ],
  105: [
    after(
      'Wait for the copies, or don’t?',
      `The leader can answer as soon as it has the data, or wait until the copies have it too. The program adds up what the user waits for and what a crash would cost.`,
      python(
        `
leader_ms = 2
copies_ms = {"Paris": 9, "Tokyo": 120}

wait_for = []  # try ["Paris"], then ["Paris", "Tokyo"]

waiting = leader_ms
for city in wait_for:
    waiting = max(waiting, leader_ms + copies_ms[city])

print("the user waits", waiting, "ms")
if wait_for:
    print("safe copies when we say done:", len(wait_for))
else:
    print("if the leader crashes now, the write is gone")`,
        'Wait for `Paris`. That costs 9 ms and saves the write from a crash.',
        'wait_for = []  ~> wait_for = ["Paris"]  ',
        'the user waits 11 ms',
      ),
    ),
  ],
  109: [
    between(
      'Bring your bookmark along',
      `After saving, the phone remembers the number of its own write. It only accepts an answer from a copy that has gotten at least that far.`,
      python(
        `
copies = {"near": 41, "middle": 43, "leader": 44}  # last change

my_last_write = 41  # try 44

for name, version in copies.items():
    if version >= my_last_write:
        print("read from", name, "at version", version)
        break
    print(name, "is too old, ask the next one")`,
        'You just saved change number `44`. Which copy may answer now?',
        'my_last_write = 41  ~> my_last_write = 44  ',
        'read from leader',
      ),
    ),
  ],
  118: [
    between(
      'How fast does gossip travel?',
      `In every round, each server that knows the news tells some random others. The number of informed servers grows slowly at first and then very suddenly.`,
      python(
        `
import random
servers = 1000
tells = 1  # others told per round, try 3

knows = {0}  # server 0 has the news
history = [1]
while len(knows) < servers:
    for speaker in list(knows):
        for i in range(tells):
            knows.add(random.randrange(servers))
    history.append(len(knows))

chart(history, "Servers that know, round by round")
print("rounds:", len(history) - 1)
if len(history) < 14:
    print("Everyone knows in 13 rounds or less.")`,
        'Let everyone tell `3` others per round. The curve shoots up much earlier.',
        'tells = 1  ~> tells = 3  ',
        'Everyone knows in 13 rounds',
      ),
    ),
  ],
  122: [
    between(
      'The remainder picks the shelf',
      `A hash turns a name into a number, and the remainder picks the server. It spreads names nicely, but add a server and watch how many names have to move.`,
      python(
        `
def number_for(name):
    n = 0
    for letter in name:
        n = (n * 31 + ord(letter)) % 1000003
    return n

names = ["user" + str(i) for i in range(1000)]
servers_before = 4
servers_after = 5  # try 8

moved = 0
for name in names:
    n = number_for(name)
    if n % servers_before != n % servers_after:
        moved += 1

print("names that must move:", moved, "of 1000")
if moved < 600:
    print("doubling is cheaper")`,
        'Going from 4 to 5 servers moves most names. Double the servers to `8` instead.',
        'servers_after = 5  ~> servers_after = 8  ',
        'doubling is cheaper',
      ),
    ),
  ],
  123: [
    between(
      'One star, one hot server',
      `Three servers share the traffic of a social network. Most people get a few visits. Then there's Zoe, and Zoe lives on exactly one server.`,
      python(
        `
visits = {"Ann": 20, "Bo": 30, "Cy": 25, "Di": 15, "Zoe": 900}
home = {"Ann": 0, "Bo": 1, "Cy": 2, "Di": 0, "Zoe": 1}
copies_of_zoe = 1  # try 3

load = {"server 0": 0, "server 1": 0, "server 2": 0}
for name, n in visits.items():
    if name == "Zoe":
        for i in range(copies_of_zoe):
            number = (1 + i) % 3
            load["server " + str(number)] += n // copies_of_zoe
    else:
        load["server " + str(home[name])] += n

chart(load, "Visits per server")
print("busiest server:", max(load.values()))`,
        'Keep `3` copies of Zoe’s page. The visits stay the same, but now they spread out.',
        'copies_of_zoe = 1  ~> copies_of_zoe = 3  ',
        'busiest server: 335',
      ),
    ),
  ],
  124: [
    between(
      'Compare two shard keys',
      `Pick what decides the shard, and the program counts the rows that end up on each. A key with few different values can't spread anything.`,
      python(
        `
orders = [("DE", "ann"), ("US", "bob"), ("US", "cy"),
          ("US", "dot"), ("US", "eve"), ("US", "fox"),
          ("DE", "gil"), ("US", "hal")]
key = "country"  # try "customer"

shards = {0: [], 1: [], 2: []}
for country, customer in orders:
    value = country if key == "country" else customer
    number = sum(ord(letter) for letter in value) % 3
    shards[number].append(customer)

for number, customers in shards.items():
    print("shard", number, "→", customers)
largest = max(len(c) for c in shards.values())
print("largest shard:", largest, "of", len(orders), "orders")`,
        'Two countries can fill two shards at most. Shard by `customer` instead.',
        'key = "country" ~> key = "customer"',
        'largest shard: 3',
      ),
    ),
  ],
  126: [
    between(
      'Put servers and names on a ring',
      `Every name walks clockwise to the next server. When a server leaves, only its own names move on. Everybody else stays where they are.`,
      python(
        `
ring = {"red": 100, "green": 200, "blue": 300}  # positions 0–359
names = {"Ann": 40, "Bo": 130, "Cy": 180, "Di": 250, "Eve": 330}

def owner(position, ring):
    for server, spot in ring.items():
        if position <= spot:
            return server
    return "red"  # past the end, back to the start

before = {n: owner(p, ring) for n, p in names.items()}
del ring["blue"]  # try "green"
after = {n: owner(p, ring) for n, p in names.items()}

for n in names:
    if before[n] == after[n]:
        print(n, "stays on", after[n])
    else:
        print(n, "moves from", before[n], "to", after[n])`,
        'Take away `green` instead. Only its two names should move.',
        'del ring["blue"] ~> del ring["green"]',
        'Bo moves from green to blue',
      ),
    ),
  ],
  127: [
    between(
      'Many small seats are fairer',
      `With one random spot per server, some servers get a huge stretch of the ring. Give each server many spots, and the luck evens out.`,
      python(
        `
import random
servers = ["red", "green", "blue"]
spots_each = 1  # try 200

ring = sorted((random.random(), s)
              for s in servers for i in range(spots_each))

share = {s: 0 for s in servers}
last = 0
for position, server in ring:
    share[server] += position - last
    last = position
share[ring[0][1]] += 1 - last  # the rest goes to the first one

chart(share, "Share of the ring")
gap = max(share.values()) - min(share.values())
result = "fair" if gap < 0.15 else "unfair"
print(spots_each, "per server:", result)`,
        'Run it a few times with 1 spot each. Then give every server `200` spots.',
        'spots_each = 1  ~> spots_each = 200  ',
        '/^\\d{2,} per server: fair/',
      ),
    ),
  ],
  130: [
    first(
      'Find a read size R that always meets the last write.',
      'Five copies exist. A write reaches W of them, and a read asks R of them. The program checks every possible pair of groups and looks for one where the reader sees only old copies.',
      python(
        `
N = 5  # copies
W = 3  # a write waits for this many
R = 2  # a read asks this many, change me

def groups(size, start=0):
    if size == 0:
        return [[]]
    return [[i] + rest for i in range(start, N)
            for rest in groups(size - 1, i + 1)]

misses = 0
for written in groups(W):
    for asked in groups(R):
        if not any(copy in written for copy in asked):
            misses += 1

print("unlucky pairs:", misses)
if misses == 0:
    print("They always meet")`,
        'The two groups must be larger than N together, so R has to be at least 3.',
        'R = 2  ~> R = 3  ',
        'They always meet',
      ),
      'W is 3 and R is 3, which makes 6 seats for only 5 copies. At least one copy has to sit in both groups.',
      'If R + W is larger than N, every read meets the newest write in at least one copy.',
    ),
  ],
  131: [
    between(
      'Pick the newest, then repair the rest',
      `The copies disagree. A majority isn't what counts here, because the version number is. After choosing, the reader sends the right value back to those that fell behind.`,
      python(
        `
copies = {
    "red":   {"version": 7, "price": 20},
    "green": {"version": 7, "price": 20},
    "blue":  {"version": 8, "price": 25},  # try version 6
}

newest = max(copies.values(), key=lambda c: c["version"])
print("answer: the price is", newest["price"])

for name, copy in copies.items():
    if copy["version"] < newest["version"]:
        copies[name] = dict(newest)
        print("repaired", name)
print("all prices:", [c["price"] for c in copies.values()])`,
        'Two against one, and the one wins. Make blue the old one with version `6` and run it again.',
        '"version": 8 ~> "version": 6',
        'repaired blue',
      ),
    ),
  ],
  132: [
    between(
      'Which side may go on?',
      `The network splits a cluster in two. Each side counts its own members and compares that with the full size, not with the number it can still see.`,
      python(
        `
cluster = 5
left_side = 3       # try cluster = 4 and left_side = 2
right_side = cluster - left_side

needed = cluster // 2 + 1
print("votes needed:", needed)

active = 0
for name, size in [("left", left_side), ("right", right_side)]:
    if size >= needed:
        active += 1
        print(name, "side with", size, "keeps working")
    else:
        print(name, "side with", size, "stops accepting writes")
print("sides that work:", active)`,
        'Try a cluster of `4`, split into 2 and 2. An even number can leave nobody in charge.',
        'cluster = 5 ~> cluster = 4\nleft_side = 3  ~> left_side = 2  ',
        'sides that work: 0',
      ),
    ),
  ],
  138: [
    between(
      'A voter with a good memory',
      `A server gives out one vote per term, to whoever asks first. Writing it down before answering keeps the promise even after a restart.`,
      python(
        `
my_term = 4
voted_for = None

def ask_for_vote(candidate, term):
    global my_term, voted_for
    if term > my_term:           # a new election
        my_term, voted_for = term, None
    if term == my_term and voted_for in (None, candidate):
        voted_for = candidate
        return "yes"
    return "no"

print("Ann asks in term 5:", ask_for_vote("Ann", 5))
print("Bo asks in term 5:", ask_for_vote("Bo", 5))  # try 6
print("Ann asks again:", ask_for_vote("Ann", 5))`,
        'Bo comes too late. Let Bo try again in term `6`, and look at what Ann hears afterward.',
        'ask_for_vote("Bo", 5) ~> ask_for_vote("Bo", 6)',
        'Ann asks again: no',
      ),
    ),
  ],
  140: [
    between(
      'A bit of luck prevents a tie',
      `Every server waits before it runs for leader. If two wait almost the same time, both run and the votes split. A wider range of random waits makes that rare.`,
      python(
        `
import random
servers = 5
shortest, longest = 150, 160  # ms, try 150, 300
message_ms = 5  # time until the others hear about it

splits = 0
elections = 2000
for election in range(elections):
    waits = sorted(random.uniform(shortest, longest)
                   for s in range(servers))
    if waits[1] - waits[0] < message_ms:
        splits += 1  # two candidates at once

share = round(100 * splits / elections)
print("elections with two candidates:", share, "%")
print("mostly fine" if share < 25 else "too many ties")`,
        'Spread the waits from 150 to `300` ms.',
        'shortest, longest = 150, 160 ~> shortest, longest = 150, 300',
        'mostly fine',
      ),
    ),
  ],
  141: [
    between(
      'Does your page 3 match my page 3?',
      `Before a follower adds an entry, it compares the one in front of it. If that doesn't match, the leader goes back one step and tries again, until both agree.`,
      python(
        `
leader   = ["a1", "b1", "c2", "d3"]  # letter + term
follower = ["a1", "b1", "x1"]  # try ["a1"]

agree = len(leader)
while agree > 0 and follower[:agree] != leader[:agree]:
    print("entry", agree, "doesn't fit, go back")
    agree -= 1

print("they agree up to entry", agree)
print("follower drops:", follower[agree:])
follower = follower[:agree] + leader[agree:]
print("follower now:  ", follower)`,
        'Try a follower that slept through most of it: `["a1"]`. It has nothing to drop.',
        '["a1", "b1", "x1"] ~> ["a1"]',
        'they agree up to entry 1',
      ),
    ),
  ],
  142: [
    between(
      'Sort the servers and read the middle',
      `An entry is final once most servers have it. So sort how far everyone has gotten, and the middle one tells you how far the log is safe.`,
      python(
        `
# last entry stored on each of 5 servers
stored = {"leader": 9, "A": 9, "B": 6, "C": 5, "D": 2}  # try B: 9

order = sorted(stored.values(), reverse=True)
majority = len(stored) // 2 + 1
committed = order[majority - 1]

chart(stored, "Last entry on each server")
print("sorted:", order)
print("on", majority, "servers, so final up to entry", committed)`,
        'Server B catches up to `9`. The two slowest servers don’t matter for the result.',
        '"B": 6 ~> "B": 9',
        'final up to entry 9',
      ),
    ),
  ],
  145: [
    first(
      'Stop the money from disappearing. The transfer fails halfway, so take it all back.',
      'Ann sends 50 to Bo, but the power goes out after the first of two steps. A transaction ties both steps together. `COMMIT` keeps what has happened so far, and `ROLLBACK` undoes it.',
      sql(
        `
BEGIN;
UPDATE accounts SET money = money - 50 WHERE name = 'Ann';
-- the power goes out before Bo gets anything
COMMIT;  -- try ROLLBACK

SELECT name, money FROM accounts;
SELECT SUM(money) AS total FROM accounts;`,
        'Replace `COMMIT` with `ROLLBACK`.',
        'COMMIT;  -- try ROLLBACK ~> ROLLBACK;',
        '/total\n200/',
        'accounts(name, money): Ann, 100; Bo, 100',
      ),
      'After the rollback, Ann has her 100 back and the total is 200 again. Half a transfer never happened.',
      'A transaction makes several steps count as one. Either all of them happen, or none does.',
    ),
  ],
  147: [
    between(
      'Everyone says yes, or nothing happens',
      `The coordinator collects the answers and decides once, for all. Silence counts as a no, because nobody can build on a promise they didn't hear.`,
      python(
        `
answers = {"seat": "yes", "payment": None, "ticket": "yes"}
# None means no answer arrived, try "yes"

def decide(answers):
    for service, answer in answers.items():
        if answer != "yes":
            print(service, "said", answer)
            return "ABORT"
    return "COMMIT"

decision = decide(answers)
print("decision:", decision)
for service in answers:
    print("tell", service, "→", decision)`,
        'Let the payment service answer `yes`.',
        '"payment": None ~> "payment": "yes"',
        'decision: COMMIT',
      ),
    ),
  ],
  151: [
    between(
      'Every step packs its own undo',
      `A saga keeps a list of undo steps while it moves forward. When something breaks, it walks that list backward. No lock has to wait for anybody.`,
      js(
        `
const undo = []
const step = (name, back) => {
  console.log('done:', name)
  undo.push(back)
}

const flightIsFull = true // try false

try {
  step('book the hotel', 'cancel the hotel')
  step('rent a car', 'return the car')
  if (flightIsFull) throw new Error('no seat on the plane')
  step('book the flight', 'cancel the flight')
  console.log('Have a nice trip!')
} catch (problem) {
  console.log('problem:', problem.message)
  while (undo.length) console.log('undo:', undo.pop())
}`,
        'Find a seat on the plane: set `flightIsFull` to `false`.',
        'flightIsFull = true // try false ~> flightIsFull = false',
        'Have a nice trip!',
      ),
    ),
  ],
  152: [
    between(
      'The check belongs inside the update',
      `Both people see a free seat. The check sits inside the update, so the database lets only the first one through. The second update finds no matching row and changes nothing.`,
      sql(
        `
UPDATE seats SET owner = 'Ann'
WHERE seat = '12A' AND owner IS NULL;

UPDATE seats SET owner = 'Bo'
WHERE seat = '12A' AND owner IS NULL; -- try without the check

SELECT * FROM seats;`,
        'Remove `AND owner IS NULL` from Bo’s update. Now Bo steals the seat from Ann.',
        ' AND owner IS NULL; -- try without the check ~> ;',
        '12A | Bo',
        'seats(seat, owner): 12A, NULL; 12B, Cy',
      ),
    ),
  ],
  155: [
    between(
      'Keep a guest list',
      `The queue may deliver a message twice, and that's fine. The handler checks its list first, and it writes the ID down together with the work.`,
      js(
        `
const deliveries = [
  { id: 'm1', text: 'Welcome' },
  { id: 'm2', text: 'Your code is 42' },
  { id: 'm1', text: 'Welcome' }, // delivered twice
]

const checkList = false // try true
const seen = new Set()
let sent = 0

for (const message of deliveries) {
  if (checkList && seen.has(message.id)) continue
  seen.add(message.id)
  sent += 1
  console.log('email:', message.text)
}
console.log('emails sent:', sent)`,
        'Somebody gets two welcome emails. Turn on `checkList`.',
        'checkList = false // try true ~> checkList = true',
        'emails sent: 2',
      ),
    ),
  ],
  157: [
    between(
      'Pick up where the bookmark is',
      `The stream never changes. The reader only saves how far it got, and after a restart it continues from there. Save too early or too late, and you'll notice.`,
      python(
        `
stream = ["order 0", "order 1", "order 2", "order 3", "order 4"]
bookmark = 0

def read(how_many):
    global bookmark
    for number in range(bookmark, bookmark + how_many):
        print("  handled", stream[number])
        bookmark = number + 1  # try bookmark = number

print("first run")
read(2)
print("restart, bookmark is", bookmark)
read(2)
print("next one to read:", stream[bookmark])`,
        'The bookmark names the next message. Save `number` without the `+ 1` and see what gets handled twice.',
        'bookmark = number + 1  # try bookmark = number ~> bookmark = number',
        'restart, bookmark is 1',
      ),
    ),
  ],
  159: [
    between(
      'The bathtub in numbers',
      `Every second some messages arrive and some get done. If a bit more arrives than leaves, the line grows without end, even though everybody is busy.`,
      python(
        `
arrive = 105  # messages per second
workers = 5   # try 6
each_does = 20

waiting = 0
line = []
for second in range(60):
    waiting += arrive
    waiting -= min(waiting, workers * each_does)
    line.append(waiting)

chart(line, "Messages waiting, second by second")
print("waiting after a minute:", waiting)
delay = waiting / (workers * each_does)
print("delay:", round(delay, 1), "seconds")`,
        'It misses only 5 messages per second. Add a `6`th worker and look at the line.',
        'workers = 5  ~> workers = 6  ',
        'waiting after a minute: 0',
      ),
    ),
  ],
  161: [
    first(
      'Both people add 1 to the counter, but it ends at 1. Fix it so that it ends at 2.',
      'Reading, changing and writing are three separate moments. Both functions read a 0 before either of them writes. The code runs for real, and the pause stands for a slow network.',
      js(
        `
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let likes = 0

async function addLike(name) {
  const seen = likes // read
  await wait(50) // somebody else can get in here
  likes = seen + 1 // write, try likes = likes + 1
  console.log(name, 'saw', seen, 'and wrote', likes)
}

await Promise.all([addLike('Ann'), addLike('Bo')])
console.log('likes:', likes)`,
        'Don’t write back what you saw earlier. Add to the value that’s there now: `likes = likes + 1`.',
        'likes = seen + 1 // write, try likes = likes + 1 ~> likes = likes + 1',
        'likes: 2',
      ),
      'Now each write starts from the current value, with no gap between looking and changing.',
      'A lost update needs a gap between reading and writing. Close the gap, or check that nothing changed in it.',
    ),
  ],
  162: [
    between(
      'Only save if nobody was faster',
      `Every row carries a version. Bo opened the page at version 6, but someone else saved in the meantime. The update says which version it expects, and "0 rows" means no.`,
      sql(
        `
UPDATE pages
SET text = 'new text from Bo', version = version + 1
WHERE id = 1 AND version = 6;  -- try 7

SELECT * FROM pages;`,
        'Bo reloads the page, sees version `7` and tries again.',
        'version = 6;  -- try 7 ~> version = 7;',
        '1 | new text from Bo | 8',
        'pages(id, text, version): 1, text from Ann, 7',
      ),
    ),
  ],
  166: [
    between(
      'Count at two doors, add up later',
      `Each door only touches its own number. When the lists meet, they take the larger value per door, so hearing the same news twice does no harm.`,
      python(
        `
door_a = {"A": 5, "B": 1}  # A counts itself, knows an old B
door_b = {"A": 3, "B": 4}  # try "B": 10

def merge(x, y):
    return {door: max(x[door], y[door]) for door in x}

both = merge(door_a, door_b)
again = merge(both, door_b)  # the same news arrives twice

print("merged:", both)
print("visitors:", sum(both.values()))
print("after hearing it twice:", sum(again.values()))`,
        'Six more people walk in at door B, so B counts `10`.',
        '"B": 4} ~> "B": 10}',
        'visitors: 15',
      ),
    ),
  ],
  169: [
    between(
      'The average hides the slow ones',
      `Ninety-five visitors wait 20 ms and five wait 3 seconds. The average looks fine. Line everybody up and ask the one who stands near the end.`,
      python(
        `
waits = [20] * 95 + [3000] * 5  # ms
waits.sort()

def percentile(p):  # the wait of the person at p percent
    return waits[int(len(waits) * p / 100) - 1]

ask = 50  # try 99

print("average:", sum(waits) / len(waits), "ms")
print("p" + str(ask) + ":", percentile(ask), "ms")
if percentile(ask) > 1000:
    print("These people leave.")`,
        'The middle person is happy. Ask the one at `99` percent.',
        'ask = 50  ~> ask = 99  ',
        'These people leave.',
      ),
    ),
  ],
  170: [
    first(
      'Raise the number of servers until most pages are slow.',
      'Each server is fast 99% of the time. But a page is only done when its slowest server has answered, so the chance to get lucky everywhere shrinks with every server you add.',
      python(
        `
fast = 0.99        # chance that one server is fast
servers = 10       # change me

all_fast = fast ** servers
slow_pages = 100 * (1 - all_fast)

chart([100 * (1 - fast ** n) for n in range(0, 201, 10)],
      "Slow pages in %, for 0 to 200 servers")
print("servers per page:", servers)
print("slow pages:", round(slow_pages), "%")
if slow_pages > 50:
    print("Most pages are slow now.")`,
        'Between 60 and 80 servers, it tips over. Try `100`.',
        'servers = 10  ~> servers = 100  ',
        'Most pages are slow now.',
      ),
      'With 100 servers, the chance that all of them are fast is only about 37%. The rare case became the normal one.',
      'Asking many servers at once makes rare delays common. The page is as slow as its slowest part.',
    ),
  ],
  171: [
    between(
      'Simulate a checkout line',
      `Customers arrive at random moments, and each one takes about a minute. The closer the cashier gets to being busy all the time, the longer the line becomes.`,
      python(
        `
import random
busy = 0.5  # share of time the cashier works, try 0.95

def exponential(average):
    import math
    return -average * math.log(1 - random.random())

free_at, now, total_wait = 0, 0, 0
people = 20000
for person in range(people):
    now += exponential(1 / busy)
    start = max(now, free_at)
    total_wait += start - now
    free_at = start + exponential(1)

wait = total_wait / people
print("average wait:", round(wait, 1), "minutes")
print("Ouch, that's a long line." if wait > 8 else "That's fine.")`,
        'Keep the cashier busy `0.95` of the time. That isn’t even twice as much, but look at the wait.',
        'busy = 0.5  ~> busy = 0.95  ',
        'Ouch',
      ),
    ),
  ],
  172: [
    between(
      'Stop asking after three failures',
      `After a few failures in a row, the breaker opens and stops asking. That gives the broken service time to recover, and callers get their answer right away.`,
      python(
        `
limit = 99  # failures until it opens, try 3

failures = 0
asked = 0
for request in range(1, 11):
    if failures >= limit:
        print("request", request, "→ refused at once")
        continue
    asked += 1
    works = False  # the service is down
    if works:
        failures = 0
    else:
        failures += 1
        print("request", request, "→ waited 10 s, failed")

print("the broken service was asked", asked, "times")`,
        'Open the switch after `3` failures.',
        'limit = 99  ~> limit = 3  ',
        'asked 3 times',
      ),
    ),
  ],
  174: [
    between(
      'A bucket of tokens for every customer',
      `Each request costs one token, and the bucket refills slowly. One customer can use up their own bucket, but never anyone else's.`,
      python(
        `
size = 5
refill = 1  # tokens per second

tokens = {"Ann": size, "Bo": size}
asks = {"Ann": 1, "Bo": 20}  # per second, try Bo: 1

served = {"Ann": 0, "Bo": 0}
for second in range(10):
    for name in tokens:
        ok = min(asks[name], tokens[name])
        served[name] += ok
        tokens[name] = min(size, tokens[name] - ok + refill)

for name in served:
    print(name, "asked", asks[name] * 10, "got", served[name])`,
        'Bo floods the service and Ann doesn’t notice. Let Bo calm down to `1` per second. How many fail now?',
        '"Bo": 20} ~> "Bo": 1}',
        'Bo asked 10 got 10',
      ),
    ),
  ],
  178: [
    after(
      'Four seats, all or none',
      `A family wants four seats next to each other. The program looks at all of them before it takes any. Otherwise two families could each hold half a row and wait forever.`,
      python(
        `
seats = {"A1": None, "A2": None, "A3": "Zoe", "A4": None}
# try None for A3

def book(names, person):
    taken = [s for s in names if seats[s] is not None]
    if taken:
        return "no, " + ", ".join(taken) + " is taken"
    for s in names:
        seats[s] = person
    return "booked"

print("family:", book(["A1", "A2", "A3", "A4"], "Kim"))
print("seats: ", seats)`,
        'Zoe cancels, so A3 is `None`. Watch all four seats change in one move.',
        '"A3": "Zoe" ~> "A3": None',
        'family: booked',
      ),
    ),
  ],
  182: [
    between(
      'The sale and the letter in one drawer',
      `The order and the message about it go into the same transaction. A mail carrier reads the outbox later. So there's never an order without a message, or a message without an order.`,
      sql(
        `
BEGIN;
INSERT INTO orders VALUES (7, 'sofa');
INSERT INTO outbox VALUES (7, 'sofa was sold', 'waiting');
ROLLBACK;  -- something failed, try COMMIT

SELECT COUNT(*) AS orders FROM orders;
SELECT COUNT(*) AS messages FROM outbox;`,
        'Something failed, so both tables stay empty. Use `COMMIT`, and both get their row.',
        'ROLLBACK;  -- something failed, try COMMIT ~> COMMIT;',
        '/messages\n1/',
        'orders(id, item):\noutbox(order_id, message, status):',
      ),
    ),
  ],
}
