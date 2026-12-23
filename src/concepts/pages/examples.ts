import { c, js, python, shell } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'
import { more } from './moreExamples.ts'

export const examples: Examples = {
  ...more,
  706: [
    between(
      'A note that outlives its desk',
      `Local variables vanish when a function returns. If you need the value longer, it has to live on the heap. In C, you say so yourself.`,
      c(
        `
#include <stdio.h>
#include <stdlib.h>

int *make_score(int points) {
  int *score = malloc(sizeof(int)); // lives on the heap
  *score = points;
  return score;
}

int main() {
  int *ann = make_score(10);
  int *bo = make_score(20);
  // bo = ann;

  *bo = 99;
  printf("Ann %d, Bo %d\\n", *ann, *bo);
  printf(ann == bo ? "one place in memory\\n" : "two places\\n");
  return 0;
}`,
        'Remove the `//`. Now both names point to the same place. What happens to Ann?',
        '// bo = ann; ~> bo = ann;',
        'Ann 99, Bo 99',
      ),
    ),
  ],
  709: [
    between(
      'A basement that only fills up',
      `The cache remembers every visitor and never forgets anyone. Nothing here is lost, so no garbage collector can help. It needs a limit.`,
      js(
        `
const limit = Infinity // try 100
const cache = new Map()
const sizes = []

for (let visitor = 0; visitor < 5000; visitor++) {
  cache.set(visitor, 'page for ' + visitor)
  if (cache.size > limit) {
    const oldest = cache.keys().next().value
    cache.delete(oldest)
  }
  if (visitor % 250 === 0) sizes.push(cache.size)
}

chart(sizes, 'Entries in the cache over time')
console.log('entries at the end:', cache.size)`,
        'Set a `limit` of `100`. The curve bends and stays flat.',
        'limit = Infinity // try 100 ~> limit = 100',
        'entries at the end: 100',
      ),
    ),
  ],
  710: [
    between(
      'How many pots on the stove?',
      `Most requests spend their time waiting for a disk or another server. While one waits, the core can serve the next. A simple estimate says how many threads that takes.`,
      python(
        `
cores = 4
working = 5     # ms on the core for each request
waiting = 45    # ms for the disk, try 0

threads = cores * (1 + waiting / working)

def busy(count):
    share = working / (working + waiting)
    return min(100, 100 * count * share / cores)

chart([busy(n) for n in range(1, 61)],
      "Percent of the cores in use, with 1 to 60 threads")
print("useful threads:", round(threads))`,
        'What if the work never waits, like compressing a video? Set `waiting` to `0`.',
        'waiting = 45    # ms for the disk, try 0 ~> waiting = 0',
        '/useful threads: 4$/',
      ),
    ),
  ],
  713: [
    first(
      'Two workers add 1 at the same time, and one gets lost. Repair it.',
      'Each worker reads the number, thinks for a moment and writes the result. During that pause, the other one reads the old number. `await` marks the place where someone else can get in between.',
      js(
        `
let count = 0
const pause = () => new Promise((done) => setTimeout(done, 10))

async function addOne(name) {
  const seen = count
  await pause() // someone else can run now
  count = seen + 1
  console.log(name, 'read', seen, 'and wrote', count)
}

const one = addOne('Ann')
// await one
const two = addOne('Bo')
await two
console.log('count:', count)`,
        'Let Bo start only after Ann is done: remove the `//` in front of `await one`.',
        '// await one ~> await one',
        'count: 2',
      ),
      'Now Bo reads the number after Ann has written it. Reading and writing belong together.',
      'A lost update needs only one gap between reading and writing. A lock closes that gap by letting one in at a time.',
    ),
  ],
  716: [
    between(
      'A garage with two spaces',
      `Six downloads want to start at once, but only a few may run at the same time. The rest wait for a free place. Watch how the log changes with the limit.`,
      js(
        `
const limit = 2 // try 6
let running = 0
let most = 0
const waiting = []

async function download(name) {
  if (running >= limit)
    await new Promise((go) => waiting.push(go))
  running += 1
  most = Math.max(most, running)
  await new Promise((done) => setTimeout(done, 20)) // the work
  running -= 1
  console.log(name, 'done')
  waiting.shift()?.() // the next one may go
}

const names = ['a', 'b', 'c', 'd', 'e', 'f']
await Promise.all(names.map(download))
console.log('at the same time:', most)`,
        'Open the gate for all `6`.',
        'limit = 2 // try 6 ~> limit = 6',
        'at the same time: 6',
      ),
    ),
  ],
  718: [
    first(
      'The bell should ring after 50 ms. Get the heavy work out of its way.',
      'JavaScript has a single waiter. While it carves the roast, nobody else gets served, not even a timer that’s long due. Breaks give the others a chance.',
      js(
        `
const takeBreaks = false // try true
const start = Date.now()
const breathe = () => new Promise((go) => setTimeout(go))

setTimeout(() => {
  const late = Date.now() - start - 50
  console.log(late < 40 ? '🔔 on time' : '🔔 far too late')
}, 50)

for (let slice = 0; slice < 30; slice++) {
  const until = Date.now() + 10 // 10 ms of heavy work
  while (Date.now() < until);
  if (takeBreaks) await breathe()
}
console.log('the roast is carved')`,
        'Turn on `takeBreaks`, so that the work is cut into slices.',
        'takeBreaks = false // try true ~> takeBreaks = true',
        '🔔 on time',
      ),
      'After every slice, the waiter looks around and sees that the bell is due.',
      'The event loop can only do one thing at a time. Long calculations block everyone, so split them or move them elsewhere.',
    ),
  ],
  721: [
    between(
      'What happens when the input doubles?',
      `Two ways to find a double entry. One compares every pair, the other remembers what it has seen. Count the steps instead of the seconds.`,
      python(
        `
people = 100  # try 200, then 400

pairs = 0
for a in range(people):
    for b in range(a):
        pairs += 1       # compare two of them

seen = set()
looks = 0
for person in range(people):
    looks += 1           # one look into the set
    seen.add(person)

print(people, "people")
print("every pair:", pairs, "steps")
print("with a set:", looks, "steps")`,
        'Double the number of people. Which count doubles, and which one gets four times as large?',
        'people = 100  # try 200, then 400 ~> people = 200',
        'every pair: 19900 steps',
      ),
    ),
  ],
  722: [
    between(
      'How much do you carry when you move?',
      `A list is full, so everything moves into a larger one. Add only one place each time and you'll be moving forever. Double it and you'll hardly notice.`,
      python(
        `
double = False  # try True

room = 1
used = carried = 0
for item in range(1000):
    if used == room:
        carried += used           # move everything
        room = room * 2 if double else room + 1
    used += 1

print("items added:", used)
print("items carried:", carried)
print("per item:", round(carried / used, 1))`,
        'Turn on `double`.',
        'double = False  # try True ~> double = True',
        'items carried: 1023',
      ),
    ),
  ],
  723: [
    between(
      'Too many coats on one hook',
      `The hash decides which hook a name gets. With only a few hooks, they pile up, and you have to search through the pile. More hooks make the piles shorter.`,
      js(
        `
const hooks = 3 // try 13
const names = ['Ann', 'Bo', 'Cy', 'Di', 'Eve', 'Fay', 'Gus']

function hash(name) {
  let sum = 7
  for (const letter of name) sum = sum * 31 + letter.charCodeAt(0)
  return sum % hooks
}

const rack = Array.from({ length: hooks }, () => [])
for (const name of names) rack[hash(name)].push(name)

rack.forEach((pile, hook) => console.log(hook, pile.join(' ')))
const longest = Math.max(...rack.map((pile) => pile.length))
console.log('longest pile:', longest)`,
        'Put up `13` hooks.',
        'hooks = 3 // try 13 ~> hooks = 13',
        'longest pile: 2',
      ),
    ),
  ],
  727: [
    between(
      'A cache that forgets the oldest',
      `A JavaScript Map remembers the order in which you add things. Delete an entry and add it again, and it moves to the end. That's all an LRU cache needs.`,
      js(
        `
const size = 3
const cache = new Map()

function use(page) {
  if (cache.has(page)) cache.delete(page) // take it out
  cache.set(page, true)                   // put it on top
  if (cache.size > size) {
    const oldest = cache.keys().next().value
    cache.delete(oldest)
    console.log(page, 'pushes out', oldest)
  }
}

const visits = ['home', 'news', 'cart', 'help']
visits.forEach(use) // what if 'home' comes twice?
console.log('kept:', [...cache.keys()].join(', '))`,
        'Visit `home` once more before `help`. Who has to leave now?',
        "'cart', 'help'] ~> 'cart', 'home', 'help']",
        'help pushes out news',
      ),
    ),
  ],
  728: [
    between(
      'Three requests per ten seconds',
      `Every request gets a ticket with the time on it. Tickets older than ten seconds are thrown away. If three are left, the next request has to wait.`,
      python(
        `
limit = 3
window = 10  # seconds, try 5
requests = [1, 2, 4, 8, 12, 13]

tickets = []
allowed = 0
for now in requests:
    while tickets and tickets[0] <= now - window:
        tickets.pop(0)       # too old
    if len(tickets) < limit:
        tickets.append(now)
        allowed += 1
        print("second", now, "ok     ", tickets)
    else:
        print("second", now, "blocked", tickets)

print("allowed:", allowed, "of", len(requests))`,
        'Make the window shorter, `5` seconds. Old tickets expire sooner.',
        'window = 10  # seconds, try 5 ~> window = 5',
        'allowed: 6 of 6',
      ),
    ),
  ],
  729: [
    first(
      'Ann’s cart changes although nobody touched it. Give Bo a separate cart.',
      'Assigning a list doesn’t copy it. It only gives the same list a second name. Whatever you do through one name shows up under the other as well.',
      python(
        `
ann = ["bread", "milk"]

bo = ann  # try list(ann)
bo.append("cake")

print("Ann:", ann)
print("Bo: ", bo)
print("same list?", ann is bo)`,
        'Make a copy with `list(ann)`.',
        'bo = ann  # try list(ann) ~> bo = list(ann)',
        "Ann: ['bread', 'milk']",
      ),
      '`list(ann)` creates a new list with the same content. From then on, both live their own lives.',
      'A variable is a name, not a box. Two names can stand for the same object, and `is` tells you whether they do.',
    ),
    between(
      'Watch the default list grow',
      `The empty list in the first line is created only once, when Python reads the function. Every call without a list gets the same one. It's a classic interview question.`,
      python(
        `
def add(item, cart=[]):  # try cart=None
    if cart is None:
        cart = []        # a fresh one for every call
    cart.append(item)
    return cart

print(add("bread"))
second = add("milk")
print(second)
print("clean" if len(second) == 1 else "why is there bread?")`,
        'Use `None` as the default.',
        'cart=[]):  # try cart=None ~> cart=None):',
        'clean',
      ),
    ),
  ],
  730: [
    between(
      'What may be a key?',
      `The hash of a key says where to look for it. A list can change, and then its hash would change, too. So Python refuses to compute one.`,
      python(
        `
place = [3, 4]  # try (3, 4)

try:
    hash(place)  # in which drawer does it go?
    visits = {place: "lake"}
    print("stored:", visits)
except TypeError:
    print("refused: a", type(place).__name__, "can't be a key")`,
        'Use round brackets. A tuple can’t change, so it’s fine.',
        '[3, 4]  # try (3, 4) ~> (3, 4)',
        'stored: {(3, 4):',
      ),
    ),
  ],
  731: [
    between(
      'If it quacks, it’s fine',
      `The function doesn't ask what kind of thing it gets. It only needs one method. A new class with that method works right away, without changing the function.`,
      python(
        `
class Duck:
    def speak(self):
        return "Quack!"

class Robot:
    def beep(self):  # try speak
        return "Beep!"

def greet(someone):
    print(type(someone).__name__, "says", someone.speak())

greet(Duck())
try:
    greet(Robot())
except AttributeError:
    print("A Robot can't do that.")`,
        'Keep the promise: rename `beep` to `speak`.',
        'def beep(self):  # try speak ~> def speak(self):',
        'Robot says Beep!',
      ),
    ),
  ],
  732: [
    between(
      'Put it together from parts',
      `The lamp doesn't inherit from a battery. It has one, and you can swap it. For a new kind of lamp, you don't need a new class.`,
      js(
        `
const battery = () => ({ name: 'battery', hours: 5 })
const solar = () => ({ name: 'solar panel', hours: 12 })

class Lamp {
  constructor(power) {
    this.power = power // has a power source
  }
  describe() {
    const { name, hours } = this.power
    return 'runs for ' + hours + ' hours with a ' + name
  }
}

const lamp = new Lamp(battery()) // try solar()
console.log(lamp.describe())`,
        'Build the lamp with a solar panel. The class stays as it is.',
        'battery()) // try solar() ~> solar())',
        'runs for 12 hours',
      ),
    ),
  ],
  733: [
    between(
      'Close it, even after an error',
      `Something goes wrong in the middle, and the last line never runs. \`with\` closes the door in any case, even if there's an error.`,
      python(
        `
class Door:
    def __enter__(self):
        print("door opens")
    def __exit__(self, *problem):
        print("door closes")

use_with = False  # try True
try:
    if use_with:
        with Door():
            raise ValueError("fire alarm")
    else:
        door = Door()
        door.__enter__()
        raise ValueError("fire alarm")
        door.__exit__()   # never reached
except ValueError as problem:
    print("problem:", problem)`,
        'Turn on `use_with`. When does the door close, before or after the problem is reported?',
        'use_with = False  # try True ~> use_with = True',
        'door closes',
      ),
    ),
  ],
  735: [
    between(
      'One car at a time',
      `Reading everything into a list needs memory for all of it. A generator hands over one piece and forgets it. The program tracks how many pieces were held at the same time.`,
      python(
        `
stream = False  # try True
held = most = 0

def read_cars():
    global held, most
    for number in range(100000):
        held += 1
        most = max(most, held)
        yield number
        if stream:
            held -= 1  # already dealt with

cars = read_cars() if stream else list(read_cars())
count = sum(1 for car in cars)

print("cars:", count)
print("in memory at the same time:", most)`,
        'Turn on `stream`.',
        'stream = False  # try True ~> stream = True',
        '/at the same time: 1$/',
      ),
    ),
  ],
  736: [
    between(
      'The copy with a hidden connection',
      `A shallow copy makes a new outer list, but the inner ones are still shared. Change something inside, and your "backup" changes, too.`,
      js(
        `
const board = [['X', ' '], [' ', 'O']]

const backup = [...board] // try structuredClone(board)

board[0][1] = 'X' // the next move

console.log('board: ', board)
console.log('backup:', backup)
console.log(backup[0][1] === ' ' ? 'safe' : 'the backup changed!')`,
        'Copy everything, down to the last level, with `structuredClone`.',
        '[...board] // try structuredClone(board) ~> structuredClone(board)',
        'safe',
      ),
    ),
  ],
  737: [
    between(
      'How long do people use the old address?',
      `Everyone who has looked up the address keeps it for a while. The TTL says how long. During that time, both servers have to be running.`,
      python(
        `
import random
ttl = 60  # minutes, try 5

random.seed(3)
visitors = [random.uniform(0, ttl) for v in range(1000)]
# minutes until each one asks again

still_old = []
for minute in range(0, 70, 2):
    still_old.append(sum(v > minute for v in visitors))

chart(still_old, "Visitors on the old server, every 2 minutes")
print("after 10 minutes:", still_old[5], "of 1000 on the old one")`,
        'Lower the TTL to `5` minutes a day before you move.',
        'ttl = 60  # minutes, try 5 ~> ttl = 5',
        'after 10 minutes: 0 of 1000',
      ),
    ),
  ],
  739: [
    between(
      'The most precise sign wins',
      `Several signs can fit the same address. The router takes the one with the most matching bits. \`/24\` means that the first 24 bits have to agree.`,
      python(
        `
def bits(ip):
    return "".join(f"{int(part):08b}" for part in ip.split("."))

signs = {
    "0.0.0.0/0": "to the internet",
    "10.0.0.0/8": "to the company",
    "10.1.2.0/24": "to the office",
}
address = "10.1.2.99"  # try "10.9.9.9" and "8.8.8.8"

best = -1
for sign, way in signs.items():
    network, length = sign.split("/")
    length = int(length)
    if bits(address)[:length] == bits(network)[:length]:
        print("fits:", sign)
        if length > best:
            best, answer = length, way
print(address, "goes", answer)`,
        'Where does `10.9.9.9` go?',
        '"10.1.2.99"  # try "10.9.9.9" and "8.8.8.8" ~> "10.9.9.9"',
        '10.9.9.9 goes to the company',
      ),
    ),
  ],
  742: [
    between(
      'Put the novel back together',
      `The packets arrive in the wrong order. The receiver may only hand over what's complete from the start. Everything after a gap has to wait.`,
      python(
        `
arrived = [(1, "Once"), (3, "a"), (4, "time"), (2, "upon")]
# try deleting (2, "upon")

shelf = {}
expected = 1
story = []
for number, text in arrived:
    shelf[number] = text
    while expected in shelf:
        story.append(shelf.pop(expected))
        expected += 1
    print("got", number, "→", " ".join(story), list(shelf))

if shelf:
    print("please send packet", expected, "again")`,
        'Lose packet 2. The rest is there, but nobody gets to read it.',
        ', (2, "upon")] ~> ]',
        'please send packet 2 again',
      ),
    ),
  ],
  744: [
    between(
      'More bandwidth doesn’t help a small page',
      `Before the first byte arrives, a few round trips are due. For a small page, they're almost everything. A faster line can't shorten the distance.`,
      python(
        `
size_mb = 0.1        # try 500
round_trip = 100     # ms, across the ocean
trips = 3            # hello, encryption, request

def seconds(mbit):
    return trips * round_trip / 1000 + size_mb * 8 / mbit

slow_line, fast_line = seconds(100), seconds(1000)
chart({"100 Mbit": slow_line, "1000 Mbit": fast_line}, "Seconds")

gain = slow_line / fast_line
print("ten times the bandwidth:", round(gain, 2), "times faster")`,
        'Load a film with `500` MB instead.',
        'size_mb = 0.1        # try 500 ~> size_mb = 500',
        'bandwidth: 9.37 times faster',
      ),
    ),
  ],
  746: [
    first(
      'The customer clicked once, but the answer got lost and the app sent it again. Charge them only once.',
      'The server can’t know whether a request is new or repeated, unless it carries a number. With the same number, the second attempt should return the first result instead of doing the work again.',
      js(
        `
const useKey = false // try true
let charged = 0
const done = new Map()

function pay(amount, key) {
  if (useKey && done.has(key)) return done.get(key)
  charged += amount
  const answer = 'paid ' + amount
  done.set(key, answer)
  return answer
}

// the first answer never arrives, so the app tries again
pay(30, 'order-7')
console.log('answer:', pay(30, 'order-7'))
console.log('charged in total:', charged)`,
        'Turn on `useKey`.',
        'useKey = false // try true ~> useKey = true',
        'charged in total: 30',
      ),
      'The server recognizes `order-7` and repeats its old answer. The customer notices nothing.',
      'A request that’s safe to repeat is called idempotent. A unique key turns even a payment into one.',
    ),
  ],
  747: [
    between(
      'Retry only what’s worth it',
      `The first digit tells you who has to do something. With 5xx, the server has a problem, and waiting may help. With 4xx, the same request will fail again.`,
      js(
        `
const status = 404 // try 503 and 429

const kind = Math.floor(status / 100)
const meaning = {
  2: 'it worked',
  3: 'look somewhere else',
  4: 'your request is the problem',
  5: 'the server has a problem',
}[kind]

const retry = kind === 5 || status === 429 // too many
console.log(status, '→', meaning)
console.log(retry ? 'wait and try again' : "don't repeat it")`,
        'The server is overloaded and answers with `503`.',
        'status = 404 // try 503 and 429 ~> status = 503',
        'wait and try again',
      ),
    ),
  ],
}
