import { hands, sim, type Page } from '../../read/model.ts'
import { c, threads } from '../../run/model.ts'
import { together } from '../made.ts'

export default {
  1847: [
    hands(
      'Two signs on their way',
      'The rule: first write down your own sign, then look for the other one’s. Whoever sees no sign goes on stage. But every sign lies on a notepad first, until somebody brings it to the board.',
      sim(
        'notepads',
        {},
        'Get both on stage at once. Then empty the notepads first, and finish a safe night.',
        'crashes>=1 safe>=1',
      ),
    ),
    hands(
      'Please empty your notepad',
      'Here, our practice Python follows the rules of a laptop’s processor: everyone writes on a notepad first. `fence()` isn’t a part of Python. It stands for the command that empties the notepad.',
      threads(
        `def ivo():
    global ivo_on
    ivo_on = True
    pass                     # try fence()
    if not mara_on:
        print("Ivo goes on stage")

def mara():
    global mara_on
    mara_on = True
    pass                     # here, too: fence()
    if not ivo_on:
        print("Mara goes on stage")

together(ivo, mara)`,
        'Put a `fence()` between writing and looking, in both functions.',
        'pass                     # try fence() ~> fence()\npass                     # here, too: fence() ~> fence()',
        '/^(?![^]*on stage · )Every order/',
        '@orders\n@quiet\n@pads\n@good no output\n' + together + 'ivo_on = False\nmara_on = False\n',
      ),
      'Try it with only one of the two fences. It still goes wrong, only less often. Both have to show their sign before they look.',
    ),
  ],
  1848: [
    hands(
      'Four lines, two drawers',
      'Mara writes four things into two drawers, and changing drawers takes time. In which order? Mara couldn’t care less. But Ivo is standing next to it and starts as soon as `ready` is there.',
      sim(
        'reorder',
        {},
        'Get by with *2* trips, and let Ivo never miss anything.',
        'trips<=2 missing=0 atomic=1',
      ),
    ),
    hands(
      'Ready, but for what?',
      'This time, our practice Python plays a phone: what Mara writes may arrive in any order. So “ready” can be there before the letter. An `Event` is made for others to wait for, and it keeps the order.',
      threads(
        `letter = ""
ready = False

def mara():
    global letter, ready
    letter = "The king is ill"
    ready = True             # try finished.set()

def ivo():
    if ready:                # try finished.is_set()
        print("Ivo reads:", letter or "nothing")

together(mara, ivo)`,
        'Use the event `finished` instead of `ready`, in both places.',
        'ready = True             # try finished.set() ~> finished.set()\nif ready:                # try finished.is_set() ~> if finished.is_set():',
        '/^(?![^]*nothing)Every order/',
        '@orders\n@quiet\n@pads loose\n@good no output\n@good Ivo reads: The king is ill\n' +
          together +
          'finished = threading.Event()\n',
      ),
      'Some orders print nothing at all, and that’s fine: Ivo came too early. What’s gone is the case in which Ivo starts and the letter is empty.',
    ),
  ],
  1849: [
    hands(
      'How do you say “ready”?',
      'Mara writes a letter and a price, and then says “ready”. Ivo waits for “ready” and reads both. What can Ivo see? Choose how the two of them do it, and on which computer.',
      sim(
        'happens',
        {},
        'Make it safe on a *phone*, for a cost of *2* at most.',
        'bad=0 phone=1 cost<=2',
      ),
    ),
    hands(
      'Five seconds are surely enough',
      'Ivo waits five seconds before reading the letter. That’s plenty, and it works in every test. But below the output, there’s somebody who checks whether anything puts the two in order.',
      threads(
        `letter = ""

def mara():
    global letter
    letter = "The king is ill"
    post.put("ready")

def ivo():
    nap(5)                   # try post.get()
    print("Ivo reads:", letter)

together(mara, ivo)`,
        'Don’t wait for a time, wait for the message: `post.get()`.',
        'nap(5)                   # try post.get() ~> post.get()',
        '/^(?![^]*Data race)[^]*Ivo reads: The king is ill/',
        '@races\nimport queue\n' + together + 'nap = time.sleep\npost = queue.Queue()\n',
      ),
      'A nap isn’t a promise. Waiting for a message, a lock or the end of a thread is one, and these are the only things that such a checker accepts.',
    ),
  ],
  1850: [
    hands(
      'Look, then only if it’s still true',
      'Everyone adds one guest to the number on the wall. First they look, then they say: “If it still says 3, make it 4.” That second step is a single move, and it can fail.',
      sim(
        'casloop',
        {},
        'With *5* people, get there with *10* tries for nothing. Then once with none at all.',
        'people=5 worst>=10 best=0',
      ),
    ),
    hands(
      'If at first you don’t succeed',
      '`wall.swap_if(seen, seen + 1)` only writes if the wall still says what you’ve seen. Then it says `True`, else `False`. At the moment, everybody tries once and goes home, whether it worked or not.',
      threads(
        `def count_guest():
    done = False
    if not done:             # try: while not done:
        seen = wall.read()
        done = wall.swap_if(seen, seen + 1)

together(count_guest, count_guest, count_guest)
print("Guests:", wall.read())`,
        'Let everyone try until it works: `while` instead of `if`.',
        'if not done:             # try: while not done: ~> while not done:',
        '/^Guests: 3: ([\\d,]+) of \\1$/',
        `@orders
@quiet
@good Guests: 3
@whole Wall
${together}
class Wall:
    def __init__(self):
        self.value = 0

    def read(self):
        return self.value

    def swap_if(self, old, new):
        if self.value != old:
            return False
        self.value = new
        return True

wall = Wall()
`,
      ),
      'No lock, and no guest gets lost. It works for more than counting: for any change that you can calculate first and then swap in with one move.',
    ),
  ],
  1851: [
    hands(
      'Take the fox, please',
      'Three puppets hang on a hook, one below the other. Ivo looks which one is on top, and which one is next. Then Ivo takes it, if it’s still the same. What can Mara do in between?',
      sim(
        'aba',
        {},
        'Get a puppet that hangs there and is held at the same time. Then let Ivo notice it.',
        'broken=1 caught=1',
      ),
    ),
    hands(
      'A number on every label',
      'On the hook, there’s a label with the name of the top puppet. Mara takes two puppets and puts the first one back, and the label says the same as before. `change()` returns a new number every time.',
      threads(
        `def label(name):
    return name, 0           # try: name, change()

hook.top = label("Fox")

def ivo():
    seen = hook.read()
    below = under[seen[0]]
    if hook.swap_if(seen, label(below)):
        held.append(seen[0])

together(ivo, mara)
check()                      # counts the puppets`,
        'Write a new number on every label.',
        'return name, 0           # try: name, change() ~> return name, change()',
        '/^no output: ([\\d,]+) of \\1$/',
        `@orders
@quiet
@good no output
@whole Hook
${together}
changes = 0

def change():
    global changes
    changes += 1
    return changes

under = {"Fox": "King", "King": "Owl", "Owl": None}

class Hook:
    def __init__(self):
        self.top = None

    def read(self):
        return self.top

    def swap_if(self, old, new):
        if self.top != old:
            return False
        self.top = new
        return True

hook = Hook()
held = []

def take():
    while True:
        seen = hook.read()
        if hook.swap_if(seen, label(under[seen[0]])):
            held.append(seen[0])
            return seen[0]

def mara():
    first = take()
    take()
    held.remove(first)
    while True:
        seen = hook.read()
        under[first] = seen[0]
        if hook.swap_if(seen, label(first)):
            return

def check():
    pile = []
    name = hook.read()[0]
    while name and len(pile) < 5:
        pile.append(name)
        name = under[name]
    for name in ["Fox", "King", "Owl"]:
        times = pile.count(name) + held.count(name)
        if times != 1:
            print("The", name, "is there", times, "times")
`,
      ),
      'Look at the numbers: it only goes wrong in a few orders. That’s why this one often isn’t found until the program has been running for months.',
    ),
  ],
  1852: [
    hands(
      'Four counters in a row',
      'Four cores count guests as quickly as they can. Memory comes in blocks of 64 bytes, and only one core can write in a block at a time. Give everyone a note of their own, and move the notes apart.',
      sim(
        'closetogether',
        {},
        'Let all four count at full speed, with *256* bytes at most.',
        'own=1 pace>=100 bytes<=256',
      ),
    ),
    hands(
      'Which block is it in?',
      'In C, you can see exactly how things lie in memory. Each core has a note with a counter of 8 bytes, and the notes lie one after the other. The gap makes every note longer.',
      c(
        `struct note {
  long count;              // 8 bytes
  char gap[0];             // try 56
};
struct note notes[4];

int main() {
  int size = sizeof(struct note);
  for (int core = 0; core < 4; core++) {
    int block = core * size / 64;
    printf("Core %d writes in block %d\\n", core, block);
  }
  printf("Bytes in use: %d\\n", (int)sizeof(notes));
}`,
        'Put `56` empty bytes behind each counter.',
        'gap[0];             // try 56 ~> gap[56];',
        'Core 3 writes in block 3\nBytes in use: 256',
        '#include <stdio.h>',
      ),
      'It looks like waste: 224 empty bytes. But it means that nobody ever has to fetch a block from another core just to add one.',
    ),
  ],
  1853: [
    hands(
      'A test bench for two threads',
      'Ivo and Mara each have up to three lines. Below, you see every result that’s possible: in a textbook, on a laptop, and on a phone. Lay down your own lines, or begin with one of the three tests.',
      sim(
        'litmus',
        {},
        'Find something that only a phone shows. Then make it impossible with fences.',
        'cured=1',
      ),
    ),
    hands(
      'The polite lock, on a real computer',
      'You know this one from unit 2: “I’d like to go, but after you.” It’s been proven right. The proof assumes that a sign is there as soon as it’s written, though. Here it runs with notepads.',
      threads(
        `def ivo():
    global ivo_wants, turn
    ivo_wants = True
    turn = "Mara"            # after you!
    pass                     # try fence()
    while mara_wants and turn == "Mara":
        pass                 # wait for Mara
    stage.enter("Ivo")
    stage.leave("Ivo")
    ivo_wants = False

together(ivo, mara)          # Mara does the same, with a fence`,
        'Let Ivo empty the notepad before looking.',
        'pass                     # try fence() ~> fence()',
        '/^(?![^]*Crash)Orders without end/',
        `@orders
@quiet
@pads
@good no output
@whole Stage
${together}
ivo_wants = False
mara_wants = False
turn = "Ivo"

class Stage:
    def __init__(self):
        self.on = []

    def enter(self, who):
        self.on.append(who)
        if len(self.on) > 1:
            print("Crash!")

    def leave(self, who):
        self.on.remove(who)

stage = Stage()

def mara():
    global mara_wants, turn
    mara_wants = True
    turn = "Ivo"
    fence()
    while ivo_wants and turn == "Ivo":
        pass
    stage.enter("Mara")
    stage.leave("Mara")
    mara_wants = False
`,
      ),
      '“Orders without end” only means that somebody can look at the sign as often as they like. What counts is the list below: is there still a crash in it?',
    ),
  ],
} as Record<number, [Page, Page]>
