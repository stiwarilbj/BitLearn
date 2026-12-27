import { hands, sim, type Page } from '../../read/model.ts'
import { python, threads } from '../../run/model.ts'
import { everyone, together } from '../made.ts'

export default {
  1819: [
    hands(
      'The map with a trap',
      'Every point on this map is a situation: how far Ivo is, and how far Mara is. In the red areas, both would hold the same thing, so nobody can go there.',
      sim(
        'doomed',
        {},
        'Get both of them stuck once. Then go back or start over, and find a way to the top right corner.',
        'stuck=1 made=1',
      ),
    ),
    hands(
      'Six orders, and some never end',
      'Two short functions and two locks. Each of them is perfectly fine on its own. The search below runs them in every possible order.',
      threads(
        `def ivo():
    with crown:
        with sword:
            print("Ivo plays")

def mara():
    with sword:       # change the order of these two
        with crown:
            print("Mara plays")

together(ivo, mara)`,
        'Let Mara take the `crown` first and then the `sword`, just like Ivo.',
        'with sword:       # change the order of these two\\n        with crown: ~> with crown:\\n        with sword:',
        'Ivo plays · Mara plays: 1 of 2',
        '@orders\n@quiet\n@good Ivo plays\\nMara plays\n@good Mara plays\\nIvo plays\nimport threading\ncrown = threading.Lock()\nsword = threading.Lock()\n' +
          together,
      ),
      'Notice what’s missing when it gets stuck: an error. The program doesn’t crash and doesn’t use any power. It just never says anything again.',
    ),
  ],
  1820: [
    hands(
      'Kick out a leg',
      'A deadlock is like a table with four legs. Every leg has to be there. Tap one to kick it out, and 1,000 evenings with random pauses are played again.',
      sim(
        'fourlegs',
        {},
        'Try all *4* legs, one at a time. Do any evenings still get stuck? What does each way cost?',
        'tried>=4 frozen=0',
      ),
    ),
    hands(
      'Don’t wait forever',
      'Ivo and Mara take their first thing at the same moment, and then want what the other one has. `acquire` can take a time limit: it gives up and says `False`.',
      threads(
        `def play(name, first, second, patience):
    first.acquire()
    nap(1)
    if second.acquire():   # try timeout=patience in here
        print(name, "plays")
        second.release()
    else:
        print(name, "gives up")
    first.release()

everyone(play, ("Ivo", crown, sword, 2), ("Mara", sword, crown, 4))`,
        'Write `second.acquire(timeout=patience)`, so that somebody gives up.',
        'second.acquire():   # try timeout=patience in here ~> second.acquire(timeout=patience):',
        'Mara plays',
        `import threading
import time
nap = time.sleep
crown = threading.Lock()
sword = threading.Lock()

def everyone(job, *lists):
    crew = [threading.Thread(target=job, args=args, name=args[0]) for args in lists]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'Ivo loses the evening, and Mara gets to play. What if both have the same patience? Try it: then it depends on luck, and often both give up.',
    ),
  ],
  1821: [
    hands(
      'Who takes what first?',
      'Four puppeteers need two things each. An arrow points from what somebody takes first to what they take next. Tap somebody to swap their order.',
      sim(
        'ordering',
        {},
        'Make sure that nothing can get stuck, and swap the order of only *one* person.',
        'swaps=1 stuck=0',
      ),
    ),
    hands(
      'Two transfers, crosswise',
      'Ada sends Ben 10 and Ben sends Ada 5, at the same moment. Each transfer locks both accounts, first the one that pays. That’s exactly the trouble.',
      threads(
        `money = {"ada": 50, "ben": 50}

def send(payer, payee, amount):
    first, second = payer, payee    # try sorted([payer, payee])
    with locks[first]:
        with locks[second]:
            money[payer] -= amount
            money[payee] += amount

everyone(send, ("ada", "ben", 10), ("ben", "ada", 5))
print(money)`,
        'Lock in alphabetical order, whoever pays: `sorted([payer, payee])`.',
        'payer, payee    # try sorted([payer, payee]) ~> sorted([payer, payee])',
        "/^\\{'ada': 45, 'ben': 55\\}: (\\d+) of \\1$/",
        `@orders
@quiet
@good {'ada': 45, 'ben': 55}
import threading
locks = {"ada": threading.Lock(), "ben": threading.Lock()}

def everyone(job, *lists):
    crew = [threading.Thread(target=job, args=args, name=args[0]) for args in lists]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'It doesn’t matter which order you choose. It only matters that everyone uses the same one, in every part of the program.',
    ),
  ],
  1822: [
    hands(
      'Find the circles',
      'Seven people wait, and nothing moves. The list says what everyone has and wants, and the arrows show who that means. Tap a line to send somebody home: their things are free again, but their work is lost.',
      sim(
        'waitgraph',
        {},
        'Free everyone, and lose no more than *14* minutes of work.',
        'circles=0 lost<=14',
      ),
    ),
    hands(
      'The smallest circle there is',
      'One person, one crown. `play` puts it on and calls `bow`, and `bow` wants the crown as well. Run it: how many people does a deadlock need?',
      threads(
        `crown = threading.Lock()    # try threading.RLock()

def bow():
    with crown:
        print("a deep bow")

def play():
    with crown:
        print("some speech")
        bow()

play()
print("applause")`,
        'Use an `RLock`. It remembers who has it, and lets that person in again.',
        'threading.Lock()    # try threading.RLock() ~> threading.RLock()',
        'applause',
        'import threading',
      ),
      'The R stands for “reentrant”. It’s handy, but it’s often a sign that a function doesn’t know anymore whether its caller has the lock. A clear rule is even better.',
    ),
  ],
  1823: [
    hands(
      'Two polite people in a corridor',
      'Ivo and Mara stand in front of each other. At every step, each of them steps aside or doesn’t, both at the same time. Let them meet, and then change how polite they are.',
      sim(
        'afteryou',
        {},
        'Get them past each other in *1.1* steps or fewer, on average.',
        'average<=1.1',
      ),
    ),
    hands(
      'The same nap',
      'Everyone takes one thing, sees that the other one is gone, puts it back, naps for a second and tries again. Nobody’s stuck. But look at the result.',
      threads(
        `def play(name, first, second):
    for tries in range(1, 31):
        with first:
            nap(1)
            if second.acquire(blocking=False):
                print(name, "plays after", tries, "tries")
                second.release()
                return
            nap(1)   # a deep sigh
        nap(1)       # try nap(random.randint(1, 9))
    print(name, "has had enough")

everyone(play, ("Ivo", crown, sword), ("Mara", sword, crown))`,
        'Give everyone a different nap: `nap(random.randint(1, 9))`.',
        'nap(1)       # try nap(random.randint(1, 9)) ~> nap(random.randint(1, 9))',
        'plays after',
        `import threading
import time
import random
nap = time.sleep
crown = threading.Lock()
sword = threading.Lock()

def everyone(job, *lists):
    crew = [threading.Thread(target=job, args=args, name=args[0]) for args in lists]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'Chance breaks the tie. Network cards, phones and web clients all do the same after a collision: wait for a random time, and longer after every failure.',
    ),
  ],
  1824: [
    hands(
      'The watchdog barks at 20',
      'Three jobs share one processor, and the more important one always goes first. The bus job and the weather job need the same list. If the bus isn’t done in time, the computer restarts.',
      sim(
        'boost',
        {},
        'Keep the computer running, although the radio talks for *25* ms or longer.',
        'boost=1 radio>=25 late=0',
      ),
    ),
    hands(
      'Will the plants ever get water?',
      'Every minute, the phone rings, and that’s always more important than watering the plants. The program picks the most important job, minute by minute.',
      python(
        `jobs = [("water the plants", 1, 0)]    # name, importance, since

def rank(job):
    name, importance, since = job
    return importance        # try + (minute - since)

for minute in range(8):
    jobs.append(("phone", 5, minute))
    job = max(jobs, key=rank)
    jobs.remove(job)
    print(minute, job[0])

print("Still waiting:", len(jobs))`,
        'Let a job become more important with every minute that it waits.',
        'return importance        # try + (minute - since) ~> return importance + (minute - since)',
        'water the plants',
      ),
      'That’s called aging. The job that nobody wants gets a little louder every minute, until it’s the loudest one in the room.',
    ),
  ],
  1825: [
    hands(
      'Soup for everyone',
      'Everybody needs both spoons next to them. Tap somebody to change which hand they start with, or change how many may sit down. Then 60 evenings are played.',
      sim(
        'fivespoons',
        {},
        'Make sure that no evening freezes, and that they eat at least *140* bowls together.',
        'frozen=0 soups>=140',
      ),
    ),
    hands(
      'Three spoons in every order',
      'The same table, but with three guests, so that the search can go through every order. Everyone takes the left spoon first.',
      threads(
        `def eat(seat):
    left = seat
    right = (seat + 1) % 3
    first, second = left, right     # try sorted([left, right])
    with spoons[first]:
        with spoons[second]:
            bowls[seat] += 1

everyone(eat, 0, 1, 2)
print("Bowls:", bowls)`,
        'Number the spoons, and always take the smaller number first.',
        'left, right     # try sorted([left, right]) ~> sorted([left, right])',
        '/^Bowls: \\[1, 1, 1\\]: ([\\d,]+) of \\1$/',
        `@orders
@quiet
@good Bowls: [1, 1, 1]
import threading
spoons = [threading.Lock() for i in range(3)]
bowls = [0, 0, 0]

def everyone(job, *seats):
    crew = [threading.Thread(target=job, args=(s,), name="Guest " + str(s)) for s in seats]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'Only the last guest does anything different: right hand first, because 0 is smaller than 2. That’s enough to open the circle for everybody.',
    ),
  ],
} as Record<number, [Page, Page]>
