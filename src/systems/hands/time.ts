import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  97: [
    hands(
      'The line that can’t be right',
      'Two machines write to one log, each with its own clock. A reply can’t come before its request, so the program can tell when a clock is off.',
      python(
        `clock_error_b = -5  # seconds, try 0

log = [("A sends the request", 10),
       ("B receives it", 11 + clock_error_b),
       ("B sends the reply", 13 + clock_error_b),
       ("A receives it", 14)]
for event, time in log:
    print(time, event)

# Each event must come after the one that caused it.
times = [time for event, time in log]
fine = times == sorted(times)
print("the order makes sense" if fine else "one of the clocks is lying")`,
        'Set B’s clock right: set `clock_error_b` to `0`.',
        'clock_error_b = -5 ~> clock_error_b = 0',
        'the order makes sense',
      ),
    ),
    hands(
      'Correct a clock',
      'Two clocks are read at the same instant, and they disagree. Add something to B until both show the same time.',
      lab('Find the correction that lines up both clocks.'),
    ),
  ],
  98: [
    hands(
      'Order without a clock',
      'Each event names what caused it. From that alone, the program can put them in an order that makes sense, with no clock involved.',
      python(
        `# event: what caused it
cause = {"laugh": "comment", "comment": "photo", "photo": None}

order = []
while len(order) < len(cause):
    for event, before in cause.items():
        # An event is ready once its cause has happened.
        if event not in order and (before is None or before in order):
            order.append(event)
            break

print(*order)`,
        'The laugh now answers the photo directly: change `"laugh": "comment"` to `"laugh": "photo"`.',
        '"laugh": "comment" ~> "laugh": "photo"',
        'photo laugh comment',
      ),
    ),
    hands(
      'Test every possible order',
      `Four events have 24 possible orders. How many of them respect cause and effect? Let the program try all of them.

More dependencies leave fewer orders. With none at all, anything goes.`,
      python(
        `rules = [("request sent", "request seen"),
         ("request seen", "reply sent"),
         ("reply sent", "reply seen")]
events = ["request sent", "request seen", "reply sent", "reply seen"]

def orders(done, left):
    if not left:
        # Keep this order if every cause comes first.
        ok = all(done.index(a) < done.index(b) for a, b in rules)
        return [done] if ok else []
    return [o for e in left
            for o in orders(done + [e], [x for x in left if x != e])]

print("possible orders:", len(orders([], events)))`,
        'Drop the last rule: remove `("reply sent", "reply seen")`.',
        '("request seen", "reply sent"),\\n         ("reply sent", "reply seen")] ~> ("request seen", "reply sent")]',
        'possible orders: 4',
      ),
    ),
  ],
  99: [
    hands(
      'Is there a path?',
      'Follow the messages from one event to another. If there’s a path in either direction, one could have influenced the other. If not, they’re independent.',
      python(
        `arrows = [("a1", "a2"), ("b1", "b2")]  # add ("a2", "b1")

def path(start, goal):
    return any(a == start and (b == goal or path(b, goal))
               for a, b in arrows)

for x, y in [("a1", "a2"), ("a1", "b2"), ("a2", "b2")]:
    if path(x, y):
        print(x, "and", y + ":", x, "comes first")
    else:
        # No path at all: neither knows about the other.
        print(x, "and", y + ": independent")`,
        'Add a message: put `("a2", "b1")` into the list of arrows.',
        '("b1", "b2")] ~> ("b1", "b2"), ("a2", "b1")]',
        'a1 and b2: a1 comes first',
      ),
    ),
    hands(
      'One event floats freely',
      'A has to come before C. B has nothing to do with either. So B may appear anywhere, and all of those histories are fine.',
      js(
        `const rules = [['A', 'C']] // add ['A', 'B']
const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']

let legal = 0
for (const order of orders) {
  // Every rule says who has to come first.
  const ok = rules.every(([x, y]) => order.indexOf(x) < order.indexOf(y))
  console.log(order, ok ? 'fine' : 'breaks a rule')
  if (ok) legal++
}
console.log('legal:', legal)`,
        "Tie B down: add the rule `['A', 'B']`.",
        "[['A', 'C']] ~> [['A', 'C'], ['A', 'B']]",
        'legal: 2',
      ),
    ),
  ],
  100: [
    hands(
      'Jump ahead when you have to',
      'Three servers count their events, each for itself. B is the busiest one. When it writes to the others, an effect suddenly gets a lower number than its cause.',
      cluster(
        `jump = False                         # try True

class Server(Node):
    def start(self):
        self.count = 0

    def work(self):
        self.count += 1

    def write_to(self, friend):
        self.count += 1
        self.send(friend, "letter", self.count)

    def on_letter(self, sender, stamp):
        if jump:                         # the whole trick
            self.count = max(self.count, stamp)
        self.count += 1
        fits = self.count > stamp
        print(f"sent as {stamp}, received as {self.count}",
              "" if fits else "<- wrong way around")
        wrong.append(not fits)`,
        'Let them jump to the larger number first. Set `jump` to `True`.',
        'jump = False                         # try True ~> jump = True',
        '/^every effect has the higher number$/',
        `wrong = []
def scene():
    wrong.clear()
    machines(Server, "A B C")
    delay(30)
    for t in (10, 20, 30, 40):
        at(t, "B", "work")
    at(60, "B", "write_to", "A")
    at(120, "A", "write_to", "C")
    at(170, "C", "write_to", "B")
    watch("count")
    stop(230)
def end():
    n = sum(wrong)
    return f"{n} letters are the wrong way around" if n else "every effect has the higher number"`,
      ),
      'One line, and the numbers follow the arrows in the picture. No clock was needed for it.',
    ),
    hands(
      'The next send',
      'This time the machine is already ahead of the message. Work out what stamp its own next message gets.',
      lab('Set the stamp for the message that goes out.'),
    ),
  ],
  101: [
    hands(
      'What two numbers can’t tell you',
      `Two events carry the stamps 3 and 7. Here are two different histories that produce exactly these numbers.

A smaller stamp never came later in cause. That’s all you may conclude from two numbers.`,
      python(
        `history = "a message"  # try "strangers"

if history == "a message":
    x = 3
    y = max(6, x) + 1  # y received a message sent after x
    link = "x influenced y"
else:
    x = 3
    y = 7  # another machine that was simply busier
    link = "no connection"

print("stamps:", x, "and", y)
print("the truth:", link)`,
        'Look at the other history: set `history` to `"strangers"`.',
        'history = "a message" ~> history = "strangers"',
        'no connection',
      ),
    ),
    hands(
      'Same number, different machines',
      'Two machines each count to 5 without ever talking. The stamps are equal, so you know one thing for sure: neither caused the other.',
      python(
        `message_after = None  # A sends to B after this many events, try 3

a = b = 0
for step in range(1, 6):
    a += 1
    b += 1
    if step == message_after:
        a += 1  # sending is an event, too
        b = max(b, a) + 1

print("A:", a, " B:", b)
print("equal, so independent" if a == b else "A may have influenced B")`,
        'Let them talk: set `message_after` to `3`.',
        'message_after = None ~> message_after = 3',
        'B: 7',
      ),
    ),
  ],
  102: [
    hands(
      'Merge two lists of counters',
      'B knows three events of A. Now a message brings newer numbers. B takes the larger value in every place, then counts its own step.',
      python(
        `b_knows = [3, 2]  # [events of A, events of B]
message = [5, 1]  # try 5, 4

# Place by place, keep the larger number.
merged = [max(mine, theirs) for mine, theirs in zip(b_knows, message)]
print("merged: ", merged)

merged[1] += 1  # receiving is an event of B
print("B after:", merged)`,
        'The message knows more about B, too: use `[5, 4]`.',
        'message = [5, 1] ~> message = [5, 4]',
        'B after: [5, 5]',
      ),
    ),
    hands(
      'Follow B step by step',
      'B starts at [1, 2], receives a message, and replies. Each step has its own rule, and the program prints the clock after every one.',
      js(
        `let clock = [1, 2] // [A, B]
const message = [4, 1]
const replies = 1 // try 3
console.log('start      ', clock)

clock = clock.map((n, i) => Math.max(n, message[i]))
clock[1]++ // the receive itself
console.log('after merge', clock)

for (let r = 0; r < replies; r++) {
  clock[1]++ // every send counts
  console.log('sends reply', clock)
}`,
        'Add another reply: change `replies` to `3`.',
        'const replies = 1 ~> const replies = 3',
        '[ 4, 6 ]',
      ),
    ),
  ],
  103: [
    hands(
      'Make two versions collide',
      'One version came first if all of its counters are smaller or equal. If each side is ahead somewhere, nobody came first, and the two people wrote without knowing about each other.',
      python(
        `ann = {"Ann": 2, "Bo": 1}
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
    ),
    hands(
      'Compare many clocks at once',
      'A snapshot comes after yours only if it’s at least as far in every place. One smaller number is enough to break that.',
      python(
        `mine = [2, 3]  # try 1, 1

def compare(other):
    if other == mine:
        return "is the same"
    if all(o >= m for o, m in zip(other, mine)):
        return "is newer"
    if all(o <= m for o, m in zip(other, mine)):
        return "is older"
    return "is in conflict"  # ahead in one place, behind in another

for other in ([3, 3], [3, 1], [1, 9], [2, 4], [1, 1]):
    print(other, compare(other))`,
        'Compare with an older one: set `mine` to `[1, 1]`.',
        'mine = [2, 3] ~> mine = [1, 1]',
        '[3, 1] is newer',
      ),
    ),
  ],
  104: [
    hands(
      'Which pair may swap?',
      'Post, reply and like. The reply and the like both need the post, but not each other. The program swaps neighbors and checks what breaks.',
      python(
        `needs = {"post": [], "reply": ["post"], "like": ["post"]}
feed = ["post", "reply", "like"]

def fine(order):
    return all(order.index(n) < order.index(e)
               for e in order for n in needs[e])

for i in range(2):
    swapped = list(feed)
    swapped[i], swapped[i + 1] = swapped[i + 1], swapped[i]
    # A swap is fine if every cause still comes first.
    result = "fine" if fine(swapped) else "breaks the story"
    print("swap", feed[i], "and", feed[i + 1] + ":", result)`,
        'Let the like depend on the reply: change `"like": ["post"]` to `"like": ["reply"]`.',
        '"like": ["post"] ~> "like": ["reply"]',
        'swap reply and like: breaks',
      ),
    ),
    hands(
      'Hold it back until it makes sense',
      'A phone receives messages in a messy order. It keeps a message in a waiting room until everything it depends on is on the screen.',
      python(
        `needs = {"post": [], "reply": ["post"], "like": ["post"],
         "share": ["reply", "like"]}
arrivals = ["share", "reply", "like", "post"]  # change the order

screen, waiting = [], []
for message in arrivals:
    waiting.append(message)
    print("got", message)
    for m in waiting * 3:  # show everything that's ready now
        if m not in screen and all(n in screen for n in needs[m]):
            screen.append(m)

print("screen:", *screen)`,
        'Let them arrive in another order: `["like", "share", "post", "reply"]`.',
        '["share", "reply", "like", "post"] ~> ["like", "share", "post", "reply"]',
        'screen: post like reply share',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
