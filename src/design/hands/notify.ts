import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  857: [
    hands(
      'One package, three messages',
      '“Your package is on its way” goes to the phone, by email and as a text message. If one way is blocked, the others should still work.',
      python(
        `broken = "email"  # try None
wants = {"Ann": ["phone", "email"], "Ben": ["text"]}

# One event becomes one job for each person and each way.
jobs = [(who, way) for who, ways in wants.items() for way in ways]

again = []
for who, way in jobs:
    if way == broken:
        again.append((who, way))  # only this one has to wait
        continue
    print(who, "gets it by", way)

print("jobs:", len(jobs))
print("try again:", again)`,
        'Repair the email: `broken = None`.',
        'broken = "email" ~> broken = None',
        'try again: []',
      ),
    ),
    hands(
      'How many ways at once?',
      'Each additional way means one more job for each event, and events keep coming.',
      lab('Find the most jobs per event with at most 2,700 per minute.'),
    ),
  ],
  858: [
    hands(
      'It’s only one package',
      'Two warehouses report the same departure, each with its own number. The numbers are no help here. What counts is what it’s about.',
      python(
        `compare = "number"  # try "package"
events = [
    {"number": "w1-88", "package": ("P7", "left")},
    {"number": "w2-13", "package": ("P7", "left")},  # the same!
    {"number": "w2-14", "package": ("P9", "left")},
]

seen, messages = set(), 0
for event in events:
    key = event[compare]
    if key in seen:
        print("already said:", key)
        continue
    seen.add(key)
    messages += 1
    print("send:", *event["package"])

print("messages:", messages)`,
        'Compare what it’s about: use `"package"`.',
        'compare = "number" ~> compare = "package"',
        'messages: 2',
      ),
    ),
    hands(
      'Fewer jobs without doubles',
      'Some of the events are doubles. If you notice them early, there’s less to do.',
      lab('Find the smallest share of doubles with at most 480 new jobs per minute.'),
    ),
  ],
  859: [
    hands(
      'It’s three at night there',
      'A message is planned for 9 o’clock. But where? Only when you’re about to send it do you know what time it is for that person.',
      python(
        `people = {"Ann": "Oslo", "Ben": "New York"}  # try "Tokyo" for Ann
ahead = {"Oslo": 1, "New York": -5, "Tokyo": 9}  # hours
now = 4  # o'clock, in world time
quiet_until, quiet_from = 8, 22

for name, city in people.items():
    # Look at the clock where the person is right now.
    there = (now + ahead[city]) % 24
    if there >= quiet_from or there < quiet_until:
        wait = (quiet_until - there) % 24
    else:
        wait = 0
    print(name + ": wait", wait, "h, it's", there, "o'clock in", city)`,
        'Let Ann travel to Tokyo.',
        '"Ann": "Oslo" ~> "Ann": "Tokyo"',
        'Ann: wait 0 h',
      ),
    ),
    hands(
      'Still useful, or too old?',
      'Every delay makes a message older. After an hour, some of them don’t help anymore.',
      lab('Find the most delays with at most 65 minutes.'),
    ),
  ],
  860: [
    hands(
      'The code for the locker comes first',
      'Thousands of ads are in line. A person is standing at the locker and waiting for their code. Not all messages are equally urgent.',
      python(
        `reserved = 0  # helpers only for codes, try 1
helpers = 3
ads = 3000
each = 0.1  # seconds for each message

if reserved:
    # This one never touches an ad, even if there's nothing to do.
    code_waits = 0
    ads_done = ads * each / (helpers - reserved)
else:
    code_waits = ads * each / helpers  # behind all of them
    ads_done = code_waits

chart({"code": code_waits, "last ad": ads_done}, "Seconds")
print("code arrives after", round(code_waits), "s")
print("last ad after", round(ads_done), "s")`,
        'Keep one helper free for codes: `reserved = 1`.',
        'reserved = 0 ~> reserved = 1',
        'code arrives after 0',
      ),
    ),
    hands(
      'Enough helpers for what’s urgent',
      'At a rush, there are many codes as well. Then a single helper isn’t enough.',
      lab('Find the fewest helpers that leave at most 450 codes.'),
    ),
  ],
  861: [
    hands(
      'A bucket of tickets',
      'The provider allows a certain number of messages per second. A bucket fills up slowly, and every message takes one ticket out.',
      python(
        `burst = 5  # messages at second 0, try 30
room, per_second = 10, 4
bucket, waiting = room, burst

for second in range(8):
    send = min(waiting, bucket)
    bucket -= send
    waiting -= send
    print("second", second, "sent", send, "waiting", waiting)
    if second == 0:
        print("sent at once:", send)
    if not waiting:
        break
    # A few new tickets each second, but never more than fit
    bucket = min(room, bucket + per_second)`,
        'Let `30` in at once.',
        'burst = 5 ~> burst = 30',
        'sent at once: 10',
      ),
    ),
    hands(
      'How much may you send by now?',
      'The longer you wait, the more tickets are in the bucket for you.',
      lab('Find the latest second with at most 280 messages.'),
    ),
  ],
  862: [
    hands(
      'Wait a bit longer each time',
      'The provider doesn’t answer. If everyone asks again each second, it never recovers. So the pauses double, up to a limit.',
      python(
        `tries = 4  # try 8
limit = 60  # seconds, no pause is longer than that

pause, pauses = 1, []
for n in range(tries):
    pauses.append(min(limit, pause))
    pause *= 2  # twice as long each time

chart(pauses, "Seconds until the next try")
print("pauses:", pauses)
# In real life, you'd add a bit of chance to each of them.
print("given up after", sum(pauses), "s")`,
        'Try more often: `tries = 8`.',
        'tries = 4 ~> tries = 8',
        'pauses: [1, 2, 4, 8, 16, 32, 60, 60]',
      ),
    ),
    hands(
      'Not longer than half a minute',
      'Every doubling makes the pause twice as long. That goes faster than you’d think.',
      lab('Find the most doublings with at most 32 seconds.'),
    ),
  ],
  863: [
    hands(
      'Only the last position counts',
      'The truck reports its position every few seconds. Nobody wants to read twenty messages. Only the newest one is interesting.',
      python(
        `only_newest = True  # try False
reports = [(1, "Oslo"), (2, "Hamar"), (4, "Lillehammer"),
           (3, "Moelv")]  # the last one arrives late

latest, messages = (0, ""), 0
for number, place in reports:
    if not only_newest:
        messages += 1
        print("Your package is in", place)
        continue
    if number > latest[0]:
        latest = (number, place)  # replaces the older one

if only_newest:
    messages = 1
    print("Your package is in", latest[1])
print("messages:", messages)`,
        'Say everything: set `only_newest` to `False`.',
        'only_newest = True ~> only_newest = False',
        'messages: 4',
      ),
    ),
    hands(
      'Put several into one',
      'Several reports can be collected into a single message. That’s less noise for everyone.',
      lab('Find the smallest group with at most 300 messages.'),
    ),
  ],
  864: [
    hands(
      'The provider says nothing',
      'For an hour, nobody has confirmed anything. If you send everything at once now, the next one collapses. So work it off at a steady pace.',
      python(
        `minutes = 1  # to work off the pile, try 20
waiting = 6000
new = 100  # messages per minute that keep coming in
allowed = 500  # per minute

# What's old and what's new have to fit in together.
needed = waiting / minutes + new
print("needed per minute:", round(needed))
print("the provider", "can take it" if needed <= allowed
      else "breaks down again")

left = [max(0, round(waiting - waiting / minutes * m))
        for m in range(0, 21, 4)]
chart(left, "Still waiting, every 4 minutes")`,
        'Take `20` minutes for it.',
        'minutes = 1 ~> minutes = 20',
        'the provider can take it',
      ),
    ),
    hands(
      'As fast as you may',
      'You want to be done quickly. But there’s a limit to how much may go out per minute.',
      lab('Find the shortest time with at most 700 messages per minute.'),
    ),
  ],
} as Record<number, [Page, Page]>
