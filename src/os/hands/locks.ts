import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  441: [
    hands(
      'Look and take in one go',
      'This instruction puts a 1 into the lock and hands you what was there before. Get a 0, and the lock is yours.',
      python(
        `lock = 0
steps = ["A tries", "B tries", "C tries"]  # add "A leaves"

def test_and_set():
    global lock
    old = lock  # the hardware does both at once
    lock = 1
    return old

for step in steps:
    who, action = step.split()
    if action == "leaves":
        lock = 0
        print(who, "gives it back")
        continue
    old = test_and_set()
    print(who, "gets", old, "->", "it's mine" if old == 0 else "wait")`,
        'Let A give it back: add `"A leaves"` after the first step.',
        'steps = ["A tries", "B tries", "C tries"] ~> steps = ["A tries", "A leaves", "B tries", "C tries"]',
        'B gets 0',
      ),
    ),
    hands(
      'One after the other',
      'Both want the same lock. The order depends on who asks first, and whether the winner ever lets go.',
      lab('Let B go first, and A later.'),
    ),
  ],
  442: [
    hands(
      'Only if nobody was faster',
      '“If it still says 6, write 7.” When somebody else was there before you, nothing happens, and you simply try again.',
      python(
        `memory = 6
surprise = None  # someone else writes this, try 9

def compare_and_swap(expected, new):
    global memory
    if memory != expected:
        return False  # it's not what you think anymore
    memory = new
    return True

while True:
    seen = memory
    if surprise is not None:
        memory, surprise = surprise, None
    worked = compare_and_swap(seen, seen + 1)
    print("saw", seen, "- worked" if worked else "- try again")
    if worked:
        break
print("memory:", memory)`,
        'Let somebody change it in between: set `surprise` to `9`.',
        'surprise = None ~> surprise = 9',
        'memory: 10',
      ),
    ),
    hands(
      'Say what you expect',
      'The memory holds a number. The swap to eight works only if you name the right one.',
      lab('Make the change from six to eight succeed.'),
    ),
  ],
  443: [
    hands(
      'Stand at the door or lie down?',
      'Going to sleep and waking up costs time, too. For a very short wait, you’re better off standing right there.',
      python(
        `wait = 3  # microseconds until the lock is free, try 40
sleep_cost = 5  # lie down and get up again

# Waiting at the door keeps the core busy the whole time.
chart({"stand": wait, "sleep": sleep_cost}, "Core time you use up")
print("better:", "stand" if wait <= sleep_cost else "sleep")

both = min(wait, sleep_cost) + (sleep_cost if wait > sleep_cost else 0)
print("stand a bit, then sleep:", both)`,
        'Wait longer: set `wait` to `40`.',
        'wait = 3 ~> wait = 40',
        'better: sleep',
      ),
    ),
    hands(
      'When does sleep pay off?',
      'One line grows with the wait. The other one always costs the same.',
      lab('Find the first wait for which sleeping costs less.'),
    ),
  ],
  444: [
    hands(
      'A bowl of tokens',
      'Whoever wants in takes a token. If the bowl is empty, you wait until somebody puts one back.',
      python(
        `tokens = 3
line = []
events = ["Ann", "Ben", "Cy", "Dee"]  # add "leave"

for event in events:
    if event == "leave":
        if line:
            # The token goes straight to the next in line.
            print(line.pop(0), "moves up")
        else:
            tokens += 1
    elif tokens:
        tokens -= 1
        print(event, "is in, tokens left:", tokens)
    else:
        line.append(event)
        print(event, "waits")`,
        'Let someone leave: add `"leave"` at the end.',
        '["Ann", "Ben", "Cy", "Dee"] ~> ["Ann", "Ben", "Cy", "Dee", "leave"]',
        'Dee moves up',
      ),
    ),
    hands(
      'Four in, two outside',
      'There are four tokens. Let more and more people arrive and see where they end up.',
      lab('Get exactly two people to wait.'),
    ),
  ],
  445: [
    hands(
      'Look again after waking up',
      'Somebody rang the bell: there’s something on the shelf! Until you get there, it may be gone again.',
      python(
        `shelf = []
bells = ["fast one takes it", "for you"]

def ring():
    # The bell rings twice, but the first time, someone is faster.
    if bells.pop(0) == "for you":
        shelf.append("bread")

def get():
    while not shelf:  # try if
        print("I wait ... the bell rings")
        ring()
    return shelf.pop() if shelf else "nothing there!"

print("I get:", get())`,
        'Look only once: use `if` instead of `while`.',
        'while not shelf: ~> if not shelf:',
        'nothing there',
      ),
    ),
    hands(
      'Sleep without holding the key',
      'Waiting means: give the key back, sleep, wake up, and take the key again. If you slept with the key, nobody could fill the shelf.',
      js(
        `const giveBack = true // try false
let key = 'reader'
const shelf = []
const log = []

function writer() {
  if (key) return log.push('writer: the key is gone')
  key = 'writer'
  shelf.push('bread')
  key = null // gives it back and rings the bell
  log.push('writer: put bread on the shelf')
}
if (giveBack) key = null // wait() does this for you
writer()
if (shelf.length) log.push('reader: got ' + shelf.pop())
else log.push('stuck: both of them wait')
console.log(log.join('\\n'))`,
        'Keep the key while you sleep: set `giveBack` to `false`.',
        'const giveBack = true ~> const giveBack = false',
        'stuck',
      ),
    ),
  ],
  446: [
    hands(
      'A box with five places',
      'The cook puts plates in, and the waiter takes them out. A full box stops one of them, an empty box the other.',
      python(
        `cooks, takes = 2, 1  # per round, try 3 for the waiter
size, box = 5, 0
history, cook_waited, waiter_waited = [], 0, 0

for _ in range(10):
    for _ in range(cooks):
        if box < size:
            box += 1
        else:
            cook_waited += 1  # no room left
    history.append(box)
    for _ in range(takes):
        if box:
            box -= 1
        else:
            waiter_waited += 1  # nothing there

chart(history, "Plates in the box")
print("the cook waited" if cook_waited else "the waiter waited")`,
        'Let the waiter take `3` in each round.',
        'cooks, takes = 2, 1 ~> cooks, takes = 2, 3',
        'the waiter waited',
      ),
    ),
    hands(
      'Make room first',
      'Five of the six places are taken, and three more plates are on their way.',
      lab('Take out as few as needed, so that all three fit and one is left on the counter.'),
    ),
  ],
  447: [
    hands(
      'Many visitors, one painter',
      'Looking at pictures together is no problem. Painting is different: for that, everybody else has to be outside.',
      python(
        `wants = ["look", "paint"]  # try ["look", "look"]
inside = []

for want in wants:
    if want == "look":
        free = "paint" not in inside
    else:
        free = not inside  # a painter needs an empty room
    if free:
        inside.append(want)
    print(want + ":", "come in" if free else "please wait")

if len(inside) == len(wants):
    print("both are in")`,
        'Let two people look: `["look", "look"]`.',
        '["look", "paint"] ~> ["look", "look"]',
        'both are in',
      ),
    ),
    hands(
      'Is it worth the trouble?',
      'Such a lock is a little slower than a plain one. It only pays off if a lot of people look and hardly anyone paints.',
      js(
        `const painters = 5 // percent of all visits, try 50
const together = 2 // visitors who can look at the same time

const visits = 100
const looks = visits - painters
const plain = visits // one at a time, whoever it is
const shared = painters + looks / together

chart({ 'one at a time': plain, 'looking together': shared }, 'Minutes')
console.log('saved:', Math.round(100 - shared), '%')`,
        'Make half of them painters: `50`.',
        'const painters = 5 ~> const painters = 50',
        'saved: 25 %',
      ),
    ),
  ],
  448: [
    hands(
      'Nobody goes on alone',
      'A hiking group meets at every hut. The next stage only starts when the slowest one has arrived.',
      python(
        `hours = {"Ann": 3, "Ben": 6, "Cy": 5}  # try 12 for Cy

here = 0
for name in sorted(hours, key=hours.get):
    here += 1  # one more has arrived
    if here < len(hours):
        print(hours[name], name, "arrives and waits")
    else:
        # The last one opens the gate for everybody.
        print(hours[name], name, "arrives, all go on at", hours[name])

waited = sum(max(hours.values()) - h for h in hours.values())
print("waited together:", waited)`,
        'Make Cy slower: `12` hours.',
        '"Cy": 5 ~> "Cy": 12',
        'all go on at 12',
      ),
    ),
    hands(
      'Four on their way',
      'They arrive after 2, 7, 3 and 5 hours. Move the clock forward.',
      lab('Stop as soon as the whole group can go on.'),
    ),
  ],
} as Record<number, [Page, Page]>
