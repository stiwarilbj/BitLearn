import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1557: [
    hands(
      'Buy some, rent the rest',
      'Owlbook prints photo books, and most people order in the evening. A machine you own costs $1.20 a day, busy or bored. A rented one costs 10 cents an hour. Decide how many to buy.',
      sim('rentbuy', {}, 'Find the cheapest mix for the evening shop.', 'evening=1 cost<=9.61'),
    ),
    hands(
      'Three jobs, two prices',
      'Owlbook has three machines with very different days: the shop never sleeps, the reports take two hours, and the test system runs while people work.',
      python(
        `# Hours a day that each machine is really needed
needed = {"shop": 24, "reports": 2, "tests": 14}
own_a_day = 1.20
rent_an_hour = 0.10   # try 0.04

for name, hours in needed.items():
    rented = hours * rent_an_hour
    choice = "rent" if rented < own_a_day else "buy"
    print(name, "->", choice, round(min(rented, own_a_day), 2))`,
        'Renting gets cheaper every few years. Set the price of an hour to `0.04`.',
        'rent_an_hour = 0.10 ~> rent_an_hour = 0.04',
        'shop -> rent 0.96',
      ),
      'At 10 cents, buying pays off from 12 hours a day. At 4 cents, it never does.',
    ),
  ],
  1558: [
    hands(
      'Ten guests, three hosts',
      'Ten machines have been ordered, each with its cores and its memory. A host has 16 cores and 64 GB. Pick up a guest at the top, and put it into a host with room for both.',
      sim('hosts', {}, 'Get all ten into three hosts.', 'placed=10'),
    ),
    hands(
      'The big ones first',
      'This program takes guests in the order in which they call. Each one goes to the first host with enough free cores, and if there’s none, a new host is switched on.',
      python(
        `guests = [10, 4, 3, 4, 6, 6, 6, 5]    # cores each one needs
# try guests.sort(reverse=True) in this line

hosts = []
for cores in guests:
    for host in hosts:
        if sum(host) + cores <= 16:
            host.append(cores)
            break
    else:
        hosts.append([cores])       # a new host

print(len(hosts), "hosts:", hosts)`,
        'Let the big ones choose first: sort the list from large to small.',
        '# try guests.sort(reverse=True) in this line ~> guests.sort(reverse=True)',
        '3 hosts',
      ),
      'The small ones fill the gaps that the big ones leave. It’s the same with moving boxes and a trunk.',
    ),
  ],
  1559: [
    hands(
      'Three programs, one budget',
      'Right now, each program sits in a machine with 16 cores. Go through them one by one. Both bars should be long, but not beyond the mark at 80%.',
      sim(
        'sizes',
        {},
        'Bring the bill below $960 a month, with air to breathe in all three.',
        'month<=960 tight=0',
      ),
    ),
    hands(
      'Let the menu sort itself',
      'Nobody reads a menu with hundreds of machines from top to bottom. Say what you need, and sort by price.',
      sql(
        `SELECT name, cores, gb, dollars
FROM   menu
WHERE  cores >= 4
  AND  gb >= 8          -- try 32
ORDER  BY dollars
LIMIT  3;`,
        'The database needs `32` GB of memory. Which machine is the cheapest now?',
        'gb >= 8 ~> gb >= 32',
        'dollars\nElephant 4 | 4 | 32 | 193',
        'menu(name, cores, gb, dollars): Thinker 4, 4, 8, 126; All-rounder 4, 4, 16, 146; Elephant 4, 4, 32, 193; Thinker 8, 8, 16, 251; All-rounder 8, 8, 32, 292; Elephant 8, 8, 64, 385; Thinker 16, 16, 32, 502',
      ),
      'Four cores are enough in both cases. The memory decides which machine it’ll be.',
    ),
  ],
  1560: [
    hands(
      'Three hours of work on a small machine',
      'Every day, 3 hours of pictures have to be made smaller. The machine for $14 may use a fifth of a core all the time, and saves up what it doesn’t use. It starts with half an hour in the bank.',
      sim(
        'credits',
        {},
        'Do all 3 hours on the Small machine, today and at full speed.',
        'small=1 work>=180 slowed=0 done=1',
      ),
    ),
    hands(
      'An hour of saving, a minute of running',
      'The machine earns 12 minutes of a full core each hour. The list says how many minutes the shop would like to use, hour by hour.',
      python(
        `wanted = [3, 3, 60, 60, 3, 3]   # try the 60s at the end
saved, earns = 20, 12

for hour, minutes in enumerate(wanted):
    saved += earns
    used = min(minutes, saved)
    saved -= used
    note = "" if used == minutes else "  slowed down!"
    print(hour, "used", used, "saved", saved, note)`,
        'Move the two busy hours to the end of the list, so that it can save up first.',
        'wanted = [3, 3, 60, 60, 3, 3] ~> wanted = [3, 3, 3, 3, 60, 60]',
        '4 used 60 saved 8',
      ),
      'It helps, and it isn’t enough for two full hours. With this machine, you either wait longer or take a bigger one.',
    ),
  ],
  1561: [
    hands(
      'Get dressed before you wake up',
      'A new machine takes almost five minutes to get ready, and people are standing in line. Move chores from the start into the [[image]]. Not everything belongs in there.',
      sim(
        'baked',
        {},
        'Be ready within a minute, without a secret in the image and with updates that are a week old at most.',
        'ready<=60 leaked=0 stale<=7',
      ),
    ),
    hands(
      'Who am I today?',
      'The same image wakes up in the test and in the real shop. So the first thing it does is ask: who am I here? In every large cloud, there’s an address that only the machine itself can reach.',
      shell(
        `# This script runs once, when the machine wakes up.
role=$(curl -s https://whoami.example/test)   # try /real
echo "Hello, I am: $role"

mkdir -p shop
echo "database=$role-db.example" > shop/settings
cat shop/settings`,
        'Start the same image in the real shop: ask at `/real`.',
        'whoami.example/test ~> whoami.example/real',
        'database=real-db.example',
        '@name whoami.example A 203.0.113.9 300\n@web https://whoami.example/test 200 test\n@web https://whoami.example/real 200 real',
      ),
      'One image for everything, and a short script for what differs. That’s easier to test than two images.',
    ),
  ],
  1562: [
    hands(
      'Three things, three disks',
      'At the moment, everything is on the disk in the machine. That’s fast and free. Choose better places, and then press the buttons below, one after another.',
      sim(
        'survive',
        {},
        'Delete the machine without losing anything important, for at most $7 a month.',
        'gone=1 lost=0 stuck=0 month<=7',
      ),
    ),
    hands(
      'The morning after',
      'This little machine has two disks. One is inside, and the other hangs on the network. In the evening, it’s stopped to save money.',
      js(
        `const network = {}                 // stays when the machine goes
let machine = { inside: {} }

const save = (name, text) => {
  machine.inside[name] = text      // try: network[name] = text
}
save("order 81", "two photo books")

machine = null                     // 8 pm: stop
machine = { inside: {} }           // 8 am: start, somewhere else

const found = { ...machine.inside, ...network }
console.log(found["order 81"] ?? "Which order?")`,
        'Save the order on the network disk.',
        'machine.inside[name] = text      // try: network[name] = text ~> network[name] = text',
        'two photo books',
      ),
      'After a stop, you get a machine of the same kind. It doesn’t have to be the same machine.',
    ),
  ],
  1563: [
    hands(
      'A year with seven surprises',
      'Choose how much you rent. The landlord then does the blue duties, and the yellow ones are yours. Press them to do them. Below, you see what happens within a year.',
      sim(
        'whose',
        {},
        'Get through the year unhurt with at most three duties, and still run a program of your own.',
        'hit=0 duties<=3 own=1',
      ),
    ),
    hands(
      'What’s on your list?',
      'Owlbook uses three services. A second table knows who’s in charge of what. Together, they give you the list of chores that nobody else will do.',
      sql(
        `SELECT duties.duty, services.name AS service
FROM   services
JOIN   duties ON duties.kind = services.kind
WHERE  duties.who = 'you'
  AND  services.kind = 'machine'   -- try 'managed'
ORDER  BY duty;`,
        'The database runs as a managed service. Ask for `managed` instead of `machine`.',
        "services.kind = 'machine' ~> services.kind = 'managed'",
        '/^duty \\| service\\naccess \\| Order database\\ndata \\| Order database$/',
        'services(name, kind): Shop, machine; Order database, managed\nduties(kind, duty, who): machine, hardware, landlord; machine, system updates, you; machine, language updates, you; machine, backups, you; machine, access, you; machine, data, you; managed, hardware, landlord; managed, system updates, landlord; managed, backups, landlord; managed, access, you; managed, data, you',
      ),
      'Two lines are left, and they stay on the list whatever you rent.',
    ),
  ],
  1564: [
    hands(
      'Move while people are ordering',
      '48,000 orders are in the closet, and two more come in each minute. Copying takes a while. Press the steps in any order you like, and watch the two counters.',
      sim(
        'movein',
        {},
        'Move without losing a single order, and close the shop for 5 minutes at most.',
        'moved=1 lost=0 away<=5 off=1',
      ),
    ),
    hands(
      'Copy, and copy again',
      'While you copy, new orders come in. So you copy those too, and during that time even newer ones arrive. Does that ever end?',
      python(
        `missing = 48000        # orders that aren't in the cloud yet
new_a_minute = 2
copied_a_minute = 100
rounds = 1             # try 3

for number in range(1, rounds + 1):
    minutes = missing / copied_a_minute
    missing = round(new_a_minute * minutes)
    print("round", number, "takes", round(minutes, 1), "min")

print("still missing:", missing)`,
        'Copy in `3` rounds. How many orders are missing before the last one?',
        'rounds = 1 ~> rounds = 3',
        'round 3 takes 0.2 min\nstill missing: 0',
      ),
      'Each round is 50 times shorter than the one before. For the last few seconds, you close the shop.',
    ),
  ],
} as Record<number, [Page, Page]>
