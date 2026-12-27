import { hands, sim, type Page } from '../../read/model.ts'
import { python, threads } from '../../run/model.ts'
import { everyone, together } from '../made.ts'

export default {
  1812: [
    hands(
      'How long do you wear it?',
      'Everyone does these five things for a guest. Two of them use the number on the wall, and those need the crown. Choose where it goes on and off.',
      sim(
        'crown',
        {},
        'Get four guests done in *16* minutes, with a number that’s always right. One of the lines may move.',
        'safe=1 minutes<=16',
      ),
    ),
    hands(
      'Two words that fix the door',
      'The door program from the last unit, with 4 bad orders out of 6. The crown is already lying around as `crown`. A `with` puts it on and takes it off again.',
      threads(
        `crown = threading.Lock()
visitors = 0

def door():
    global visitors
    visitors = visitors + 1    # only with the crown

together(door, door)
print("On the wall:", visitors)`,
        'Put `with crown:` above the line, and indent the line below it.',
        'visitors = visitors + 1    # only with the crown ~> with crown:\\n        visitors = visitors + 1',
        'On the wall: 2: 2 of 2',
        '@orders\n@quiet\n@good On the wall: 2\n' + together,
      ),
      'Six orders have become two: one of them goes first, or the other. Reading and writing can’t be torn apart anymore.',
    ),
  ],
  1813: [
    hands(
      'Break the good manners',
      'Ivo and Mara have two paper notes and one sign, but no crown. There are four ideas for how to share the stage. Move them yourself, or let a search go through every order.',
      sim(
        'courtesy',
        {},
        'Search all four. Three of them have an order that goes wrong. Which one doesn’t?',
        'broken=3 good=1',
      ),
    ),
    hands(
      'One wrong word',
      'Peterson’s idea in Python. `stage` counts how many puppets are on it at once. Somebody was a bit selfish here: the sign says “me first”.',
      threads(
        `wants = {"Ivo": False, "Mara": False}
sign = "nobody"

def play(me):
    global sign
    other = "Mara" if me == "Ivo" else "Ivo"
    wants[me] = True
    sign = me            # after you: change to other
    while wants[other] and sign == other:
        pass             # wait politely
    with stage:
        pass
    wants[me] = False

everyone(play, "Ivo", "Mara")
print("At most", stage.most, "on stage")`,
        'Write `sign = other`, so that everybody lets the other one go first.',
        'sign = me            # after you: change to other ~> sign = other',
        '/^At most 1 on stage: possible$(?!\\n)/',
        `@orders
@quiet
@good At most 1
@whole Stage
${everyone}
class Stage:
    def __init__(self):
        self.now = 0
        self.most = 0
    def __enter__(self):
        self.now += 1
        self.most = max(self.most, self.now)
    def __exit__(self, *info):
        self.now -= 1

stage = Stage()`,
      ),
      'There are endlessly many orders now, because somebody could keep looking for as long as they like. The search still gets through: it’s only a few hundred situations.',
    ),
  ],
  1814: [
    hands(
      'Only one free sign',
      'A hook with a sign decides who may go on stage. First, everyone looks and then hangs up “taken”. After that, try it with a swap: give one sign, get one sign.',
      sim(
        'swaplock',
        {},
        'With two moves, get two people on stage. Then switch to swapping, and try it again with at least *5* swaps.',
        'broke=1 swap=1 tries>=5 inside=1',
      ),
    ),
    hands(
      'Build a lock yourself',
      'The `hook` can be looked at, set, or swapped, and a swap is one single move. The line with `while` is the whole lock. Right now, it only looks.',
      threads(
        `def play(name):
    while hook.look() == "taken":   # try hook.swap("taken")
        pass
    hook.set("taken")
    with stage:
        pass
    hook.set("free")

everyone(play, "Ivo", "Mara")
print("At most", stage.most, "on stage")`,
        'Replace `hook.look()` with `hook.swap("taken")`.',
        'hook.look() == "taken":   # try hook.swap("taken") ~> hook.swap("taken") == "taken":',
        '/^At most 1 on stage: possible$(?!\\n)/',
        `@orders
@quiet
@good At most 1
@whole Stage Hook
${everyone}
class Stage:
    def __init__(self):
        self.now = 0
        self.most = 0
    def __enter__(self):
        self.now += 1
        self.most = max(self.most, self.now)
    def __exit__(self, *info):
        self.now -= 1

class Hook:
    def __init__(self):
        self.sign = "free"
    def look(self):
        return self.sign
    def set(self, sign):
        self.sign = sign
    def swap(self, sign):
        old = self.sign
        self.sign = sign
        return old

stage = Stage()
hook = Hook()`,
      ),
      'That’s a real lock, made of one loop and one swap. Every bigger lock in your computer has something like it at the bottom.',
    ),
  ],
  1815: [
    hands(
      'How long do you keep looking?',
      'A nap costs 10 µs: falling asleep, waking up, finding your place again. Looking costs exactly as long as it takes. You don’t know beforehand how long that’ll be.',
      sim(
        'spinsleep',
        {},
        'Find the rule that never loses more than *twice* as much as somebody who knew it before.',
        'worst<=2.01',
      ),
    ),
    hands(
      'Twice the best, at worst',
      'The same rule as a program. It tries every wait from 1 to 1,000 µs, compares your cost with the best possible one, and remembers the worst case.',
      python(
        `nap = 10             # fall asleep and wake up, in µs
patience = 100       # try 10

worst = 0
for wait in range(1, 1001):
    best = min(wait, nap)
    if wait <= patience:
        mine = wait              # looked until it was free
    else:
        mine = patience + nap    # gave up and slept
    worst = max(worst, mine / best)

print("At worst,", worst, "times the best")`,
        'Look for only `10` µs before you go to sleep.',
        'patience = 100       # try 10 ~> patience = 10',
        'At worst, 2.0 times the best',
      ),
      'Try 5 and 20 as well: both are worse. The best patience is as long as a nap costs. The same rule tells you when to stop renting skis and buy a pair.',
    ),
  ],
  1816: [
    hands(
      'How many keys?',
      'Twelve people, twelve drawers, 48 jobs. With one key, only one person can work. More keys help, until somebody has to do a stocktaking and needs all of them.',
      sim(
        'biglock',
        {},
        'Add *6* stocktakings to the list. Then find the number of keys that gets all jobs done first.',
        'counts=6 spare=0',
      ),
    ),
    hands(
      'Four hooks, one key',
      'Four puppeteers, four drawers, and every drawer takes a second. That should be done in one second. But look closely at how the `keys` are made.',
      threads(
        `keys = [threading.Lock()] * 4       # really four keys?

def fetch(drawer):
    with keys[drawer]:
        time.sleep(1)               # look for the prop

start = time.perf_counter()
everyone(fetch, 0, 1, 2, 3)
print("Done after", round(time.perf_counter() - start), "s")`,
        'Make four different keys: `[threading.Lock() for drawer in range(4)]`.',
        'keys = [threading.Lock()] * 4       # really four keys? ~> keys = [threading.Lock() for drawer in range(4)]',
        'Done after 1 s',
        `import threading
import time

def everyone(job, *things):
    crew = [threading.Thread(target=job, args=(thing,)) for thing in things]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      '`[lock] * 4` is a list with the same lock four times. It’s right, it’s safe, and it’s four times too slow. Nothing in the output would ever tell you why.',
    ),
  ],
  1817: [
    hands(
      'Let them look, but let them paint',
      'Everybody wants to see the new poster, and Bo wants to repaint a corner every ten minutes. Blue bars are lookers. A dashed bar is Bo, waiting.',
      sim(
        'readwrite',
        {},
        'Let at least *3* people look at once, but never let the painter wait longer than *4* minutes.',
        'together>=3 painter<=4',
      ),
    ),
    hands(
      'Three at the poster',
      'Three visitors look at the same poster, for two minutes each. `poster` is a lock that knows the difference: with `poster.paint`, you’re alone, and with `poster.look`, you’re not.',
      threads(
        `def visit(name):
    with poster.paint:         # try poster.look
        print(name, "looks at", minutes())
        nap(2)

everyone(visit, "Ada", "Ben", "Cleo")
print("Everyone is done at", minutes())`,
        'The visitors only look, so let them use `poster.look`.',
        'poster.paint:         # try poster.look ~> poster.look:',
        'Everyone is done at 2',
        `${everyone}
nap = time.sleep
begin = time.perf_counter()

def minutes():
    return round(time.perf_counter() - begin)

class Look:
    def __init__(self, paint):
        self.door = threading.Lock()
        self.paint = paint
        self.lookers = 0
    def __enter__(self):
        with self.door:
            self.lookers += 1
            if self.lookers == 1:
                self.paint.acquire()
    def __exit__(self, *info):
        with self.door:
            self.lookers -= 1
            if self.lookers == 0:
                self.paint.release()

class Poster:
    def __init__(self):
        self.paint = threading.Lock()
        self.look = Look(self.paint)

poster = Poster()`,
      ),
      'The first one in locks out the painters, and the last one out lets them in again. Open the code above to see how short that is.',
    ),
  ],
  1818: [
    hands(
      'Hand out the keys',
      'Eight puppeteers, sixteen drawers, four keys. Everybody loves the crown and the sword. Choose a key, then tap the drawers that should get it.',
      sim(
        'stripes',
        {},
        'Right now, one key does most of the work. Get the busiest key down to *28%* or less.',
        'busiest<=28',
      ),
    ),
    hands(
      'The remainder decides',
      'Nobody hands out keys by hand for a million drawers. The usual way is the remainder of a division: drawer 13 with 4 keys belongs to key 1.',
      threads(
        `keys = 1              # try 4
locks = [threading.Lock() for i in range(keys)]

def fetch(drawer):
    with locks[drawer % keys]:
        time.sleep(1)     # rummage for a second

start = time.perf_counter()
everyone(fetch, *range(8))
print(keys, "keys:", round(time.perf_counter() - start), "s")`,
        'Use `4` keys for the eight puppeteers.',
        'keys = 1              # try 4 ~> keys = 4',
        '4 keys: 2 s',
        `import threading
import time

def everyone(job, *things):
    crew = [threading.Thread(target=job, args=(thing,)) for thing in things]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'Now let everyone want the same drawer: `everyone(fetch, *[0] * 8)`. No number of keys helps against that.',
    ),
  ],
} as Record<number, [Page, Page]>
