import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shapes } from '../../run/model.ts'

// A piece of a chain, and a few helpers, so that the programs on the page stay short
const piece = `class Thing:
    def __init__(self, name, next=None):
        self.name, self.next = name, next
def make(names):
    first = None
    for name in reversed(names.split()):
        first = Thing(name, first)
    return first
def names(first):
    out = []
    while first is not None and len(out) < 20:
        if first.name != "hook":
            out.append(str(first.name))
        first = first.next
    return " ".join(out)`

export default {
  2877: [
    hands(
      'Tie your first chain',
      'Each thing knows its name and the next one. The ring isn’t tied to anything yet, so the search runs past the end.',
      shapes(
        `class Thing:
    def __init__(self, name, next=None):
        self.name, self.next = name, next

glove = Thing("glove")
key = Thing("key", glove)
hat = Thing("hat", key)            # the first one
ring = Thing("ring")
# change this line: glove.next = ring

def find(first, wanted):
    steps, here = 0, first
    while here is not None:
        show(first, here=here)
        if here.name == wanted:
            return steps
        here, steps = here.next, steps + 1
    return "never"

print("steps to the ring:", find(hat, "ring"))`,
        'Tie the ring to the end of the chain.',
        '# change this line: glove.next = ring ~> glove.next = ring',
        'steps to the ring: 3',
      ),
      'The ring was there the whole time. But as long as nobody points at it, it doesn’t exist for the others.',
    ),
    hands(
      'Ask once, not a thousand times',
      'In JavaScript, a chain is made of plain objects. This program adds up 1,000 numbers by asking for place 0, then place 1, then place 2. Each time, it starts at the front.',
      js(
        `let first = null
for (let n = 999; n >= 0; n--) first = { number: n, next: first }
let steps = 0

function place(n) {
  let here = first
  for (let i = 0; i < n; i++) { here = here.next; steps++ }
  return here.number
}
function askEach() {
  let sum = 0
  for (let n = 0; n < 1000; n++) sum += place(n)
  return sum
}
function walkOnce() {
  let sum = 0
  for (let here = first; here; here = here.next, steps++) sum += here.number
  return sum
}
console.log('sum:', askEach())          // try walkOnce()
console.log('steps:', steps)`,
        'Walk along the chain once. Use `walkOnce()`.',
        'askEach())          // try walkOnce() ~> walkOnce())',
        'steps: 1000',
      ),
      'The same sum with 1,000 steps in place of 499,500. A loop that says `list.get(i)` can hide this in any language.',
    ),
  ],
  2878: [
    hands(
      'Tie the knots yourself',
      'The green thing wants to go in behind the yellow one. Two knots are needed. Try both orders.',
      sim(
        'dsKnots',
        {},
        'Put *three* new things into the chain without losing anything.',
        'length>=6 lost<=0',
      ),
      'The new one holds on first. Then the old one may let go.',
    ),
    hands(
      'Two lines in the wrong order',
      'This function ties the same two knots, but in the wrong order. Look at the picture after the first call.',
      shapes(
        `first = make("hat key glove phone")

def put_behind(before, new):
    before.next = new
    new.next = before.next         # change: this line first
    show(first, new=new)

show(first)
put_behind(first, Thing("ring"))
put_behind(first, Thing("lamp"))
print("the chain:", names(first))`,
        'Swap the two lines, so that the new one holds on to the rest first.',
        'before.next = new\\n    new.next = before.next         # change: this line first ~> new.next = before.next\\n    before.next = new',
        'the chain: hat lamp ring key glove phone',
        piece,
      ),
      'With the wrong order, the ring pointed at itself, and everything behind it was gone. One swapped line, no error message.',
    ),
  ],
  2879: [
    hands(
      'Remove all the hats',
      'The function stands on a piece and looks at the next one. So it never looks at the very first piece, and that one is a hat.',
      shapes(
        `chain = make("hat key hat glove hat")

def remove(start, name):
    here = start
    while here.next is not None:
        show(start, here=here)
        if here.next.name == name:
            here.next = here.next.next      # one knot
        else:
            here = here.next

start = chain                 # try Thing("hook", chain)
remove(start, "hat")
show(start)
print("left over:", names(start))`,
        'Put a hook in front of the chain.',
        'start = chain                 # try Thing("hook", chain) ~> start = Thing("hook", chain)',
        '/^left over: key glove$/',
        piece,
      ),
      'The function is still the same, word for word. The hook made the first piece as ordinary as all the others.',
    ),
    hands(
      'Two sorted chains become one',
      'The finger `last` is always on the end of the new chain. At the beginning, that’s the hook. What happens when one of the chains is used up?',
      shapes(
        `mondays, tuesdays = make("3 12 20"), make("8 17 25 31")

def merge(a, b):
    hook = last = Thing("hook")
    while a and b:
        if int(a.name) <= int(b.name):
            last.next, a = a, a.next
        else:
            last.next, b = b, b.next
        last = last.next
        show(hook, last=last)
    last.next = None                # try: a or b
    return hook.next

merged = merge(mondays, tuesdays)
show(merged)
print("merged:", names(merged))`,
        'Tie on whatever is left over: `a or b`.',
        'last.next = None                # try: a or b ~> last.next = a or b',
        'merged: 3 8 12 17 20 25 31',
        piece,
      ),
      'A single knot, and the whole rest is attached, however long it is. On a shelf, you’d have to copy it.',
    ),
  ],
  2880: [
    hands(
      'Leave without asking',
      'Tap a thing to take it out. Its neighbor in front has to be told. Watch how long it takes to find that neighbor.',
      sim(
        'dsBoth',
        {},
        'Take out *three* things without a single step of searching. The umbrella *stays at the front*.',
        'out>=3 walk<=0 first>=1',
      ),
      'Twice the string and a few more knots, and the long walks are gone.',
    ),
    hands(
      'The way back leads nowhere',
      'The key has been taken out. Forward, all is well. Now walk back from the end.',
      shapes(
        `hat, key, glove, phone = [Thing(n) for n in "hat key glove phone".split()]
for left, right in [(hat, key), (key, glove), (glove, phone)]:
    left.next, right.prev = right, left

def take_out(thing):
    thing.prev.next = thing.next
    # change: thing.next.prev = thing.prev

def walk(here, way):
    out = []
    while here is not None:
        out.append(here.name)
        here = getattr(here, way)
    return " ".join(out)

show(hat)
take_out(key)
show(hat)
print("forward:", walk(hat, "next"))
print("back:   ", walk(phone, "prev"))`,
        'The glove still points back at the key. Tie the second knot.',
        '# change: thing.next.prev = thing.prev ~> thing.next.prev = thing.prev',
        '/back: +phone glove hat$/',
        piece.replace(
          'self.name, self.next = name, next',
          'self.name, self.next, self.prev = name, next, None',
        ),
      ),
      'Going back, the key was still there, like a ghost. Half-finished knots are the classic mistake with these lists.',
    ),
  ],
  2881: [
    hands(
      'Will they meet?',
      'The green walker takes one step at a time, the red one takes two. Change the path, and let them walk.',
      sim(
        'dsRing',
        {},
        'Build a path on which they meet only after *at least 9 steps*.',
        'met>=1 steps>=9',
      ),
      'They always meet on the first multiple of the ring’s length that gets the slow one into the ring. So a longer ring takes longer, but never forever.',
    ),
    hands(
      'Two walkers, two variables',
      'This function should say whether a chain runs in a circle. So far, both walk at the same speed.',
      shapes(
        `straight = make("a b c d e")
ring = make("a b c d e")
ring.next.next.next.next.next = ring.next     # e points at b

def goes_round(first):
    slow = fast = first
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next               # try fast.next.next
        show(first, slow=slow, fast=fast)
        if slow is fast:
            return True
    return False

print("straight:", goes_round(straight))
print("ring:", goes_round(ring))`,
        'Let the second one take two steps at a time.',
        'fast = fast.next               # try fast.next.next ~> fast = fast.next.next',
        '/straight: False[^]*ring: True/',
        piece,
      ),
      'Side by side, they “meet” at once, and every path looks like a ring. Only the difference in speed makes the meeting mean something.',
    ),
  ],
  2882: [
    hands(
      'Three fingers',
      'The function turns each string around. But one finger goes the wrong way after the first step. Can you see where the chain breaks?',
      shapes(
        `first = make("hat key glove phone")

def turn_around(first):
    behind, here = None, first
    while here is not None:
        ahead = here.next            # hold on to the rest
        here.next = behind           # turn the string
        show(here, ahead=ahead)
        behind = here
        here = here.next             # try: here = ahead
    return behind

show(first)
first = turn_around(first)
show(first)
print("turned around:", names(first))`,
        'Go on with the piece that `ahead` is holding.',
        'here = here.next             # try: here = ahead ~> here = ahead',
        'turned around: phone glove key hat',
        piece,
      ),
      'After turning, `here.next` leads back, not on. Only `ahead` still knew where the rest was.',
    ),
    hands(
      'Turn only the first three',
      'The same three fingers, but they stop after a few pieces. The turned part isn’t tied to the rest yet.',
      shapes(
        `first = make("a b c d e f")

def turn_some(first, many):
    behind, here = None, first
    for _ in range(many):
        ahead = here.next
        here.next = behind
        behind, here = here, ahead
    # now 'first' is the last one of the turned part
    # change: first.next = here
    return behind

show(first)
first = turn_some(first, 3)
show(first)
print("now:", names(first))`,
        'Tie the old first one to the rest.',
        '# change: first.next = here ~> first.next = here',
        'now: c b a d e f',
        piece,
      ),
      'Three turned strings, one extra knot. With this function in a loop, you can turn a chain in groups of any size.',
    ),
  ],
  2883: [
    hands(
      'How many in one piece?',
      'Each line is one piece of the chain, and yellow is a trip to memory. Put more numbers into each piece, and watch all three figures.',
      sim(
        'dsPieces',
        {},
        'At most *12 bytes* per number, at most *20 ns* per look, and at most *4 moves* to put one in.',
        'bytes<=12 ns<=20 moves<=4',
      ),
      'Somewhere between 5 and 8, all three are happy. Real libraries use larger pieces, because reading happens more often than changing.',
    ),
    hands(
      'Where the pieces come from',
      'Each piece takes 24 bytes, and a trip brings 64. This program counts the trips for a walk through 1,000 pieces, first scattered, as in a program that’s been running for a while.',
      python(
        `from random import shuffle

def trips(addresses):
    last, count = None, 0
    for address in addresses:
        line = address // 64         # which portion is it in?
        if line != last:
            last, count = line, count + 1
    return count

shelf = [8 * n for n in range(1000)]
pieces = [24 * n for n in range(1000)]
shuffle(pieces)                      # change: take this line out

print("shelf:", trips(shelf), "trips")
print("chain:", trips(pieces), "trips")`,
        'Keep the pieces in order, as if you’d asked for all of them at once.',
        'shuffle(pieces)                      # change: take this line out ~> ',
        'chain: 375 trips',
      ),
      'A chain isn’t slow by nature. It’s slow when its pieces are scattered. That’s why people take them from one big shelf.',
    ),
  ],
  2884: [
    hands(
      'Free places hold hands',
      'Two plain shelves, and below them the chain they stand for. Tap a thing to take it out. Its place goes to the front of the free ones.',
      sim(
        'dsFree',
        {},
        'The next new thing should land in place *1*, and the one after that in place *4*.',
        'one=1 two=4',
      ),
      'The last place that was freed is used first. Chances are good that it’s still in the cache.',
    ),
    hands(
      'Give the place back',
      'This chain lives on two shelves with five places. A thing leaves, and three new ones arrive. But the place of the one that left is never used again.',
      shapes(
        `names, after = ["hat", "key", "glove", "", ""], [1, 2, -1, 4, -1]
free = [3]                            # the first free place

def take_behind(place):
    gone = after[place]
    after[place] = after[gone]
    names[gone] = ""
    # change: after[gone], free[0] = free[0], gone

def put_behind(place, name):
    new = free[0]
    if new == -1:
        return print("No room for the", name)
    free[0] = after[new]
    names[new] = name
    after[new], after[place] = after[place], new
    show(names, after=after)

take_behind(0)                        # the key leaves
for name in ["bag", "lamp", "book"]:
    put_behind(0, name)
print("empty places:", names.count(""))`,
        'Tie the free place to the other free ones.',
        '# change: after[gone], free[0] = free[0], gone ~> after[gone], free[0] = free[0], gone',
        'empty places: 0',
      ),
      'A place that nobody gives back is a memory leak, just a very small one. In a server that runs for a year, it isn’t small anymore.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
