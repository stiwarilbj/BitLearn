import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1401: [
    hands(
      'Where did my book go?',
      'Add things to your basket. Every click goes to the next server. Then try the other two places, and break a server.',
      sim(
        'basket',
        {},
        'Put in at least 4 things with all three servers, break one, and don’t lose anything.',
        'put>=4 lost<=0 used>=3 killed>=1',
      ),
      'With a shared store or a note in the browser, a broken server is nobody’s problem. That’s the whole trick.',
    ),
    hands(
      'The haunted basket as a program',
      'Two servers take turns, and each writes into its own dictionary. Give them one that they share.',
      python(
        `store = {}

def server(name, memory, item):
    memory.setdefault("basket", []).append(item)
    print(name, "shows", memory["basket"])

memory_a = {}      # try store
memory_b = {}      # try store

server("A", memory_a, "book")
server("B", memory_b, "lamp")
server("A", memory_a, "tea")`,
        'Let both servers use the same `store`.',
        'memory_a = {} ~> memory_a = store\nmemory_b = {} ~> memory_b = store',
        "A shows ['book', 'lamp', 'tea']",
      ),
      'The function didn’t change at all. Only the place where it remembers things did.',
    ),
  ],
  1402: [
    hands(
      'Stand at the door',
      'Press “Play” and watch the lines with each of the four rules. Then make server 3 slow.',
      sim(
        'dealer',
        {},
        'With a slow server 3, keep every line at 4 jobs or fewer for 40 steps, with at most 2 questions per job.',
        'worst<=4 steps>=40 lame>=1 asks<=2',
      ),
      'Asking two servers is enough, because the slow one nearly always loses the comparison.',
    ),
    hands(
      'Teach the balancer to look',
      'Some jobs take 1 second, and some take 9. The balancer takes turns and never looks up.',
      python(
        `jobs = [9, 1, 1, 9, 1, 1, 9, 1, 1]
servers = [0, 0, 0]     # seconds of work waiting

def take_turns(number):
    return number % 3

def shortest_line(number):
    return servers.index(min(servers))

for number, seconds in enumerate(jobs):
    chosen = take_turns(number)   # try shortest_line(number)
    servers[chosen] += seconds

print("work per server:", servers)
print("the last job is done after", max(servers), "seconds")`,
        'Let the balancer choose the shortest line.',
        'chosen = take_turns(number) ~> chosen = shortest_line(number)',
        'the last job is done after 12 seconds',
      ),
      'Taking turns gave all three big jobs to the same server. Nobody was unfair. Nobody looked, either.',
    ),
  ],
  1403: [
    hands(
      'Add a server, count the arrows',
      'Each dot is a guest, and the color shows the table. An arrow means that this guest had to move.',
      sim(
        'sticky',
        {},
        'Go from 4 to 5 servers so that at most 15 of the 48 guests move.',
        'moved<=15 tables>=5 before=4',
      ),
      'A few still move, and they have to. After all, the new server should get some guests as well.',
    ),
    hands(
      'The highest bid wins',
      'Every server makes a bid for the guest. The program counts who has to move when a fifth server arrives.',
      js(
        `// scramble() turns a name into a big number
const rest = (guest, servers) => scramble(guest) % servers
const highestBid = (guest, servers) => {
  const bids = []
  for (let s = 0; s < servers; s++) bids.push(scramble(s + guest))
  return bids.indexOf(Math.max(...bids))
}
const rule = rest   // try highestBid

let moved = 0
for (let i = 0; i < 1000; i++) {
  if (rule('guest' + i, 4) !== rule('guest' + i, 5)) moved++
}
console.log(moved, 'of 1000 guests have to move')`,
        'Use the rule `highestBid`.',
        'const rule = rest ~> const rule = highestBid',
        '/^(1[5-9]|2[0-4])\\d of 1000/',
        `const scramble = (text) => {
  let n = 2166136261
  for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619)
  n = Math.imul(n ^ (n >>> 15), 2246822507)
  return (n ^ (n >>> 13)) >>> 0
}`,
      ),
      'Ideal would be 200 of 1,000: a fifth of the guests for the fifth server.',
    ),
  ],
  1404: [
    hands(
      'Write the rule for a day',
      'The red line is what people want, and the purple area is what your servers can do. Red stripes mean trouble.',
      sim(
        'staffing',
        {},
        'Never have too few servers, and pay for at most 180 server hours.',
        'late<=0 hours<=180',
      ),
      'There are two ways out: servers that start quickly, or a rule that knows the calendar.',
    ),
    hands(
      'How many do we need?',
      'This is the formula that Kubernetes and most clouds use. It compares how busy it is with how busy it should be.',
      python(
        `import math

servers = 4
aim = 60               # percent
busiest_allowed = 6    # upper limit, try 20

for busy in [60, 95, 90, 85, 30]:
    wanted = math.ceil(servers * busy / aim)
    wanted = min(wanted, busiest_allowed)
    print(busy, "% busy:", servers, "->", wanted, "servers")
    servers = wanted`,
        'Raise the limit to `20`, and see how far it climbs.',
        'busiest_allowed = 6 ~> busiest_allowed = 20',
        '85 % busy: 11 -> 16 servers',
      ),
      'With the limit at 6, it stayed at 90% and couldn’t do anything about it. Limits protect your wallet, not your visitors.',
    ),
  ],
  1405: [
    hands(
      'Eighteen visits in an hour',
      'Red dots had to wait for a start. Keep programs longer, or have one that’s always awake.',
      sim(
        'coldstart',
        {},
        'At most 2 cold starts, with no more than 75 minutes in memory.',
        'cold<=2 minutes<=75',
      ),
      'One that’s always awake beats a long sleep. The two cold starts left come from people who arrive at the same time.',
    ),
    hands(
      'Prepare once, not every time',
      'Connecting to the database takes 300 ms. Where you put this line decides who pays for it.',
      python(
        `connection = None
keep = False      # try True

def handle(visitor):
    global connection
    took = 20
    if connection is None:
        connection = "open"
        took += 300          # connect to the database
    print(visitor, "waited", took, "ms")
    if not keep:
        connection = None

for visitor in ["Ana", "Ben", "Cleo", "Dan"]:
    handle(visitor)`,
        'Keep the connection for the next visitor.',
        'keep = False ~> keep = True',
        'Dan waited 20 ms',
      ),
      'In real functions, that’s one line that moves up, out of the function. It’s the first thing to check.',
    ),
  ],
  1406: [
    hands(
      'Put it on the list',
      'At ten, 600 orders come in every minute, for five minutes. Move the slow work, and hire workers for it.',
      sim(
        'backlog',
        {},
        'Answer buyers within 100 ms, and have an empty list 10 minutes after ten.',
        'answer<=100 empty<=10',
      ),
      'You could hire enough workers for the peak, too. Then you’d pay for ten, and eight of them would be bored by 10:06.',
    ),
    hands(
      'Say thank you first',
      'Three buyers in a row. The shop does everything itself while they wait.',
      js(
        `const later = []
let clock = 0
const save = () => { clock += 80 }
const sendMail = () => { clock += 1900 }

function buy(name) {
  save()
  sendMail()          // try later.push(sendMail)
  console.log(name, 'sees "Thank you" at', clock, 'ms')
}
buy('Ana')
buy('Ben')
buy('Cleo')
for (const job of later) job()
console.log('everything is done at', clock, 'ms')`,
        'Put the mail on the list: `later.push(sendMail)`.',
        'sendMail()          // ~> later.push(sendMail)          //',
        'Cleo sees "Thank you" at 240 ms',
      ),
      'The work is the same, and so is the end. But Cleo is long gone by then, and happy.',
    ),
  ],
  1407: [
    hands(
      'Fill the bus',
      'Choose how many seats it has, and how long it waits at most. The database gives in when the bar crosses the mark.',
      sim(
        'bus',
        {},
        'At most 50 trips a second, and nobody waits longer than 30 ms.',
        'trips<=50 wait<=30',
      ),
      'From 1 to 10 seats, you save 90% of the trips. From 10 to 50, there’s not much left to save.',
    ),
    hands(
      'One trip for all rows',
      'Every trip costs 4 ms, and every row 0.2 ms. The program sends 1,000 rows.',
      python(
        `rows = list(range(1000))
seats = 1        # try 100

trips = 0
time = 0
while rows:
    bus = rows[:seats]
    rows = rows[seats:]
    trips += 1
    time += 4 + 0.2 * len(bus)

print(trips, "trips")
print(round(time), "ms")`,
        'Send `100` rows with each trip.',
        'seats = 1 ~> seats = 100',
        '240 ms',
      ),
      'Try 1,000 as well. It only gets a little faster, but if that trip fails, everything has to go again.',
    ),
  ],
  1408: [
    hands(
      'Live through the first 20 minutes',
      'Choose what you prepare tonight, and then let it be ten. Red is what people want, purple is what you can do.',
      sim(
        'saleday',
        {},
        'Be sold out by 10:12 with fewer than 500 errors, for at most $200.',
        'lost<500 end<=12 cost<=200 ran>=12',
      ),
      'Leave out any one of the four and watch what happens. Each of them holds up the others.',
    ),
    hands(
      'Who sold how much?',
      'After the sale, you look at the orders of each server. The query should show if the work was shared evenly.',
      sql(
        `-- How many orders did each server take?
SELECT server, COUNT(*) AS orders
FROM sales
-- try: WHERE minute >= 2
GROUP BY server
ORDER BY orders DESC;`,
        'Leave out the first two minutes: add `WHERE minute >= 2`.',
        '-- try: WHERE minute >= 2 ~> WHERE minute >= 2',
        '/B \\| 2\\n[AC] \\| 2/',
        'sales(id, minute, server): 1, 0, A; 2, 0, A; 3, 1, A; 4, 1, A; 5, 2, A; 6, 2, B; 7, 2, C; 8, 3, B; 9, 3, A; 10, 3, C',
      ),
      'Server A was the only one that was awake at ten. From minute 2 on, all three did the same amount.',
    ),
  ],
} as Record<number, [Page, Page]>
