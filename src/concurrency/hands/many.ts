import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, threads } from '../../run/model.ts'
import { together } from '../made.ts'

const minutes = `
nap = time.sleep
begin = time.perf_counter()

def minutes():
    return round(time.perf_counter() - begin)
`

export default {
  1854: [
    hands(
      'Thirty costumes, one pair of scissors',
      'Every costume takes an hour, and for ten minutes of it, somebody needs the good scissors. There’s only one pair. How many people do you need, and what helps more than another one?',
      sim(
        'costumes',
        {},
        'Finish all 30 costumes within *4.5* hours, with *8* people at most.',
        'hours<=4.5 people<=8',
      ),
    ),
    hands(
      'Put the scissors down',
      'Four people sew twelve costumes: ten minutes of cutting, fifty of sewing. But whoever has the scissors keeps them until the whole costume is finished. So it’s as slow as with one person.',
      threads(
        `def helper(name):
    for costume in range(3):
        with scissors:
            nap(10)          # cutting
            nap(50)          # sewing: needs no scissors

everyone(helper, "Ivo", "Mara", "Pim", "Bo")
print("12 costumes in", minutes(), "minutes")`,
        'Move the sewing out of the block: take away four spaces in front of `nap(50)`.',
        'nap(10)          # cutting\\n            nap(50) ~> nap(10)          # cutting\\n        nap(50)',
        '/^12 costumes in (1\\d\\d|2[0-3]\\d) minutes/',
        `import threading
import time

def everyone(job, *names):
    crew = [threading.Thread(target=job, args=(name,), name=name) for name in names]
    for person in crew:
        person.start()
    for person in crew:
        person.join()

scissors = threading.Lock()
` + minutes,
      ),
      'That’s the most useful trick of all: before you add more people, look at what everybody waits for, and make that shorter.',
    ),
  ],
  1855: [
    hands(
      'Cut the right job in half',
      'One costume, six jobs. The four in the middle can be done at the same time, and you can cut each of them into two halves. Red is the longest string, and it sets the pace.',
      sim(
        'workspan',
        {},
        'Be ready after *80* minutes with *3* people and at most *2* cuts.',
        'time<=80 people<=3 cuts<=2',
      ),
    ),
    hands(
      'Which job should be quicker?',
      'This little program finds out when the costume can be ready, if there are enough people. A second person has helped with the coat, and it takes half as long now. What has it changed?',
      python(
        `minutes = {"measure": 10, "hat": 60, "coat": 40, "dress": 20}
needs = {"measure": [], "hat": ["measure"],
         "coat": ["measure"], "dress": ["hat", "coat"]}

def ready(job):
    before = [ready(other) for other in needs[job]]
    return max(before, default=0) + minutes[job]

print("Before:", ready("dress"))
minutes["coat"] = 20         # try helping with the hat: 30
print("After: ", ready("dress"))`,
        'Help with the `hat` instead of the coat, and make it `30`.',
        'minutes["coat"] = 20         # try helping with the hat: 30 ~> minutes["hat"] = 30',
        '/^After:  70$/',
      ),
      'With the coat, nothing changes at all: it wasn’t on the longest string. With the hat, you save 20 minutes. Now the coat is the longest, and the search starts again.',
    ),
  ],
  1856: [
    hands(
      'Whose pile is it?',
      'Ivo has 64 minutes of work, the other three have 8 each. Large pieces can be cut in half again and again. Choose who may take work from where, and look at the piles minute by minute.',
      sim(
        'stealing',
        {},
        'Be done within *30* minutes, and fetch work at most *15* times.',
        'time<=30 fetched<=15',
      ),
    ),
    hands(
      'Nothing to do? Look around!',
      'Ivo’s pile is high, and Mara’s is nearly empty. When Mara has finished it, Mara goes home. `help_out()` takes a piece from the bottom of somebody else’s pile.',
      threads(
        `def next_piece(name):
    if piles[name]:
        return piles[name].pop()     # mine, from the top
    return None                      # try: return help_out()

def help_out():
    for pile in piles.values():
        if pile:
            return pile.pop(0)       # theirs, from the bottom

def helper(name):
    while piece := next_piece(name):
        nap(piece)

everyone(helper, "Ivo", "Mara")
print("Done after", minutes(), "minutes")`,
        'Let whoever has nothing left help out.',
        'return None                      # try: return help_out() ~> return help_out()',
        '/^Done after 1\\d minutes/',
        `import threading
import time

def everyone(job, *names):
    crew = [threading.Thread(target=job, args=(name,), name=name) for name in names]
    for person in crew:
        person.start()
    for person in crew:
        person.join()

piles = {"Ivo": [8, 6, 4, 4, 2, 2], "Mara": [2]}
` + minutes,
      ),
      'Nobody had to plan who does what. That’s the beauty of it: whoever has time finds work, and whoever has work isn’t disturbed.',
    ),
  ],
  1857: [
    hands(
      'Sixteen numbers, four rounds',
      'Two numbers meet, and one result goes on to the next round. Choose what happens when two meet, and how many people help. Is the result the same as if one person went from left to right?',
      sim(
        'tournament',
        {},
        'Finish in *4* rounds with the right result. And find a rule that gives something else.',
        'quick=1 odd=1',
      ),
    ),
    hands(
      'The average of two averages',
      'Two people share five nights: one takes the first two, the other takes the last three. Each of them reports an average. Then somebody combines the two, and it’s wrong.',
      js(
        `const guests = [10, 20, 30, 100, 40]
const report = (nights) => {
  const sum = nights.reduce((a, b) => a + b)
  const count = nights.length
  return { sum, count, average: sum / count }
}
const ivo = report(guests.slice(0, 2))
const mara = report(guests.slice(2))

// try sums and counts: (ivo.sum + mara.sum) / (...)
const together = (ivo.average + mara.average) / 2

console.log('Together:', together)
console.log('Really:  ', report(guests).average)`,
        'Add up both `sum`s and divide by both `count`s.',
        '(ivo.average + mara.average) / 2 ~> (ivo.sum + mara.sum) / (ivo.count + mara.count)',
        '/^Together: 40$/',
      ),
      'You can only share work if the pieces fit together again. For an average, that’s a sum and a count. The question “what do I have to report?” is half of every parallel program.',
    ),
  ],
  1858: [
    hands(
      'How many threads for eight cores?',
      'Every job computes for 10 milliseconds. Some also wait for a file or for another service, and then the core is free. Choose a kind of job, and find the number of threads that suits it.',
      sim(
        'poolsize',
        {},
        'Jobs that ask another service: keep the cores at *95%* or more, with *15 ms* in line at most.',
        'wait=90 busy>=95 line<=15',
      ),
    ),
    hands(
      'Two workbenches, twenty people?',
      'Forty letters. For each one, you wait nine minutes for an answer, and then you need a workbench for one minute. There are two benches. So two people should be enough, shouldn’t they?',
      threads(
        `people = 2                   # try 20

def answer(letter):
    nap(9)                   # wait for an answer
    with bench:              # there are two of them
        nap(1)

with ThreadPoolExecutor(max_workers=people) as office:
    office.map(answer, range(40))

print("40 letters in", minutes(), "minutes")`,
        'Hire `20` people for the two workbenches.',
        'people = 2                   # try 20 ~> people = 20',
        '/^40 letters in [23]\\d minutes/',
        `import threading
import time
from concurrent.futures import ThreadPoolExecutor

bench = threading.Semaphore(2)
` + minutes,
      ),
      'With 2 people, the benches stood empty nine tenths of the time. Now try 200 people: it hardly gets any better, because the benches are full.',
    ),
  ],
  1859: [
    hands(
      'Three shows, three mistakes',
      'Each of these programs works nearly every night. You have four ways to look for the mistake. Some take many nights, one only needs a single one, and none of them finds everything.',
      sim(
        'badnight',
        {},
        'Find all *3* mistakes with at most *100* nights in total, with the best tool for each.',
        'found=3 nights<=100',
      ),
    ),
    hands(
      'Make it go wrong more often',
      'One seat, two windows. Here, somebody is only interrupted once in a thousand steps, like on a quiet computer. The program runs a thousand times. `shake()` waits for a tiny random moment.',
      threads(
        `def window(name):
    global seats
    if seats > 0:
        pass                 # try shake()
        seats -= 1
        sold.append(name)

everyone(window, "Ivo", "Mara")
print("Sold:", len(sold))`,
        'Put `shake()` at the place where you suspect the mistake.',
        'pass                 # try shake() ~> shake()',
        '/^Sold: 2: [\\d,]{3,} of 1,000$/',
        `@runs 1000
@switch 0.001
@quiet
@good Sold: 1
import random
import threading
import time

def everyone(job, *names):
    crew = [threading.Thread(target=job, args=(name,), name=name) for name in names]
    for person in crew:
        person.start()
    for person in crew:
        person.join()

def shake():
    time.sleep(random.random())

seats = 1
sold = []
`,
      ),
      'It feels strange to make a mistake worse. But a bug that shows up every time is nearly fixed. Take the shaking out again when you’re done.',
    ),
  ],
  1860: [
    hands(
      'Two shelves, three puppets',
      'Ivo carries a puppet from left to right, and Mara one from right to left. Pim counts, and the curtain only goes up if there are three. You decide who moves next, line by line.',
      sim(
        'openingnight',
        {},
        'Find a bad night. Change the rule, play the same night again, then try every night.',
        'found=1 replayed=1 wrong=0',
      ),
    ),
    hands(
      'Curtain up!',
      'Three puppeteers walk on stage, each at their own pace. Whoever is ready says so with `ready.release()`. Bo waits for one of them and pulls the rope. Here are all possible opening nights.',
      threads(
        `def puppeteer(name):
    on_stage.append(name)
    ready.release()          # one more is ready

def bo():
    for _ in range(1):       # try 3
        ready.acquire()
    print("Curtain up with", len(on_stage))

cast = ["Ivo", "Mara", "Pim"]
opening_night(cast)`,
        'Let Bo wait for all `3`.',
        'for _ in range(1):       # try 3 ~> for _ in range(3):',
        '/^Curtain up with 3: ([\\d,]+) of \\1$/',
        `@orders
@quiet
@good Curtain up with 3
import threading

ready = threading.Semaphore(0)
on_stage = []

def opening_night(cast):
    crew = [threading.Thread(target=puppeteer, args=(name,), name=name) for name in cast]
    crew.append(threading.Thread(target=bo, name="Bo"))
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`,
      ),
      'Not “it worked when I tried it”, but “there’s no order in which it goes wrong”. That’s the difference this course was about.',
    ),
  ],
} as Record<number, [Page, Page]>
