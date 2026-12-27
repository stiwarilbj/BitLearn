import { hands, sim, type Page } from '../../read/model.ts'
import { threads } from '../../run/model.ts'
import { everyone, together } from '../made.ts'

const minutes = `
nap = time.sleep
begin = time.perf_counter()

def minutes():
    return round(time.perf_counter() - begin)
`

export default {
  1826: [
    hands(
      'Ask, or be told',
      'The curtain goes up in about 20 minutes. Ivo can look every few seconds or every few minutes. Each point on the line is one way to do it.',
      sim(
        'cue',
        {},
        'Be late by less than *1* second, and look at most *10* times. Can you do it on the line?',
        'late<1 looks<=10',
      ),
    ),
    hands(
      'One look is enough',
      'Mara opens the curtain after 30 minutes. `curtain` is an event: something that has happened or hasn’t. `wait` sleeps until it has. With a time limit, it gives up and says `False`.',
      threads(
        `curtain = threading.Event()

def ivo():
    looks = 1
    while not curtain.wait(timeout=1):   # try curtain.wait()
        looks += 1
    print("Looks:", looks)
    print("Ivo starts at", minutes())

def mara():
    nap(30)
    curtain.set()        # wakes up everyone who waits

together(ivo, mara)`,
        'Let Ivo wait without a time limit: `curtain.wait()`.',
        'curtain.wait(timeout=1):   # try curtain.wait() ~> curtain.wait():',
        '/^Looks: 1$/',
        together + minutes,
      ),
      'Ivo starts at the same time, with one look instead of about thirty. And while Ivo sleeps, the processor is free for something else.',
    ),
  ],
  1827: [
    hands(
      'Who reaches into an empty box?',
      'Ivo and Mara want a moon each, and Bo brings two, one at a time. Whoever finds the box empty goes to sleep and gets called. You decide who’s next.',
      sim(
        'wakeup',
        {},
        'With `if`, let somebody grab nothing. Then switch to `while`, and make somebody go back to sleep.',
        'empty=1 loop=1 again>=1',
      ),
    ),
    hands(
      'One word makes the difference',
      'The same story in Python. `bell` is a condition: a lock with a waiting room. `bell.wait()` puts the lock back, sleeps, and takes it again after the call.',
      threads(
        `def puppet():
    global moons
    with bell:
        if moons == 0:       # one word has to change
            bell.wait()
        if moons == 0:
            print("Grabbed nothing!")
        moons -= 1

def bo():
    global moons
    for moon in range(2):
        with bell:
            moons += 1
            bell.notify()

together(puppet, puppet, bo)`,
        'Turn the first `if` into a `while`.',
        'if moons == 0:       # one word has to change ~> while moons == 0:',
        '/^no output: ([\\d,]+) of \\1$/',
        '@orders\n@quiet\n@good no output\nmoons = 0\n' +
          together.replace('import time\n', 'import time\nbell = threading.Condition()\n'),
      ),
      'With `if`, everything goes well in most orders. That’s what makes this mistake so hard to find: it needs a third person who comes at the right moment.',
    ),
  ],
  1828: [
    hands(
      '81 evenings with Ivo',
      'Every square is one evening. The column says when Ivo comes, and the row says when Bo calls. Green means that Ivo wakes up. Tap a square to see what happens there.',
      sim('lostcall', {}, 'Get rid of *all* red squares.', 'red=0'),
    ),
    hands(
      'Look at the board first',
      'Bo writes “ready” on the board and calls. If Ivo is already asleep by then, all is well. If not, the call is gone, but the board still says it.',
      threads(
        `ready = False

def ivo():
    with bell:
        bell.wait()        # only if it isn't ready yet
    print("Ivo plays")

def bo():
    global ready
    with bell:
        ready = True
        bell.notify()

together(ivo, bo)`,
        'Write `while not ready:` in front of the wait, and indent the wait.',
        "bell.wait()        # only if it isn't ready yet ~> while not ready:\\n            bell.wait()",
        '/^Ivo plays: ([\\d,]+) of \\1$/',
        '@orders\n@quiet\n@good Ivo plays\n' +
          together.replace('import time\n', 'import time\nbell = threading.Condition()\n'),
      ),
      'The order in which they come doesn’t matter anymore. Whoever waits always waits for something that’s written down, and never for the call itself.',
    ),
  ],
  1829: [
    hands(
      'Take one, put one back',
      'The stage is dark, so everyone needs a lantern. Three of them lie in a bowl. Tap somebody to let them ask for one, and tap again to put it back.',
      sim(
        'lanterns',
        {},
        'Get *4* people on stage. Then let Bo count along, and try the same trick once more.',
        'most>=4 bounded=1 refused>=1',
      ),
    ),
    hands(
      'The fuse holds three lamps',
      'Six puppets each need the light for two minutes, but the fuse blows if more than three lamps are on. A semaphore keeps count of them.',
      threads(
        `lamps = threading.Semaphore(6)     # how many may shine?

def scene(name):
    with lamps:
        with fuse_box:       # counts the lamps for us
            print(minutes(), name, "is on stage")
            nap(2)

everyone(scene, "Ivo", "Mara", "Pim", "Bo", "Ada", "Ben")
print("At most", fuse_box.most, "lamps at once")
print("Done at", minutes())`,
        'Let only `3` lamps shine at once.',
        'threading.Semaphore(6)     # how many may shine? ~> threading.Semaphore(3)',
        'Done at 4',
        everyone +
          minutes +
          `
class FuseBox:
    def __init__(self):
        self.count = threading.Lock()
        self.now = 0
        self.most = 0
    def __enter__(self):
        with self.count:
            self.now += 1
            self.most = max(self.most, self.now)
            if self.now == 4:
                print("The fuse is blown!")
    def __exit__(self, *info):
        with self.count:
            self.now -= 1

fuse_box = FuseBox()`,
      ),
      'With `Semaphore(1)`, it’s nearly a lock. The difference: a lock belongs to somebody. A semaphore only counts.',
    ),
  ],
  1830: [
    hands(
      'How big should the shelf be?',
      'The workshop builds puppets and puts them on a shelf. The stage takes them from there. Both need two minutes on average, but sometimes more and sometimes less.',
      sim(
        'betweenrooms',
        {},
        'Leave the times wild, and reach *95%* of the best pace with *8* places or fewer.',
        'spread>=100 pace>=95 size<=8',
      ),
    ),
    hands(
      'A shelf that says “wait a moment”',
      'The workshop needs one minute for a puppet, and the stage needs three. The shelf has no limit so far. How full does it get?',
      threads(
        `shelf = queue.Queue()         # try queue.Queue(maxsize=2)
fullest = 0

def workshop():
    global fullest
    for puppet in range(10):
        nap(1)
        shelf.put(puppet)     # waits if the shelf is full
        fullest = max(fullest, shelf.qsize())

def show():
    for scene in range(10):
        puppet = shelf.get()  # waits if it's empty
        nap(3)

together(workshop, show)
print("Fullest:", fullest, "- done at", minutes())`,
        'Give the shelf two places: `queue.Queue(maxsize=2)`.',
        'queue.Queue()         # try queue.Queue(maxsize=2) ~> queue.Queue(maxsize=2)',
        'Fullest: 2',
        'import queue\n' + together + minutes,
      ),
      'It takes exactly as long as before, because the stage sets the pace anyway. But only a few puppets lie around. With a million requests instead of ten puppets, that’s the difference between “slow” and “out of memory”.',
    ),
  ],
  1831: [
    hands(
      'The last one opens the curtain',
      'Seven jobs have to be done before act two can begin. Dashed bars are people who wait. Tap a job to hand it to the next person.',
      sim('curtain', {}, 'Open the curtain after *10* minutes.', 'open<=10'),
    ),
    hands(
      'Act two starts together',
      'Everyone plays act one at their own speed. Then the scenery changes, and nobody may start act two before all three are done.',
      threads(
        `def play(name, act_one):
    nap(act_one)
    print(minutes(), name, "is done with act one")
    pass                 # try curtain.wait() here
    print(minutes(), name, "starts act two")

curtain = threading.Barrier(3)     # opens when 3 have come
everyone(play, ("Ivo", 1), ("Mara", 4), ("Pim", 2))`,
        'Let everyone wait at the curtain: `curtain.wait()`.',
        'pass                 # try curtain.wait() here ~> curtain.wait()',
        '4 Ivo starts act two',
        `import threading
import time

def everyone(job, *lists):
    crew = [threading.Thread(target=job, args=args, name=args[0]) for args in lists]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
` + minutes,
      ),
      'Try `Barrier(4)` with three people. They’ll wait for somebody who never comes, and you know what that’s called.',
    ),
  ],
  1832: [
    hands(
      'Thirty seconds of darkness',
      'Six jobs, four people. A cue means: don’t start before the other one is done. Without any cues, everyone starts right away, and the castle lands on the trees.',
      sim(
        'scenechange',
        {},
        'Give at most *4* cues, so that nothing crashes on any of the 100 evenings and nobody’s late.',
        'crashed=0 late=0 cues<=4',
      ),
    ),
    hands(
      'Cues in code',
      'Three people, two events, and every possible order. An event stays set, so it doesn’t matter whether somebody comes before or after it. One cue is still missing.',
      threads(
        `forest_gone = threading.Event()
castle_down = threading.Event()

def ivo():
    print("forest gone")
    forest_gone.set()

def mara():
    forest_gone.wait()
    print("castle down")
    castle_down.set()

def pim():
    pass                 # wait for castle_down here
    print("throne in")

together(ivo, mara, pim)`,
        'Let Pim wait for the castle: `castle_down.wait()`.',
        'pass                 # wait for castle_down here ~> castle_down.wait()',
        '/^forest gone · castle down · throne in: ([\\d,]+) of \\1$/',
        '@orders\n@quiet\n@good forest gone\\ncastle down\\nthrone in\n' + together,
      ),
      'Now there’s only one order left, although three people work on their own. That’s what cues are for: they take away exactly the freedom that would do harm.',
    ),
  ],
} as Record<number, [Page, Page]>
