import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1503: [
    hands(
      'Any one of them may burn',
      'The shop needs 12 servers on a Friday. Spread them out, find a home for the database, and set fire to each building.',
      sim(
        'zones',
        {},
        'Survive the loss of any building: enough servers for everyone, the database back within a minute, and no more than 18 servers.',
        'share>=1 wait<=1 servers<=18',
      ),
      'You’ve bought six servers that do nothing on most days. They’re the cheapest insurance in the house.',
    ),
    hands(
      'Two out of three',
      'Each building can still see some of the others. Whoever sees a majority, including itself, may carry on.',
      python(
        `buildings = ["A", "B"]           # try adding "C"
cut_off = "A"                    # the line to A is dead

majority = len(buildings) // 2 + 1

for me in buildings:
    seen = [b for b in buildings
            if b == me or cut_off not in (me, b)]
    if len(seen) >= majority:
        print(me, "sees", seen, "-> carries on")
    else:
        print(me, "sees", seen, "-> stays quiet")`,
        'With two buildings, both stay quiet, and the shop is closed. Add a third one, `"C"`.',
        'buildings = ["A", "B"]           # try adding "C" ~> buildings = ["A", "B", "C"]',
        '/A sees .* stays quiet\\nB sees .* carries on\\nC sees .* carries on/',
      ),
      'Try four buildings. The majority is three then, so a fourth one doesn’t let you lose any more than three do.',
    ),
  ],
  1504: [
    hands(
      'Three kinds of data, three nets',
      'The fire can break out at any hour. Choose for each kind of data how it’s protected, and keep an eye on the bill.',
      sim(
        'losing',
        {},
        'Lose no more than a minute of orders, have them back within 30 minutes, and spend $500 a month at most.',
        'gap<=1 back<=30 cost<=500',
      ),
      'Two of the three got the cheapest net there is, and nobody will ever miss anything.',
    ),
    hands(
      'What’s missing after the fire?',
      'The backup is from 2 am, and the fire broke out at 6 pm. This query finds the orders in between.',
      sql(
        `SELECT COUNT(*) AS missing, SUM(dollars) AS lost_dollars
FROM orders
WHERE at > '02:00' AND at < '18:00'   -- backup at 02:00? try 17:00`,
        'Four orders are gone. Suppose there’d been a copy every hour, the last one at 17:00.',
        "at > '02:00' ~> at > '17:00'",
        '/lost_dollars[^\\n]*\\n1 [^\\n]*40/',
        `orders(id, at, dollars): 1, 01:20, 80; 2, 09:15, 120; 3, 11:40, 40; 4, 16:05, 200; 5, 17:30, 40; 6, 18:20, 80`,
      ),
      'Order 5 is still gone. How close to the fire would the last copy have to be to save that one, too?',
    ),
  ],
  1505: [
    hands(
      'Rehearse it until it works',
      'The status page says OK. Try to bring the backup back, see where it gets stuck, fix that, and try again.',
      sim('restoring', {}, 'Bring the shop back in no more than 4 hours.', 'works>=1 hours<=4'),
      'Five traps, and not one of them could be seen from the outside. Only trying it brought them to light.',
    ),
    hands(
      'Is there anything in it?',
      'The folder holds the last copies. Look at the sizes, and find the ones that are empty.',
      shell(
        `ls backups

# How large is each one?
wc -c backups/*

# Now show only the empty ones: change -c to -size 0
find backups -name "*"`,
        'The last command lists everything. Have it search for empty files only: `-size 0`.',
        'find backups -name "*" ~> find backups -size 0',
        '/thursday\\.sql\\nbackups\\/wednesday/',
        `backups/monday.sql=INSERT INTO orders VALUES (1, 80)
backups/tuesday.sql=INSERT INTO orders VALUES (1, 80), (2, 120)
backups/wednesday.sql=
backups/thursday.sql=`,
      ),
      'Since Wednesday, there’s been nothing in them, and the job reported “done” each night. One line is enough to notice.',
    ),
  ],
  1506: [
    hands(
      'Pull five plugs',
      'Four of the five plugs hide a weak spot. Choose for how many people you pull them, and when.',
      sim(
        'chaos',
        {},
        'Pull all five plugs and find the four weak spots, with no more than 50 people feeling it.',
        'tried>=5 found>=4 hurt<=50',
      ),
      'Pull the same ones at night and for everyone, and more than 20,000 people would have been part of the experiment.',
    ),
    hands(
      'A very small monkey',
      'Five servers, and each round, one is turned off at random. Does the shop still answer?',
      python(
        `import random
random.seed(7)

servers = {"s1": True, "s2": True, "s3": True, "s4": True, "s5": True}
bring_back = False          # try True
answered = 0

for minute in range(1, 9):
    alive = [s for s in servers if servers[s]]
    if not alive:
        print("minute", minute, "- nobody's left")
        break
    victim = random.choice(alive)
    servers[victim] = False
    answered += 1
    print("minute", minute, "- off:", victim, "| left:", len(alive) - 1)
    if bring_back:
        servers[victim] = True      # a new one starts on its own

print("answered for", answered, "of 8 minutes")`,
        'The monkey wins after five minutes. Let a new server start each time: `True`.',
        'bring_back = False          # try True ~> bring_back = True',
        '/answered for 8 of 8 minutes/',
      ),
      'It’s not the number of servers that saves you. It’s that somebody replaces them, and that nobody has to do it by hand.',
    ),
  ],
  1507: [
    hands(
      'Calm down the call',
      'Twelve people, an outage, and everyone’s talking at once. Hand out roles, and see how many lines are left.',
      sim(
        'command',
        {},
        'With at least 10 people in the call, get it done within 30 minutes.',
        'people>=10 minutes<=30',
      ),
      'You haven’t added anyone. Three people repair less than before, and it’s over an hour sooner.',
    ),
    hands(
      'The timeline writes itself',
      'Each note has a time and a name. The program sorts them and works out the two numbers that everybody asks for.',
      python(
        `notes = [("7:31", "Kim", "took back release 214"),
         ("7:05", "alarm", "8 percent of purchases fail"),
         ("7:09", "Kim", "I'm leading. Lou: releases. Dev: customers"),
         ("7:12", "Lou", "restarted server 3, no effect"),
         ("7:36", "Lou", "failures back to 0.1 percent")]

def minutes(at):
    h, m = at.split(":")
    return int(h) * 60 + int(m)

# Sort the notes by time: remove the # in the next line
# notes.sort(key=lambda n: minutes(n[0]))

for at, who, what in notes:
    print(at, who + ":", what)

first, last = minutes(notes[0][0]), minutes(notes[-1][0])
print("over after", last - first, "minutes")`,
        'The notes are out of order, so the result is wrong, too. Remove the `#` in front of `notes.sort`.',
        '# notes.sort ~> notes.sort',
        '/^7:05 alarm[^]*over after 31 minutes/',
      ),
      '“Restarted server 3, no effect” seems pointless until someone wants to restart it for the third time.',
    ),
  ],
  1508: [
    hands(
      'A hundred tired evenings',
      'Lou has a warning in the file, and everything else is as before. Change what happens on the next tired evening.',
      sim(
        'nofault',
        {},
        'Let no more than 2 of 100 evenings end badly, keep hearing about near misses, and use 4 days at most.',
        'gone<=2 told>=10 days<=4',
      ),
      'The warning was the cheapest measure, and the only one that did harm.',
    ),
    hands(
      'Make it hard to do by accident',
      'The function deletes a database. At the moment, it does so right away, whichever window you’re in.',
      js(
        `const askForName = false      // try true

function remove(database, typed) {
  if (askForName && typed !== database) {
    return 'STOP: to delete it, type "' + database + '"'
  }
  return database + ' is gone'
}

// Lou thinks this is the window with the test database
console.log(remove('curtain-main', 'curtain-test'))

// And here, it really is
console.log(remove('curtain-test', 'curtain-test'))`,
        'Lou has just deleted the real shop. Ask for the name first: `true`.',
        'const askForName = false      // try true ~> const askForName = true',
        '/STOP[^\\n]*curtain-main[^]*curtain-test is gone/',
      ),
      'Lou would still have made the same mistake. This time, it would have been a funny story over lunch.',
    ),
  ],
  1509: [
    hands(
      'Keep the doors open',
      'A wave, an army and a fire, within one hour. You have 15 days. Choose from everything this course has shown you.',
      sim(
        'finale',
        {},
        'Let at least 90 percent of the seats go to fans, close for no more than 2 minutes, charge nobody twice, and use 15 days at most.',
        'fans>=90 down<=2 twice<=0 days<=15',
      ),
      'Two for the wave, one for the army, three for the fire. And one day of practice that saved eight minutes.',
    ),
    hands(
      'The whole Saturday in a few lines',
      'Each round is one minute. People come in, robots are sorted out, and the partner takes what it can. At minute 35, a building fails.',
      python(
        `let_in = 1000            # a minute
four_per_account = False # try True

seats, fans, robots = 50000, 0, 0
for minute in range(1, 61):
    building_gone = minute >= 35
    inside = let_in * (0.6 if building_gone else 1)
    bots = inside * (0.02 if four_per_account else 0.6)
    fans += min(seats, (inside - bots) * 1.8)
    robots += min(seats, bots * 1.8)
    seats -= inside * 1.8
    if seats <= 0:
        print("sold out after", minute, "minutes")
        break

print("tickets for fans:", round(fans))
print("tickets for robots:", round(robots))`,
        'Most of the tickets go to robots. Allow only four per account: `True`.',
        'four_per_account = False # try True ~> four_per_account = True',
        '/tickets for fans: 4\\d{4}/',
      ),
      'Change what you like: the speed, the minute of the fire, the share of robots. It’s your shop now.',
    ),
  ],
} as Record<number, [Page, Page]>
