import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  1565: [
    hands(
      'Turn off a light',
      'Owlbook has 900 visitors a second, and one machine can take 100 of them. Decide how many houses you use and how many machines stand in each. Then turn off a light.',
      sim(
        'threehouses',
        {},
        'Lose a whole house without turning anybody away, with 15 machines at most.',
        'dark>=1 lit>=1 refused=0 machines<=15',
      ),
    ),
    hands(
      'What does safety cost?',
      'Nine machines carry the normal load. This program works out how many you need so that any one house may go dark.',
      python(
        `needed = 9             # machines on a normal day
houses = 2             # try 4

# The other houses have to carry everything.
left = houses - 1
per_house = -(-needed // left)     # rounded up
total = per_house * houses

print(per_house, "in each house,", total, "in total")
print("spare:", total - needed, "machines")`,
        'Spread them over `4` houses instead of 2.',
        'houses = 2 ~> houses = 4',
        '3 in each house, 12 in total',
      ),
      'From nine spare machines down to three. The more houses there are, the smaller the part that can go missing.',
    ),
  ],
  1566: [
    hands(
      'Put your finger on the map',
      'Owlbook wants its machines in one city. Tap a square on the map, and look at the way, the price and the exhaust. The prices and grams are made up for this lesson, and their order is realistic.',
      sim(
        'whichcity',
        {},
        'The customers live around Vienna. Find a city within the European Union that’s quick, clean and at most 5% dearer than Washington.',
        'vienna=1 eu=1 ms<=40 grams<=100 price<=105',
      ),
    ),
    hands(
      'Points for every city',
      'Four people, four opinions. One wants it fast, one wants it cheap, one wants it clean. Give each wish a weight, and let the numbers argue.',
      python(
        `# milliseconds to Vienna, price in %, grams of CO2
cities = {"Frankfurt": (12, 115, 340), "Stockholm": (22, 104, 25),
          "Washington": (110, 100, 370), "Montreal": (100, 107, 30)}

speed, price, clean = 9, 1, 0      # try 2, 1, 1

def pain(city):
    ms, cost, grams = cities[city]
    return speed * ms + price * cost + clean * grams

for city in sorted(cities, key=pain):
    print(city, pain(city))`,
        'So far, only speed counts. Set the weights to `2, 1, 1`.',
        'speed, price, clean = 9, 1, 0 ~> speed, price, clean = 2, 1, 1',
        '/^Stockholm 173/',
      ),
      'The weights are the real decision. The program only makes sure that everybody sees them.',
    ),
  ],
  1567: [
    hands(
      'Find what’s only in house A',
      'All five parts of the shop are in house A. For some extra money, each of them can reach further. The statistics are nice to have, and nobody needs them for an order.',
      sim(
        'scopes',
        {},
        'Turn off house A. The shop should stay open for at most $300 a month.',
        'dark=1 open=1 month<=300',
      ),
    ),
    hands(
      'A list that finds the weak spot',
      'Each part knows the houses it runs in. The program turns off one house after another and looks for parts that have nowhere left to go.',
      js(
        `const parts = {
  machines: ["a", "b", "c"],
  photos: ["a", "b", "c"],
  database: ["a"],            // try ["a", "b"]
}

for (const dark of ["a", "b", "c"]) {
  const gone = Object.keys(parts).filter((name) =>
    parts[name].every((house) => house === dark))
  console.log("house", dark, "dark:", gone.join(", ") || "all fine")
}`,
        'Give the database a double in house `b`.',
        'database: ["a"],            // try ["a", "b"] ~> database: ["a", "b"],',
        'house a dark: all fine',
      ),
      'With real services, the list is longer, and the program is just as short. It’s worth running it once a week.',
    ),
  ],
  1568: [
    hands(
      'A copy in another city',
      'Now the whole city may go dark. Choose what’s waiting in the second one. The bars show what has to happen until people can order again.',
      sim(
        'standby',
        {},
        'Be open again within 30 minutes, lose at most a minute of orders, and pay no more than $400 a month.',
        'down<=30 lost<=1 month<=400',
      ),
    ),
    hands(
      'Add up the minutes',
      'Behind the bars is a simple sum. Each step takes its time, and what’s already done doesn’t count.',
      python(
        `minutes = {"notice": 5, "decide": 5, "build machines": 40,
           "load the data": 90, "turn the sign": 5}

ready = []    # try ["load the data"]

total = 0
for step, time in minutes.items():
    if step not in ready:
        total += time
        print(step, time)
print("closed for", total, "minutes")`,
        'Keep a fresh copy of the data in the second city: put `"load the data"` into the list.',
        'ready = []    # try ["load the data"] ~> ready = ["load the data"]',
        'closed for 55 minutes',
      ),
      'The longest bar is worth your money first. After that, look at “build machines”.',
    ),
  ],
  1569: [
    hands(
      'A hundred visitors at a dark door',
      'The old city went dark two minutes ago. A program checks the shop and turns the sign. The visitors, meanwhile, remember the old address. Once in a hundred times, a check fails for no reason.',
      sim(
        'switchover',
        {},
        'Bring 95 of 100 visitors to the new city within 2 minutes, with less than one false alarm a month.',
        'most<=120 alarms<1',
      ),
    ),
    hands(
      'Everybody looks at a different time',
      'Five visitors looked up the address in the last few minutes, each at a different moment. Now the sign is turned. When does each of them look again?',
      js(
        `const remember = 300      // seconds, try 30
const looked = { Eva: -20, Ben: -280, Mina: -150, Theo: -5, Ada: -90 }

// The sign is turned at second 0.
let last = 0
for (const [name, when] of Object.entries(looked)) {
  let next = when
  while (next < 0) next += remember     // looks again and again
  console.log(name, "arrives after", next, "s")
  last = Math.max(last, next)
}
console.log("The last one:", last, "s")`,
        'Let them remember the address for only `30` seconds.',
        'const remember = 300 ~> const remember = 30',
        'The last one: 25 s',
      ),
      'You have to choose the short time before you need it. Afterward, it’s too late: they already know the old one.',
    ),
  ],
  1570: [
    hands(
      'Follow one order',
      'Eva Novak lives in Vienna and orders a photo book. Her name should stay in the European Union. Look where it turns up, move the stops, or send a number instead of a name.',
      sim(
        'stayhome',
        {},
        'No name leaves Europe, every stop can still do its work, and the backup isn’t in the same city as the database.',
        'leaks=0 broken=0 apart=1',
      ),
    ),
    hands(
      'What’s in the error message?',
      'When something goes wrong, the program writes down everything it knows. The message goes to a service on another continent.',
      js(
        `const order = { id: 81, name: "Eva Novak", city: "Vienna", books: 2 }

const report = (problem, order) => {
  const { ...rest } = order      // try { name, city, ...rest }
  console.log("sent abroad:", problem, JSON.stringify(rest))
}

report("printer is out of paper", order)`,
        'Take `name` and `city` out before the message is sent.',
        'const { ...rest } = order      // try { name, city, ...rest } ~> const { name, city, ...rest } = order',
        'sent abroad: printer is out of paper {"id":81,"books":2}',
      ),
      'The number is enough to find the order. Whoever needs the name can look it up at home.',
    ),
  ],
  1571: [
    hands(
      'Count what crosses the street',
      'Each page of the shop asks the cart 30 times and the database 10 times, and it doesn’t care in which house the answer is written. Every gigabyte across the street costs 2 cents here.',
      sim(
        'chatty',
        {},
        'Stay in three houses, and bring the bill for the chat down to $100 a month.',
        'houses=3 cost<=100',
      ),
    ),
    hands(
      'A cent isn’t much',
      'Two cents for a gigabyte sound like nothing. Multiply it by a busy month.',
      python(
        `pages_a_day = 2_000_000
calls = 30                 # for each page
kilobytes = 40             # for each call
cents_per_gb = 2
at_home = 0.33             # try 1.0

gb = pages_a_day * 30 * calls * kilobytes / 1_000_000
crossing = gb * (1 - at_home)
print(round(gb / 1000), "TB in total")
print(round(crossing / 1000), "TB cross the street")
print("for", round(crossing * cents_per_gb / 100), "dollars a month")`,
        'With three houses, a third of the calls stay at home by chance. Let all of them stay at home: `1.0`.',
        'at_home = 0.33 ~> at_home = 1.0',
        '0 TB cross the street\nfor 0 dollars a month',
      ),
      'The calls haven’t become fewer. They only take a shorter way, and they’re faster, too.',
    ),
  ],
  1572: [
    hands(
      'Twenty outages and one rule',
      'The provider’s city is dark, and nobody knows for how long. Waiting costs $200 a minute, and moving costs $9,000. Find a good rule for twenty outages. After that, play one without knowing the end.',
      sim(
        'quietcity',
        {},
        'Find a waiting time that costs at most $6,600 per outage on average.',
        'mean<=6600 outages>=20',
      ),
    ),
    hands(
      'Never more than twice as much',
      'There’s an old trick for decisions without a view of the future: wait until waiting has cost as much as moving. The program compares that with somebody who knows the end.',
      python(
        `a_minute, moving = 200, 9000
wait_until = 0          # try moving / a_minute

worst = 0
for length in range(1, 601):
    if length <= wait_until:
        paid = length * a_minute
    else:
        paid = wait_until * a_minute + moving
    best = min(length * a_minute, moving)
    worst = max(worst, paid / best)
print("in the worst case", round(worst, 1), "times too much")`,
        'Set the waiting time to `moving / a_minute`. That’s 45 minutes.',
        'wait_until = 0          # try moving / a_minute ~> wait_until = moving / a_minute',
        'in the worst case 2.0 times too much',
      ),
      'If you always move at once, a one-minute hiccup costs 45 times too much. With the rule, it’s never more than twice as much, however long the outage is.',
    ),
  ],
} as Record<number, [Page, Page]>
