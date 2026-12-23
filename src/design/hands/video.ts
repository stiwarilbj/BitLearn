import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  841: [
    hands(
      'What happens before the first picture?',
      'You press play and wait. The waiting is made up of several steps, and some of them could happen at the same time.',
      python(
        `together = False  # try True
ms = {"page": 180, "list of parts": 140, "key": 120, "part 1": 240}

time = ms["page"]
print(time, "the page is there")
if together:
    # Neither of them needs the other one.
    time += max(ms["list of parts"], ms["key"])
else:
    time += ms["list of parts"] + ms["key"]
print(time, "list and key are there")
time += ms["part 1"]
print("first picture after", time, "ms")`,
        'Load both at once: set `together` to `True`.',
        'together = False ~> together = True',
        'first picture after 560',
      ),
    ),
    hands(
      'One after the other takes time',
      'Every request that has to wait for the one before makes the start slower.',
      lab('Find the most requests in a row with at most 900 ms.'),
    ),
  ],
  842: [
    hands(
      'At 98 percent, the Wi-Fi drops',
      'A film is uploaded in numbered parts. After a break, you ask which ones arrived and only send the rest.',
      python(
        `arrived = {1, 2, 3, 5}  # the server knows this, try set()
parts, size = 6, 8  # MB each

row = ["green" if n in arrived else "orange"
       for n in range(1, parts + 1)]
grid([row], "Green is already there")

missing = [n for n in range(1, parts + 1) if n not in arrived]
for n in missing:
    print("send part", n)
    arrived.add(n)

print("sent again:", len(missing) * size, "MB")
# Only when all of them are there does it become a film.
print("complete:", len(arrived) == parts)`,
        'Forget what arrived: `arrived = set()`.',
        'arrived = {1, 2, 3, 5} ~> arrived = set()',
        'sent again: 48',
      ),
    ),
    hands(
      'How much do you have to send again?',
      'Each missing part has the same size. The fewer are missing, the better.',
      lab('Find the most missing parts with at most 96 MB.'),
    ),
  ],
  843: [
    hands(
      'One film, many versions',
      'Every film gets converted into several sizes. That takes a while, so it happens in the background, piece by piece.',
      python(
        `machines = 1  # try 4
sizes = {"1080p": 4, "720p": 2, "360p": 1}  # minutes per piece
pieces = 3

jobs = [(minutes, name + " piece " + str(n + 1))
        for name, minutes in sizes.items() for n in range(pieces)]
free_at = [0] * machines
for minutes, name in jobs:
    # The machine that's free first takes the next job.
    m = free_at.index(min(free_at))
    free_at[m] += minutes

print("jobs:", len(jobs))
print("busy until minute:", sorted(free_at))
print("done after", max(free_at), "minutes")`,
        'Let `4` machines work.',
        'machines = 1 ~> machines = 4',
        'done after 6',
      ),
    ),
    hands(
      'Enough machines for the evening',
      'New films keep coming in, and the pile shouldn’t get too high.',
      lab('Find the fewest machines with at most 210 minutes of work left.'),
    ),
  ],
  844: [
    hands(
      'Short pieces or long ones?',
      'A video comes in pieces. If you jump to a scene, the player has to load the whole piece that it’s in.',
      python(
        `piece = 10  # seconds, try 2
length = 60
jump_to = 47

number = jump_to // piece
start = number * piece
row = ["orange" if n == number else "gray"
       for n in range(length // piece)]
grid([row], "Orange is the piece you need")

print("load piece", number, "from second", start)
print("loaded for nothing:", jump_to - start, "seconds")
# Shorter pieces are more precise, but there are many more of them.
print("pieces for the whole video:", length // piece)`,
        'Cut pieces of `2` seconds.',
        'piece = 10 ~> piece = 2',
        'loaded for nothing: 1',
      ),
    ),
    hands(
      'Not too many requests',
      'Short pieces mean many requests, and longer ones make jumping to a scene slower.',
      lab('Find the shortest piece with at most 30 requests.'),
    ),
  ],
  845: [
    hands(
      'The first one in the city',
      'A new storage place in the city is empty at first. The first person has to wait until the film comes from far away. After that, it’s right there.',
      python(
        `people = 2  # watching the same thing, try 100
near = {}  # the storage in the city, empty at first

far_away, waited = 0, []
for person in range(people):
    if "part 1" not in near:
        near["part 1"] = "..."  # fetched once, then it stays
        far_away += 1
        waited.append(180)
    else:
        waited.append(12)

print("first one waited:", waited[0], "ms")
print("last one waited:", waited[-1], "ms")
print("from far away:", round(100 * far_away / people), "%")`,
        'Let `100` people watch.',
        'people = 2 ~> people = 100',
        'from far away: 1 %',
      ),
    ),
    hands(
      'Take the load off the center',
      'Whatever isn’t found nearby has to come all the way from the center.',
      lab('Find the lowest hit rate with at most 400 MB per second from the center.'),
    ),
  ],
  846: [
    hands(
      'The train goes into a tunnel',
      'The player looks at how fast the last piece arrived and picks the size of the next one. Rather a bit blurry than standing still.',
      python(
        `adapt = True  # try False
speed = [12, 12, 3, 2, 2, 10, 12]  # Mbit/s, the tunnel is short
sizes = [1, 3, 8]  # Mbit for each second of video
piece = 4  # seconds

buffer, stopped, chosen, guess = 4, 0, [], 8
for now in speed:
    fits = [s for s in sizes if s <= guess * 0.8]
    size = (max(fits) if fits else sizes[0]) if adapt else 8
    load = size * piece / now  # seconds to load it
    stopped += max(0, load - buffer)  # nothing left to show
    buffer = max(0, buffer - load) + piece
    guess = now  # the next one will probably be similar
    chosen.append(size)

chart(chosen, "Size of each piece")
print("stopped for", round(stopped, 1), "s")`,
        'Always take the best one: set `adapt` to `False`.',
        'adapt = True ~> adapt = False',
        'stopped for 28',
      ),
    ),
    hands(
      'As sharp as the line allows',
      'A sharper picture needs more data for each piece, and the line only carries so much.',
      lab('Find the highest quality with at most 24 megabits per piece.'),
    ),
  ],
  847: [
    hands(
      'Halfway through the film, a new version',
      'Version 2 repairs the sound. Whoever is watching version 1 should be able to finish it, without the parts getting mixed up.',
      python(
        `named = False  # does the name contain the version? try True
store = {}

def upload(version):
    for n in range(4):
        name = version + "/" + str(n) if named else str(n)
        store[name] = version  # the same name gets overwritten

upload("v1")
seen = []
for n in range(4):
    if n == 2:
        upload("v2")  # right in the middle of your film
    name = "v1/" + str(n) if named else str(n)
    seen.append(store[name])

print("you see:", " ".join(seen))
print("files in the store:", len(store))`,
        'Give each version its own name: set `named` to `True`.',
        'named = False ~> named = True',
        'you see: v1 v1 v1 v1',
      ),
    ),
    hands(
      'How many old versions do you keep?',
      'Old versions take up room. But somebody may still be watching them.',
      lab('Find the most versions with at most 300 GB.'),
    ),
  ],
  848: [
    hands(
      'The premiere at eight',
      'Everyone presses play at the same time. If a storage place fails, the others have to take over, and they shouldn’t fall over as well.',
      python(
        `warm = False  # load the film before eight? try True
places = {"Oslo": 300, "Paris": 500, "Rome": 400}  # viewers
broken = "Paris"

has_film = set(places) if warm else {"Oslo", "Paris"}
left = [p for p in places if p != broken]

from_center = 0
for name in left:
    # Paris's viewers are shared between the others.
    load = places[name] + places[broken] // len(left)
    if name not in has_film:
        from_center += load  # everyone at once, all the way
    print(name, "has", load, "viewers",
          "" if name in has_film else "and no film yet")

print("from the center:", from_center)`,
        'Fill them up before it starts: set `warm` to `True`.',
        'warm = False ~> warm = True',
        'from the center: 0',
      ),
    ),
    hands(
      'Enough places for the premiere',
      'Each place can only send so much per second. More places share the work.',
      lab('Find the fewest places with at most 720 MB per second each.'),
    ),
  ],
} as Record<number, [Page, Page]>
