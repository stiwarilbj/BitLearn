import { hands, sim, type Page } from '../../read/model.ts'
import { threads } from '../../run/model.ts'
import { together } from '../made.ts'

const minutes = `
nap = time.sleep
begin = time.perf_counter()

def minutes():
    return round(time.perf_counter() - begin)
`
const post = 'import queue\n' + together

export default {
  1840: [
    hands(
      'Three hand-overs, no lock',
      'A puppet’s head goes from hand to hand. At each step, you decide: do both use the same one, does it change its owner, or does the other one get a copy?',
      sim('passiton', {}, 'Avoid every mistake with at most *1* copy.', 'bad=0 copies<=1'),
    ),
    hands(
      'Whose bag is this?',
      'Mara packs a bag, hands it to Ivo and packs for the next scene. But `clear()` empties the very same bag that Ivo has just received. A list in Python isn’t copied when you hand it over.',
      threads(
        `def mara():
    bag = ["sword", "crown"]
    post.put(bag)            # hand it over
    bag.clear()              # try a new bag: bag = []
    bag.append("fish")

def ivo():
    bag = post.get()
    print("Ivo finds", " and ".join(bag) or "nothing")

together(mara, ivo)`,
        'Let Mara take a new bag: `bag = []` instead of `bag.clear()`.',
        'bag.clear()              # try a new bag: bag = [] ~> bag = []',
        '/^Ivo finds sword and crown: ([\\d,]+) of \\1$/',
        '@orders\n@quiet\n@good Ivo finds sword and crown\n' + post + 'post = queue.Queue()\n',
      ),
      'The rule is: whatever you’ve handed over isn’t yours anymore. Python trusts you with that. Some languages, like Rust, check it before the program even starts.',
    ),
  ],
  1841: [
    hands(
      'Letters on a shelf',
      'Mara writes letters, Ivo reads them. With a shelf in between, Mara can go on right away. But what does Mara really know at that moment? Let the shelf fall over and find out.',
      sim(
        'handover',
        {},
        'Lose at least *2* letters that Mara takes for delivered. Then pass on *2* without a shelf.',
        'lost>=2 size=0 got>=2',
      ),
    ),
    hands(
      'Put down, or taken care of?',
      '`put` only says that the sword lies on the shelf. `shelf.join()` waits until somebody has said `task_done()` for everything on it. Here are all possible orders.',
      threads(
        `shelf = queue.Queue()

def mara():
    shelf.put("sword")
    pass                     # try shelf.join()
    print("Mara goes home")

def ivo():
    thing = shelf.get()
    print("Ivo has the", thing)
    shelf.task_done()        # taken care of

together(mara, ivo)`,
        'Let Mara wait until it’s taken care of: `shelf.join()`.',
        'pass                     # try shelf.join() ~> shelf.join()',
        '/^Ivo has the sword · Mara goes home: ([\\d,]+) of \\1$/',
        '@orders\n@quiet\n@good Ivo has the sword\\nMara goes home\n' + post,
      ),
      'You always have to ask what a “done” means. Written down? Sent? Arrived? Or really finished? Those are four different moments.',
    ),
  ],
  1842: [
    hands(
      'Two doors and a closing bell',
      'Letters come to the front door all the time, and to the back door now and then. Every bar is one letter that Ivo opens. How should Ivo wait for both of them?',
      sim(
        'firstcome',
        {},
        'With *10* letters or more in front, let nobody at the back wait over *3* minutes. And let Ivo go home.',
        'rate>=10 worst<=3 home=1',
      ),
    ),
    hands(
      'The pizza is getting cold',
      'The flowers come to the front door after nine minutes, and the pizza comes to the back door after one. Ivo waits at the front door first. That’s how it’s written in the code.',
      threads(
        `front = queue.Queue()
back = queue.Queue()         # try: back = front

def visitor(door, after, thing):
    nap(after)
    door.put(f"{thing} (here since {after})")

def ivo():
    print("Ivo gets", front.get(), "in minute", minutes())
    print("Ivo gets", back.get(), "in minute", minutes())

everyone(visitor, (front, 9, "flowers"), (back, 1, "pizza"))
ivo()`,
        'Lead both doors to one queue: `back = front`.',
        'back = queue.Queue()         # try: back = front ~> back = front',
        'Ivo gets pizza (here since 1) in minute 1',
        `import queue
import threading
import time

def everyone(job, *lists):
    for args in lists:
        threading.Thread(target=job, args=args).start()
` + minutes,
      ),
      'One queue for several senders is the simplest way to wait for whoever comes first. In Go, there’s a word for it: `select`.',
    ),
  ],
  1843: [
    hands(
      'Four rooms, four mailboxes',
      'Ivo, Mara, Pim and their group each have a room of their own. Whoever has letters can open one at a time. Tap a room, or let everyone open one at once.',
      sim(
        'mailboxes',
        {},
        'Let Pim fall over on a broken letter. Read *4* letters or more, and empty every mailbox.',
        'fell>=1 read>=4 left=0',
      ),
    ),
    hands(
      'One mailbox, one owner',
      'Three people want the last two seats. They all write to the same mailbox. But two clerks take letters out of it, and both use the same `seats`.',
      threads(
        `clerks = 2                   # try 1
seats = 2

def clerk():
    global seats
    while wish := inbox.get():
        if seats > 0:
            seats -= 1
            print(wish, "gets a seat")

for wish in ["Ada", "Ben", "Cem"]:
    inbox.put(wish)
open_office(clerks)
print("Seats left:", seats)`,
        'Leave the seats to `1` clerk.',
        'clerks = 2                   # try 1 ~> clerks = 1',
        '/^Every order: 1\\nAda gets a seat · Ben gets a seat · Seats left: 0: 1 of 1$/',
        `@orders
@quiet
@good Ada gets a seat\\nBen gets a seat\\nSeats left: 0
@switches 2
import queue
import threading
inbox = queue.Queue()

def open_office(clerks):
    for _ in range(clerks):
        inbox.put(None)
    crew = [threading.Thread(target=clerk, name="Clerk " + str(n + 1)) for n in range(clerks)]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'With one clerk, there’s exactly one order left, although three people write whenever they like. The seats need no lock, because nobody else can touch them.',
    ),
  ],
  1844: [
    hands(
      'One puppet every two minutes',
      'Eight puppets go through three stations. Every row is a puppet, and dashed means that it’s lying there, waiting for the next station. Put people where they’re needed.',
      sim('assembly', {}, 'Finish a puppet every *2* minutes with *6* people.', 'pace<=2 people<=6'),
    ),
    hands(
      'Who’s holding up the line?',
      'Three stations with a queue between each of them. Carving takes two minutes, painting four, and dressing two. Six puppets go through, one after another.',
      threads(
        `painters = 1                      # try 2

def station(minutes_each, inbox, outbox):
    while True:
        puppet = inbox.get()
        nap(minutes_each)
        outbox.put(puppet)

staff(1, station, 2, wood, carved)
staff(painters, station, 4, carved, painted)
staff(1, station, 2, painted, dressed)

for puppet in range(6):
    wood.put(puppet)
for puppet in range(6):
    dressed.get()
print("Six puppets after", minutes(), "minutes")`,
        'Hire a second painter.',
        'painters = 1                      # try 2 ~> painters = 2',
        'Six puppets after 18 minutes',
        `import queue
import threading
import time
wood, carved, painted, dressed = [queue.Queue() for _ in range(4)]

def staff(people, job, *args):
    for _ in range(people):
        threading.Thread(target=job, args=args, daemon=True).start()
` + minutes,
      ),
      'Now try a third painter, or a fourth. It doesn’t get any better, because now carving and dressing set the pace.',
    ),
  ],
  1845: [
    hands(
      'Eight seats, many versions',
      'The seating plan is a small tree with the seats at the bottom. Somebody has just taken a photo of version 1 and is still reading it. Tap a seat to change it, in three different ways.',
      sim(
        'snapshots',
        {},
        'Change *3* seats with at most *12* new pieces, while the old photo stays the same.',
        'versions>=4 made<=12 torn=0',
      ),
    ),
    hands(
      'A cast that never existed',
      'Bo changes the cast from Ivo and Mara to Ada and Ben. Meanwhile, Pim writes it on a poster, name by name. Some posters show two people who were never on stage together.',
      threads(
        `cast = ["Ivo", "Mara"]

def pim():
    poster = []
    for name in cast:
        poster.append(name)
    print("Poster:", *poster)

def bo():
    global cast
    cast[0] = "Ada"          # try one new list instead:
    cast[1] = "Ben"          # cast = ["Ada", "Ben"]

together(pim, bo)`,
        'Replace both lines in `bo` with one: `cast = ["Ada", "Ben"]`.',
        'cast[0] = "Ada"          # try one new list instead:\\n    cast[1] = "Ben"          # cast = ["Ada", "Ben"] ~> cast = ["Ada", "Ben"]',
        '/^(?![^]*Ada Mara)(?![^]*Ivo Ben)Every order/',
        '@orders\n@quiet\n@good Poster: Ivo Mara\n@good Poster: Ada Ben\n' + together,
      ),
      'The poster may be old, but it’s never mixed up. Pim started with one list and stays with it, even if there’s a new one by now.',
    ),
  ],
  1846: [
    hands(
      'Design the ticket office',
      'There’s only one seating plan, and only one person may touch it. Everybody else writes letters. What has to be in the letter, and who should wait for the money?',
      sim(
        'ticketoffice',
        {},
        'Make no mistakes, answer within *2* seconds, and be sold out after *15* minutes.',
        'twice=0 lost=0 worst<=2 time<=15',
      ),
    ),
    hands(
      'Where should the answer go?',
      'Two windows send their wishes to the one who has the plan. At the moment, both listen to the same queue for the answer. Look at what comes out in some of the orders.',
      threads(
        `def window(name):
    mine = answers           # try: mine = queue.Queue()
    slot.put((name, mine))   # the wish and where to answer
    who, seat = mine.get()
    if who != name:
        print(name, "got the answer for", who)

def plan_owner():
    for seat in range(1, 3):
        who, answer_to = slot.get()
        answer_to.put((who, seat))

together(ivo, mara, plan_owner)`,
        'Give each window its own queue for answers.',
        'mine = answers           # try: mine = queue.Queue() ~> mine = queue.Queue()',
        '/^no output: ([\\d,]+) of \\1$/',
        `@orders
@quiet
@good no output
${post}
slot = queue.Queue()
answers = queue.Queue()

def ivo():
    window("Ivo")

def mara():
    window("Mara")
`,
      ),
      'It’s the same as with a real letter: put your own address on it. With one more number for the wish, it even survives a lost answer.',
    ),
  ],
} as Record<number, [Page, Page]>
