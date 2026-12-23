import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  497: [
    hands(
      'The translator',
      'The system says “read block 7” to every device. The driver knows how to say that in the language of its own device.',
      python(
        `def ssd_driver(block):
    return "CMD 0x02, block " + str(block)

def usb_driver(block):
    return "SEND read(" + str(block) + ") VIA port 2"

drivers = {"ssd": ssd_driver, "usb": usb_driver}
device = "ssd"  # try "usb"

def read_block(block):
    # The system asks the same thing for all devices.
    return drivers[device](block)

print(device, "gets:", read_block(7))`,
        'Plug in another disk: `"usb"`.',
        'device = "ssd" ~> device = "usb"',
        'SEND read(7) VIA port 2',
      ),
    ),
    hands(
      'One layer after another',
      'The wish of a program goes through several layers. Each says it a bit more precisely.',
      lab('Stop where it turns into a command for this one device.'),
    ),
  ],
  498: [
    hands(
      'Ask, ask and ask again',
      'You can ask again and again, or wait until somebody calls. Asking often means you notice quickly, but most questions are for nothing.',
      python(
        `every = 1  # ms, try 10
done_at = 37

time, asked = 0, 0
while time < done_at:
    time += every
    asked += 1  # costs a moment of core time, each time

print("asked", asked, "times")
print("noticed", time - done_at, "ms late")`,
        'Ask less often: every `10` ms.',
        'every = 1 ~> every = 10',
        'noticed 3 ms late',
      ),
    ),
    hands(
      'Four times is enough',
      'The work takes twelve ticks. You choose how long to wait between two questions.',
      lab('Find the shortest pause with no more than four questions.'),
    ),
  ],
  499: [
    hands(
      'Ring once for ten parcels',
      'If the bell rings for each parcel, you spend the day at the door. So the network card collects a few and rings once.',
      python(
        `collect = 1  # try 50
packets = 1000
per_ring = 5  # microseconds for each interruption

rings = packets // collect
print("rings:", rings)
print("bell time:", rings * per_ring, "microseconds")
# The first one of each group waits for the others.
print("the first one waits for", collect - 1, "more packets")`,
        'Collect `50` before ringing.',
        'collect = 1 ~> collect = 50',
        'bell time: 100',
      ),
    ),
    hands(
      'Four rings at most',
      'Sixteen events come in. The more you collect, the less often it rings.',
      lab('Find the smallest group that keeps it at four rings.'),
    ),
  ],
  500: [
    hands(
      'Let somebody else carry',
      'The core could carry each byte itself. Or it tells the device: “Put it over there, and call me when you’re done.”',
      python(
        `dma = False  # try True
disk = list("a whole block of data")
memory = [""] * len(disk)

steps = 0
if dma:
    steps += 1  # give the order
    memory[:] = disk  # the device writes into memory by itself
    steps += 1  # answer the call at the end
else:
    for i in range(len(disk)):
        memory[i] = disk[i]
        steps += 1

print("in memory:", "".join(memory))
print("core busy with:", steps, "steps")`,
        'Let the device do it: set `dma` to `True`.',
        'dma = False ~> dma = True',
        'core busy with: 2 steps',
      ),
    ),
    hands(
      'Don’t look too early',
      'While the device is still writing, the block is half old and half new. The call at the end says when you may read it.',
      js(
        `const lookAfter = 4 // steps, try 2
const block = ['ol', 'd ', 'da', 'ta']
const fresh = ['NE', 'W ', 'DA', 'TA']

let step = 0
while (step < lookAfter) {
  block[step] = fresh[step] // the device writes piece by piece
  step++
}
const done = step === fresh.length
console.log('you read:', block.join(''))
console.log(done ? 'the call has come, all good' : 'too early!')`,
        'Look too early: after `2` steps.',
        'const lookAfter = 4 ~> const lookAfter = 2',
        'NEW data',
      ),
    ),
  ],
  501: [
    hands(
      'Four checkouts, one customer',
      'The drive can work on four requests at a time. If you always wait for the answer before you ask again, three of them have nothing to do.',
      python(
        `at_once = 1  # requests on their way, try 4
requests = 12
drive_can = 4

time = 0
rows = [[] for _ in range(drive_can)]
while requests > 0:
    now = min(at_once, drive_can, requests)
    for place in range(drive_can):
        rows[place].append("green" if place < now else ".")
    requests -= now
    time += 1  # each round takes 1 ms

grid(rows, "What the four places are doing")
print("done after", time, "ms")`,
        'Send `4` at a time.',
        'at_once = 1 ~> at_once = 4',
        'done after 3 ms',
      ),
    ),
    hands(
      'Three rounds for twelve',
      'Move the number of requests that are on their way together, and count the rounds.',
      lab('Find the smallest number that gets it done in three rounds.'),
    ),
  ],
  502: [
    hands(
      'Two buckets are better than one',
      'While you empty one bucket, the other one is filling up. With a single bucket, one of you is always waiting.',
      python(
        `buckets = 2  # try 1
loads = 4

fill, empty = [], []
for n in range(loads):
    name = str(n + 1)
    if buckets == 2:
        fill += [name]
        empty += ([] if n else ["."]) + [name]  # one step behind
    else:
        fill += [name, "."]
        empty += [".", name]
fill += ["."] * (len(empty) - len(fill))

grid([fill, empty], "Top: filling, bottom: emptying")
print("done after", len(empty))`,
        'Use just `1` bucket.',
        'buckets = 2 ~> buckets = 1',
        'done after 8',
      ),
    ),
    hands(
      'Never in the same bucket',
      'Filling and emptying can happen at the same time, but not in the same place.',
      lab('Let both work at the same time without getting in each other’s way.'),
    ),
  ],
  503: [
    hands(
      'A truck full of hard drives',
      'How long does the first byte take, and how many arrive per second? Those are two questions, and one good answer doesn’t give you the other.',
      python(
        `gb = 5000  # try 0.001

cable = 0.02 + gb / 0.1  # seconds, 0.1 GB per second
truck = 8 * 3600  # eight hours, whatever's inside

# The truck carries a lot, but the first byte takes hours.
print("cable:", round(cable, 2), "s")
print("truck:", truck, "s")
print("faster:", "cable" if cable < truck else "truck")`,
        'Send just `0.001` GB.',
        'gb = 5000 ~> gb = 0.001',
        'faster: cable',
      ),
    ),
    hands(
      'Twelve MB per second',
      'Each transfer moves the same amount. You decide how many are finished within a second.',
      lab('Reach exactly twelve MB per second.'),
    ),
  ],
  504: [
    hands(
      'The bell isn’t for you',
      'The interruption hits whoever is running at the moment. The kernel then looks up who has been waiting for this block.',
      python(
        `running = "cy"
waiting = {4: "ann", 9: "ben"}  # block: who needs it
ready = []

done = 4  # the block that the disk reports, try 9

print("interrupted:", running)
# Cy has nothing to do with it and goes on afterward.
ready.append(waiting.pop(done))
print("wakes up:", ready[0])
print("goes on:", running)
print("still waiting:", waiting)`,
        'Let block `9` be ready.',
        'done = 4 ~> done = 9',
        'wakes up: ben',
      ),
    ),
    hands(
      'Awake, but not running yet',
      'After the bell, the sleeper is only ready. Whether it gets the core at once depends on who else is in line.',
      js(
        `const ready = { video: 5, backup: 1 }
const steps = ['the disk rings', 'the kernel looks up who waits']

const priority = { reader: 3 } // try 9
ready.reader = priority.reader
steps.push('the reader is ready')

// Now the scheduler decides, as it always does.
const order = Object.keys(ready).sort((a, b) => ready[b] - ready[a])
steps.push(order[0] + ' gets the core')
console.log(steps.join('\\n'))
console.log('order:', order.join(', '))`,
        'Make the reader more important: priority `9`.',
        'reader: 3 ~> reader: 9',
        'order: reader, video, backup',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
