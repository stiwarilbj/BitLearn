import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  1626: [
    hands(
      'Five programs in a basement',
      'Owlbook has bought a small card company. Its five programs run in a basement, and the lease ends in 40 working days. At the moment, the plan is to move everything exactly as it is.',
      sim(
        'sevenways',
        {},
        'Empty the basement in at most 40 days, for at most $600 a month, without anything standing still.',
        'days<=40 month<=600 bad=0',
      ),
    ),
    hands(
      'Three questions, one suggestion',
      'With two hundred programs, you can’t think about each one for a day. This one asks three simple questions and suggests a way. It’s a start, not a verdict.',
      python(
        `programs = [   # name, days since last use, ordinary?, bolted down?
    ("fax", 2500, False, False),
    ("payroll", 3, True, False),
    ("cutter", 0, False, True),
    ("card shop", 0, False, False),
]
quiet_after = 5000        # days, try 365

for name, unused, ordinary, bolted in programs:
    if unused > quiet_after: way = "turn it off"
    elif bolted:             way = "leave it there"
    elif ordinary:           way = "use a service instead"
    else:                    way = "move it"
    print(name + ":", way)`,
        'A program counts as forgotten after one year: `365` days.',
        'quiet_after = 5000        # ~> quiet_after = 365         #',
        'fax: turn it off\npayroll: use a service instead',
      ),
      'The cheapest move is the one that doesn’t take place. That’s why this question comes first.',
    ),
  ],
  1627: [
    hands(
      'Truck against line',
      'All of the card company’s photos have to move. Half a terabyte of new ones comes in every day, even while the old ones are on the road. Which way gets everything there, and how long does the shop have to close?',
      sim(
        'truck',
        {},
        'Move at least 200 TB within 16 days, close for an hour at most, and spend no more than $1,500.',
        'tb>=200 days<=16 pause<=1 fits=1 cost<=1500',
      ),
    ),
    hands(
      'How long does the line take?',
      'It’s a small calculation that saves you from big promises. Bytes become bits, and a fifth of the line is always lost on the way.',
      js(
        `const terabytes = 5            // try 200
const megabitsPerSecond = 500
const reallyUsable = 0.8

const megabits = terabytes * 8 * 1000 * 1000
const seconds = megabits / (megabitsPerSecond * reallyUsable)
const days = seconds / 60 / 60 / 24

console.log(days.toFixed(1), "days through the line")
console.log(days > 14 ? "order the truck" : "just start")`,
        'Send `200` terabytes instead of 5.',
        'const terabytes = 5            // ~> const terabytes = 200          //',
        '46.3 days through the line\norder the truck',
      ),
      'Do this before anybody says “we’ll copy it over the weekend”. Five terabytes, sure. Two hundred, never.',
    ),
  ],
  1628: [
    hands(
      'A database in the basement',
      'The shop is already in the cloud, and its database is still in the basement. For each page, the shop asks a lot of questions, one after another. And somewhere on the way, there’s a construction site.',
      sim(
        'halfhalf',
        {},
        'A page takes at most 300 ms and costs at most $100 a month, even when the excavator has cut the line.',
        'page<=300 cost<=100 survives=1',
      ),
    ),
    hands(
      'Ask once instead of forty times',
      'The shop needs the titles of 40 books. So far, it asks for each one separately and waits for the answer every time. The trip takes 26 milliseconds.',
      js(
        `const trip = 26                  // ms there and back
const books = Array.from({ length: 40 }, (_, i) => i + 1)
const oneByOne = true            // try false

let waited = 0
if (oneByOne) {
  for (const book of books) waited += trip   // "book 1?"
} else {
  waited += trip                 // "books 1 to 40, please"
}
console.log("titles:", books.length)
console.log("waited:", waited, "ms")`,
        'Ask for all titles at once: `false`.',
        'const oneByOne = true            // ~> const oneByOne = false           //',
        'titles: 40\nwaited: 26 ms',
      ),
      'In the same house, nobody ever noticed these 40 trips. They took half a millisecond each. Distance makes habits visible.',
    ),
  ],
  1629: [
    hands(
      'How tightly are you tied?',
      'For each part, there’s a special service that takes nearly all the work off your hands, and an ordinary one that exists everywhere. In between, there’s an adapter. Find a mix you can live with, and that you can get out of.',
      sim(
        'twoclouds',
        {},
        'Leaving takes at most 100 days, and looking after it all takes at most 3.5 days a month.',
        'exit<=100 care<=3.5',
      ),
    ),
    hands(
      'One line instead of a hundred',
      'Two clouds have different names for the same thing. The shop doesn’t know any of them, it only knows `send`. The adapters below translate.',
      js(
        `const cloudA = { putMessage: m => "A got: " + m.body }
const cloudB = { publish: text => "B got: " + text }

const adapterA = { send: text => cloudA.putMessage({ body: text }) }
const adapterB = { send: text => cloudB.publish(text) }

const letters = adapterA         // try adapterB

// The shop, in a hundred places:
console.log(letters.send("print book 7"))
console.log(letters.send("print book 8"))`,
        'Move to the other cloud: `adapterB`.',
        'const letters = adapterA         // ~> const letters = adapterB         //',
        'B got: print book 7\nB got: print book 8',
      ),
      'You move with a single word. But the adapter only knows what both clouds can do. If you want something that only one of them has, you have to look past it, and then you’re tied again.',
    ),
  ],
  1630: [
    hands(
      'The knife can’t wait',
      'A camera looks at the paper cutter, 25 pictures a second. Three jobs depend on it. Decide where each one is done: in the camera itself, in a small box next to it, or in the cloud.',
      sim('edgeof', {}, 'All three jobs work, even with the internet unplugged.', 'ok=3 cut=1'),
    ),
    hands(
      'Only send what’s unclear',
      'The box in the workshop says for each page how sure it is. Clear cases are decided on the spot. The rest go to the cloud, where somebody takes a closer look.',
      python(
        `sure = [0.99, 0.97, 0.52, 0.98, 0.99, 0.61, 0.96, 0.99]
send_below = 1.0          # try 0.8

sent = 0
for page, how_sure in enumerate(sure, 1):
    if how_sure < send_below:
        sent += 1
        print("page", page, "goes to the cloud")

megabits = 100 * sent / len(sure)
print(sent, "of", len(sure), "sent,", megabits, "Mbit/s")`,
        'Only send pages below `0.8`.',
        'send_below = 1.0          # ~> send_below = 0.8          #',
        'page 3 goes to the cloud\npage 6 goes to the cloud\n2 of 8 sent, 25.0 Mbit/s',
      ),
      'The cloud gets fewer pictures, but better ones: those from which something can be learned. The others only say what everybody already knew.',
    ),
  ],
  1631: [
    hands(
      'Find a clean hour',
      'All covers are to be computed again, which takes seven hours and 40 kilowatts. The columns show how dirty the electricity will be in the next 36 hours. The covers have to be done by midnight tomorrow.',
      sim(
        'sunny',
        {},
        'At most 20 kg of CO₂ and at most $40, on time and in Europe.',
        'kg<=20 cost<=40 ok=1',
      ),
    ),
    hands(
      'Let the program pick the hour',
      'One number for each hour from 4 am: grams of CO₂ per kilowatt-hour. The job takes three hours in a row. The program adds up what it would cause.',
      python(
        `air = [370, 370, 370, 315, 263, 217, 181, 155, 142, 142, 157]
hours = 3

def grams(start):
    return sum(air[start:start + hours])

starts = range(len(air) - hours + 1)
best = min(starts, key=grams)

start = 0                 # try best
print("start with column", start)
print("CO2:", grams(start) * 40 / 1000, "kg")`,
        'Start at the best moment: `start = best`.',
        'start = 0                 # ~> start = best              #',
        'start with column 7\nCO2: 17.56 kg',
      ),
      'It’s the same program and the same result, just later. Anything that runs at night only because it’s always run at night is worth a look.',
    ),
  ],
  1632: [
    hands(
      'The best week of the year',
      'It’s December. Half of the visitors are in Vienna, a third in New York, the rest in Sydney. Twelve machines have something to do. Set up two cities, and then turn off the main one.',
      sim(
        'december',
        {},
        'After the outage, everybody gets in within 5 minutes and waits at most 300 ms on average. December costs at most $5,500.',
        'out=1 turned=0 back<=5 ms<=300 cost<=5500',
      ),
    ),
    hands(
      'What does an outage feel like?',
      'Before you build it, you can calculate it. For each page, there are two trips and 80 milliseconds of work. As long as both cities are alive, everybody goes to the closer one.',
      python(
        `trips = {   # ms to Frankfurt, ms to Virginia, share of visitors
    "Vienna":   (15, 105, 0.50),
    "New York": (90, 12, 0.35),
    "Sydney":   (285, 205, 0.15),
}
frankfurt_alive = True         # try False
average = 0
for town, (frankfurt, virginia, share) in trips.items():
    way = virginia
    if frankfurt_alive:
        way = min(frankfurt, virginia)
    page = 2 * way + 80
    average += page * share
    print(town, page, "ms")
print("average:", round(average), "ms")`,
        'Turn off Frankfurt: `False`.',
        'frankfurt_alive = True         # ~> frankfurt_alive = False        #',
        'Vienna 290 ms\nNew York 104 ms\nSydney 490 ms\naverage: 255 ms',
      ),
      'A whole city fails, and it costs Eva 180 milliseconds. You can say that beforehand, with twenty lines and no outage. Then you turn it off for real, one Tuesday morning, and see whether you were right.',
    ),
  ],
} as Record<number, [Page, Page]>
