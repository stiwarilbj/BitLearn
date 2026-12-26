import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  713: [
    hands(
      'One plus one is one',
      'Each worker reads the number, thinks for a moment and writes the result. During that pause, the other one reads the old number. `await` marks the place where someone else can get in between.',
      js(
        `let count = 0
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
    ),
    hands(
      'One after the other',
      'Two workers add to the same number. Compare what happens if they overlap, and if they take turns.',
      lab('Make sure that B sees what A has added.'),
    ),
  ],
  714: [
    hands(
      'As much as needed, as little as possible',
      'While one holds the lock, everyone else waits. So only the lines that belong together go inside, and slow things stay out.',
      python(
        `steps = {"check": 5, "book": 5, "email": 200}  # ms
inside = ["check", "book", "email"]  # try it without the email
people = 3

locked = sum(steps[s] for s in inside)
outside = sum(steps.values()) - locked

time = 0
for n in range(1, people + 1):
    print("person", n, "waits", time, "ms")
    time += locked  # only one at a time in here
print("all done after", time + outside, "ms")
# "check" and "book" have to stay together, or both see room.`,
        'Take the email out of the lock: `inside = ["check", "book"]`.',
        'inside = ["check", "book", "email"] ~> inside = ["check", "book"]',
        'all done after 230 ms',
      ),
    ),
    hands(
      'Checked together, booked together',
      'Two people want 70 of the 100 dollars. If the check is outside of the lock, both of them think there’s enough.',
      js(
        `const lockCheck = false // try true
let balance = 100
const wants = { Ann: 70, Ben: 70 }
const mayTake = {}

// Without a lock around it, both check before anyone takes.
if (!lockCheck) for (const n in wants) mayTake[n] = balance >= wants[n]

for (const name in wants) {
  if (lockCheck) mayTake[name] = balance >= wants[name]
  if (mayTake[name]) balance -= wants[name]
  console.log(name, mayTake[name] ? 'gets 70' : 'gets nothing')
}
console.log('balance:', balance)`,
        'Lock the check as well: set `lockCheck` to `true`.',
        'const lockCheck = false ~> const lockCheck = true',
        'balance: 30',
      ),
    ),
  ],
  715: [
    hands(
      'Everyone waits for someone',
      'A has the pen and wants the paper. B has the paper and wants the pen. Nobody lets go, so nobody ever goes on.',
      python(
        `wants = {"A": ["pen", "paper"],
         "B": ["paper", "pen"]}  # try the same order as A
owner, step, done = {}, {"A": 0, "B": 0}, []

for _ in range(10):
    for me in wants:
        if me in done:
            continue
        thing = wants[me][step[me]]
        if owner.get(thing, me) != me:
            print(me, "waits for the", thing)
            continue
        owner[thing] = me
        step[me] += 1
        if step[me] == 2:
            done.append(me)  # both used, now put them back
            owner = {t: w for t, w in owner.items() if w != me}
    if len(done) == 2:
        break
print("both are done" if len(done) == 2 else "stuck forever")`,
        'Let B start with the pen as well: `["pen", "paper"]`.',
        '"B": ["paper", "pen"] ~> "B": ["pen", "paper"]',
        'both are done',
      ),
    ),
    hands(
      'The same order for everyone',
      'Two locks, two workers. Three rules are on offer, and only one makes a circle impossible.',
      lab('Choose the rule that prevents the circle.'),
    ),
  ],
  716: [
    hands(
      'Three phones for ten people',
      'There are only so many connections. If all of them are taken, the rest have to wait in line.',
      python(
        `connections = 3
people = 10
takes = 4  # seconds, try 1

free_at = [0] * connections
waits = []
for n in range(people):
    line = free_at.index(min(free_at))  # the first one to be free
    waits.append(free_at[line])
    free_at[line] += takes

chart(waits, "Seconds of waiting for each person")
print("last one waits:", waits[-1])
# Often it helps more to finish faster than to add connections.`,
        'Shorten each call: `takes = 1`.',
        'takes = 4 ~> takes = 1',
        'last one waits: 3',
      ),
    ),
    hands(
      'Four in line',
      'The pool has a fixed size. Whoever comes after that has to wait.',
      lab('Let exactly four requests wait.'),
    ),
  ],
  717: [
    hands(
      'Look again after waking up',
      'You were woken up because something was there. But somebody else was faster. So look again before you reach for it.',
      python(
        `basket = []
wake_ups = [None, "bread"]  # the first time, it's already gone

def wait():
    thing = wake_ups.pop(0)
    print("woken up,", "found " + thing if thing else "but it's empty")
    if thing:
        basket.append(thing)

# "while" checks again each time, "if" just believes it.
while not basket:
    wait()

print("take:", basket.pop() if basket
      else "nothing in the basket, crash")`,
        'Look only once: replace `while` with `if`.',
        'while not basket: ~> if not basket:',
        'nothing in the basket',
      ),
    ),
    hands(
      'Wait, wake up, check, go',
      'The same thing with real waiting. The baker brings bread twice, and two customers want some. The loop makes it safe.',
      js(
        `const loaves = 2 // try 1
const basket = []
const waiting = []
const wokenUp = () => new Promise((go) => waiting.push(go))
const pause = (ms) => new Promise((go) => setTimeout(go, ms))
const happy = []

async function customer(n) {
  while (basket.length === 0) await wokenUp() // check again
  basket.pop()
  happy.push(n)
  console.log('customer', n, 'has bread')
}
customer(1)
customer(2)
for (let i = 0; i < loaves; i++) {
  await pause(20)
  basket.push('bread')
  waiting.splice(0).forEach((go) => go()) // wake up everyone
}
await pause(20)
if (happy.length < 2) console.log('customer 2 is still waiting')`,
        'Let the baker bring only one: `loaves = 1`.',
        'const loaves = 2 ~> const loaves = 1',
        'customer 2 is still waiting',
      ),
    ),
  ],
  718: [
    hands(
      'Don’t block the counter',
      'JavaScript has a single waiter. While it carves the roast, nobody else gets served, not even a timer that’s long due. Breaks give the others a chance.',
      js(
        `const takeBreaks = false // try true
const start = Date.now()
const breathe = () => new Promise((go) => setTimeout(go))

setTimeout(() => {
  const late = Date.now() - start - 50
  console.log(late < 100 ? '🔔 on time' : '🔔 far too late')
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
    ),
    hands(
      'In small pieces',
      '80 ms of work in one go blocks everything. In pieces, others get their turn in between.',
      lab('Let nobody wait longer than 10 ms.'),
    ),
  ],
  719: [
    hands(
      'First pack, then ring',
      'One thread prepares something and raises a flag. The other one sees the flag and takes the box. The order decides if the box is full.',
      python(
        `steps = ["fill the box", "raise the flag"]  # try it reversed

box, flag = "empty", False
for step in steps:
    if step == "fill the box":
        box = "full"
    else:
        flag = True
    print("writer:", step)
    # The reader could look at any moment, like right now.
    if flag:
        print("reader sees the flag, the box is", box
              + ("!" if box == "empty" else ""))
        break
    print("reader: no flag yet, I'll wait")`,
        'Raise the flag first: swap the two lines.',
        'steps = ["fill the box", "raise the flag"] ~> steps = ["raise the flag", "fill the box"]',
        'the box is empty!',
      ),
    ),
    hands(
      'A box that arrives as a whole',
      'Instead of a flag, you can put everything into one object and swap it in one go. The reader then sees the old one or the new one, but never half of it.',
      js(
        `const inOneGo = true // try false
let offer = { name: 'old name', price: 'old price' }
const read = () => {
  console.log('reader sees:', offer.name + ',', offer.price)
}

read()
if (inOneGo) {
  const next = { name: 'new name', price: 'new price' }
  read() // nothing has happened for the reader yet
  offer = next // one single step
} else {
  offer.name = 'new name'
  read() // right in the middle
  offer.price = 'new price'
}
read()`,
        'Change it bit by bit: set `inOneGo` to `false`.',
        'const inOneGo = true ~> const inOneGo = false',
        'reader sees: new name, old price',
      ),
    ),
  ],
  720: [
    hands(
      'One seat, two buyers',
      'Both look at the same moment and see one free seat. Whether both get a confirmation depends on who does the counting.',
      python(
        `who_checks = "app"  # try "store"
seats = 1

# Both apps look before anyone buys.
seen = {"Ann": seats, "Ben": seats}

confirmed = []
for name in ("Ann", "Ben"):
    if who_checks == "app":
        ok = seen[name] > 0  # an old number
    else:
        ok = seats > 0  # looked at right now, with the lock held
    if ok:
        seats -= 1
        confirmed.append(name)

print("confirmed:", confirmed)
print("seats left:", seats)`,
        'Let the store check and count in one step: `"store"`.',
        'who_checks = "app" ~> who_checks = "store"',
        "confirmed: ['Ann']",
      ),
    ),
    hands(
      'Exactly one confirmation',
      'Two agents arrive together, and there’s one seat left. Three procedures are on offer.',
      lab('Make sure that only one of them gets the seat.'),
    ),
  ],
} as Record<number, [Page, Page]>
