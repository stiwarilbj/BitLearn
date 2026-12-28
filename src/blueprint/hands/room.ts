import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2054: [
    hands(
      'How large is a piece?',
      'Each little square is a chunk of one picture, and its color is the server that holds it. Change the size, and watch the picture and the list.',
      sim(
        'chunkup',
        {},
        'Read the picture in at most *1.5 seconds*, with *20 servers* or fewer, and keep the list for a year below *10 GB*.',
        'seconds<=1.5 index<=10 servers<=20',
      ),
      'Anything from 64 to 256 MB will do. That’s why you’ll find these numbers in nearly every store of this kind.',
    ),
    hands(
      'Put the picture back together',
      'The chunks come from different disks, so they arrive in any order. One of them was damaged on the way. Then the program puts them together.',
      python(
        `from binascii import crc32

picture = "a galaxy with two bright arms"
size = 6
chunks = [(n, picture[n * size:(n + 1) * size])
          for n in range(5)]
sums = [crc32(text.encode()) for _, text in chunks]

arrived = [chunks[3], chunks[0], chunks[4],
           chunks[2], (1, "axy wXt")]     # damaged!
be_careful = False                        # try True

if be_careful:
    arrived = [(n, text) if crc32(text.encode()) == sums[n]
               else chunks[n]             # fetch it again
               for n, text in arrived]
    arrived.sort()
print("".join(text for _, text in arrived))`,
        'Check each chunk, and sort them by number. Set `be_careful` to `True`.',
        'be_careful = False  ~> be_careful = True ',
        'a galaxy with two bright arms',
      ),
      'A number for the order, and a checksum for the content. With these two, a chunk may take any way it likes.',
    ),
  ],
  2055: [
    hands(
      'Through the desk, or past it?',
      'The blue lines are the pictures. At first, everything goes through the index server. Let more programs read, and look at how much each of them gets.',
      sim(
        'askdesk',
        {},
        'Let *500 programs* read at once, each with its full *200 MB a second*, and at most *100 questions* a second for the index server.',
        'readers>=500 speed>=200 asks<=100',
      ),
      'The same server now serves a hundred times as many readers. It got no faster hardware, it just stopped carrying.',
    ),
    hands(
      'The desk is closed',
      'Kai reads a picture with three chunks. After the first chunk, the index server crashes. Do the other two still arrive?',
      cluster(
        `remember = False                    # try True

class Reader(Node):
    def start(self):
        self.got, self.address = [], None

    def next(self):
        number = len(self.got) + 1
        if number > 3:
            return
        if remember and self.address:
            self.send(self.address, "fetch", number)
        else:
            self.send("Index", "where_is", "0042")

    def on_address(self, sender, store):
        self.address = store
        self.send(store, "fetch", len(self.got) + 1)

    def on_chunk(self, sender, number):
        self.got.append(number)
        self.next()`,
        'Remember the address after the first question. Set `remember` to `True`.',
        'remember = False  ~> remember = True ',
        'Kai has 3 of 3 chunks',
        `class Index(Node):
    def on_where_is(self, sender, name):
        self.send(sender, "address", "Store")
class Store(Node):
    def on_fetch(self, sender, number):
        self.send(sender, "chunk", number)
def scene():
    machines(Reader, "Kai")
    machines(Index, "Index")
    machines(Store, "Store")
    at(0, "Kai", "next")
    crash("Index", at=70)
    watch("got")
def end():
    return f"Kai has {len(node('Kai').got)} of 3 chunks"`,
      ),
      'Whoever already knew the way didn’t notice the crash. Only new pictures have to wait until the desk opens again.',
    ),
  ],
  2056: [
    hands(
      'Pull the plug on a rack',
      'Three copies are sitting in one rack. Tap a copy to take it away, and an empty server to put it there. Then switch off the power of a rack.',
      sim(
        'rackplace',
        {},
        'With *three copies*: switch off a rack that holds one, and still have at least *one* left. The chunk crosses between racks only *once*.',
        'copies>=3 survive>=1 cross<=1 down>=1 left>=1 left<=2',
      ),
      'Two in one rack, one in another. It looks unfair, and it’s a good deal.',
    ),
    hands(
      'Three times, or in a chain?',
      'A chunk travels to three disks in four parts. The camera’s line can only send one part every 25 ms. Look at when the last disk has everything.',
      cluster(
        `in_a_chain = False                 # try True

class Camera(Node):
    def write(self):
        wait = 0
        for part in range(1, 5):
            if in_a_chain:
                self.after(wait, "send", "A", "part", part, "BC")
                wait += 25
            else:
                for disk in "ABC":
                    self.after(wait, "send", disk, "part", part, "")
                    wait += 25

class Disk(Node):
    def on_part(self, sender, part, rest):
        self.got.append(part)
        if rest:                    # pass it on right away
            self.send(rest[0], "part", part, rest[1:])
        if len(self.got) == 4:
            ready.append(now())`,
        'Let the disks pass the parts on to each other. Set `in_a_chain` to `True`.',
        'in_a_chain = False  ~> in_a_chain = True ',
        'all three are ready after 150 ms',
        `ready = []
def scene():
    ready.clear()
    Disk.start = lambda self: setattr(self, "got", [])
    machines(Camera, "Camera")
    machines(Disk, "A B C")
    delay(25)
    at(0, "Camera", "write")
    watch("got")
def end():
    return f"all three are ready after {max(ready):.0f} ms"`,
      ),
      'The camera sent four parts instead of twelve. The rest was done by lines that would otherwise have been idle.',
    ),
  ],
  2057: [
    hands(
      'Break three disks',
      'Each blue piece holds a letter, and the yellow ones are computed from all of them. Tap a piece to break its disk. The word below is put together from what’s left.',
      sim(
        'sixofnine',
        {},
        'Use at most *1.5 times* the space, break *three* disks, and still get the whole word back.',
        'space<=1.5 broken>=3 ok>=1',
      ),
      'You can break the three letters, or the three extras, or a mix. It really makes no difference which ones.',
    ),
    hands(
      'When do copies pay off?',
      'Three copies are quick to read, nine pieces are cheap to store. This program compares the two for a picture that’s read a lot at first, and then hardly ever.',
      js(
        `const picture = 4                  // GB
const diskPerGB = 0.02             // $ per month
const workPerRead = 0.03           // $ to gather six pieces
const readsPerDay = 40             // try 0.1

function month(way) {
  const space = way === "copies" ? 3 : 1.5
  const gather = way === "copies" ? 0 : workPerRead
  return picture * space * diskPerGB
       + readsPerDay * 30 * gather
}
const copies = month("copies")
const pieces = month("pieces")

console.log("copies: $" + copies.toFixed(2))
console.log("pieces: $" + pieces.toFixed(2))
console.log(copies < pieces ? "keep the copies"
                            : "cut it into pieces")`,
        'After a week, hardly anyone looks at it. Set `readsPerDay` to `0.1`.',
        'const readsPerDay = 40  ~> const readsPerDay = 0.1 ',
        'cut it into pieces',
      ),
      'So you don’t have to choose once and for all. You choose by age, and most of what a store holds is old.',
    ),
  ],
  2058: [
    hands(
      'Win the race',
      'A thousand disks, and twenty of them die within a year. The width of each mark is the time that the repair takes. If two marks overlap, it’s getting dangerous.',
      sim(
        'repairrace',
        {},
        'Lose a chunk at most once in *1,000 years*, although each disk gives up no more than *20 percent* of its speed.',
        'every>=1000 share<=20',
      ),
      'The third copy helped, and so did the many hands. It took both to get from years to millennia.',
    ),
    hands(
      'Twenty thousand days on three disks',
      'On each day, each of the three disks dies with a chance of 1 in 100. A dead one is repaired after a while. Count the days on which all three were gone.',
      python(
        `from random import random, seed

seed(7)
repair_days = 12                  # try 1
broken = [0, 0, 0]                # days until it's repaired
lost = 0

for day in range(20_000):
    for disk in range(3):
        if broken[disk] > 0:
            broken[disk] -= 1
        elif random() < 0.01:
            broken[disk] = repair_days
    if all(broken):
        lost += 1
        broken = [0, 0, 0]        # start over with new data

print("repair takes", repair_days, "days")
print("everything lost:", lost, "times")`,
        'Repair a disk within *one* day. Set `repair_days` to `1`.',
        'repair_days = 12  ~> repair_days = 1   ',
        'everything lost: 0 times',
      ),
      'The disks were just as bad as before. All that changed was how long you left them lying there.',
    ),
  ],
  2059: [
    hands(
      'Count the trips to the disk',
      'Three billion previews want to be found. Try three ways to store them, and watch how many trips a single picture takes.',
      sim(
        'boxesfull',
        {},
        'For at least *a billion* pictures: only *one trip* each, with at most *64 GB* of memory for the list.',
        'millions>=1000 trips<=1 memory<=64',
      ),
      'Three times as many pictures a second, from the same disks. All you did was forget what nobody asks for.',
    ),
    hands(
      'Sweep out the box',
      'Some pictures were deleted. They’re off the list, but their bytes are still in the box. This program copies what’s alive into a new box.',
      js(
        `let box = "(o)<***>{ @ }[~~]"
let places = {
  "mira-1": [0, 3], "vega-9": [3, 5],
  "algol-3": [8, 5], "naos-4": [13, 4]
}
delete places["vega-9"]
delete places["naos-4"]

const sweep = false                // try true
if (sweep) {
  let fresh = ""
  for (const name in places) {
    const [start, length] = places[name]
    places[name] = [fresh.length, length]
    fresh += box.slice(start, start + length)
  }
  box = fresh
}
const [start, length] = places["algol-3"]
console.log("algol-3:", box.slice(start, start + length))
console.log("the box has", box.length, "bytes")`,
        'Copy the living pictures into a new box. Set `sweep` to `true`.',
        'const sweep = false ~> const sweep = true ',
        'algol-3: { @ }\nthe box has 8 bytes',
      ),
      'The picture has moved, and it’s still found, because the list moved with it. Forgetting that line is a classic mistake.',
    ),
  ],
  2060: [
    hands(
      'Read while somebody’s writing',
      'Elin replaces a picture with four chunks, one after the other. Kai begins to read shortly after. What does Kai see?',
      cluster(
        `new_name = False                      # try True

class Store(Node):
    def on_write(self, sender, number, chunk):
        name = "v2" if new_name else "v1"
        self.pictures[name][number] = chunk
        if number == 3 and new_name:
            self.valid = "v2"             # turn the sign

    def on_open(self, sender):
        self.send(sender, "opened", self.valid)

    def on_read(self, sender, name, number):
        self.send(sender, "chunk", self.pictures[name][number])

class Reader(Node):
    def on_opened(self, sender, name):
        for number in range(4):
            self.after(number * 40, "send", "Store",
                       "read", name, number)`,
        'Write the new picture under a new name, and turn the sign at the end. Set `new_name` to `True`.',
        'new_name = False  ~> new_name = True ',
        'Kai sees: old old old old',
        `class Writer(Node):
    pass
def on_chunk(self, sender, chunk):
    self.seen.append(chunk)
def begin(self):
    self.pictures = {"v1": ["old"] * 4, "v2": [None] * 4}
    self.valid = "v1"
def scene():
    Store.start = begin
    Reader.start = lambda self: setattr(self, "seen", [])
    Reader.on_chunk = on_chunk
    machines(Writer, "Elin")
    machines(Store, "Store")
    machines(Reader, "Kai")
    at(0, "Kai", "send", "Store", "open")
    for i in range(4):
        at(60 + i * 20, "Elin", "send", "Store", "write", i, "new")
    watch("valid seen")
def end():
    return "Kai sees: " + " ".join(node("Kai").seen)`,
      ),
      'Kai sees the old picture, and that’s completely fine. It’s one that really existed. Whoever opens it now gets the new one.',
    ),
    hands(
      'Let the content be the name',
      'Four chunks are saved, and two of them have the same content. If the name is computed from the content, something nice happens by itself.',
      js(
        `const byContent = false            // try true

function hash(text) {              // a short fingerprint
  let h = 7
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 65536
  return h.toString(16)
}
const store = {}
function save(name, text) {
  const key = byContent ? hash(text) : name
  store[key] = text
  return key
}
save("night-1/sky", "dark dark dark")
save("night-1/mira", "a bright star")
save("night-2/sky", "dark dark dark")
const key = save("night-2/mira", "a brighter star")

console.log(Object.keys(store).length, "chunks saved")
console.log("intact:", key === hash(store[key]))`,
        'Use the fingerprint as the name. Set `byContent` to `true`.',
        'const byContent = false ~> const byContent = true ',
        '3 chunks saved\nintact: true',
      ),
      'The dark sky is saved once, and each chunk can now be checked by its own name. Nobody had to look for duplicates.',
    ),
  ],
  2061: [
    hands(
      'Everything by eight',
      'The dotted line is 08:00. Between 01:00 and 04:00, there’s no line to the outside world. Get the night to safety in time.',
      sim(
        'breakfast',
        {},
        'Everything’s safe by *08:00*, a *whole mountain* may go dark, and a year needs at most *10 PB* of disks.',
        'ready<=8 dark>=1 space<=10',
      ),
      'You didn’t need a faster line. You began earlier and sent less, and that even left room for a snowstorm.',
    ),
    hands(
      'Delete it, but when?',
      'The mountain sends three pictures and needs its disk for the next night. The line drops one of them. When may the original be deleted?',
      cluster(
        `wait_for_receipt = False            # try True

class Mountain(Node):
    def push(self, picture):
        if picture not in self.disk["pile"]:
            return
        self.send("Archive", "keep", picture)
        if not wait_for_receipt:
            self.disk["pile"].remove(picture)
        self.after(100, "push", picture)     # try again

    def on_receipt(self, sender, picture):
        if picture in self.disk["pile"]:
            self.disk["pile"].remove(picture)

class Archive(Node):
    def on_keep(self, sender, picture):
        self.disk["kept"].add(picture)
        self.send(sender, "receipt", picture)`,
        'Only delete after the receipt has come back. Set `wait_for_receipt` to `True`.',
        'wait_for_receipt = False  ~> wait_for_receipt = True ',
        'the archive has 3 of 3 pictures',
        `def scene():
    Mountain.start = lambda self: self.disk.setdefault("pile", ["0040", "0041", "0042"])
    Archive.start = lambda self: self.disk.setdefault("kept", set())
    machines(Mountain, "Andes")
    machines(Archive, "Archive")
    lose("keep Andes>Archive", times=1)
    for i, p in enumerate(["0040", "0041", "0042"]):
        at(i * 30, "Andes", "push", p)
    watch("disk.pile disk.kept")
    stop(600)
def end():
    return f"the archive has {len(node('Archive').disk['kept'])} of 3 pictures"`,
      ),
      'Between “sent” and “arrived”, there’s sometimes a whole snowstorm. Until the receipt comes, the mountain has the only copy in the world.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
