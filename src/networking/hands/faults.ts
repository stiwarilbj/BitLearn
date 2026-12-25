import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1385: [
    hands(
      'Find the five lost seconds',
      'Ana’s shop took ages to open. This recording has more than 2,400 packets from the whole office. Filter until the reason is all that’s left.',
      sim(
        'capture',
        {},
        'Leave at most five packets, with the pause of five seconds among them.',
        'found>=1 shown<=5',
      ),
      'Now look for the files server’s repeats. That’s a different problem, and nobody has complained about it yet.',
    ),
    hands(
      'Search a recording by hand',
      'A recording can be saved as text, and then `grep` is all you need. Right now, you see everything Ana’s computer did.',
      shell(
        `# How long is the recording?
wc -l capture.txt

# Only what has to do with Ana
grep "ana" capture.txt`,
        'Add a second filter that only keeps the names: `| grep "port 53"`.',
        'grep "ana" capture.txt ~> grep "ana" capture.txt | grep "port 53"',
        '/(?<![^])\\s*8 capture.txt\\n02.004[^\\n]*\\n07.009[^\\n]*\\n07.021[^\\n]*(?![^])/',
        'capture.txt=01.120 ana > files port 445 data\\n01.480 ben > mail port 993 hello\\n02.004 ana > names1 port 53 where is shop?\\n03.250 files > ben port 445 data\\n07.009 ana > names2 port 53 where is shop?\\n07.021 names2 > ana port 53 at 203.0.113.80\\n07.022 ana > shop port 443 hello\\n07.046 shop > ana port 443 welcome',
      ),
      'Look at the times: 02.004, 07.009, 07.021. The answer took 12 ms, and the silence before it took 5 seconds.',
    ),
  ],
  1386: [
    hands(
      'Three questions for eight places',
      'Somewhere between the laptop and the database, a link is broken. Tap a station to find out if your laptop can still reach it.',
      sim('halving', {}, 'Find the broken link with three tests at most.', 'found>=1 tests<=3'),
      'Take another fault and try it from left to right. How many tests did that take?',
    ),
    hands(
      'Let the program ask',
      'The program tests one station after the other, from the start. Teach it to begin in the middle.',
      python(
        `places = 1000
fault = 700  # a secret, only used by works()

def works(place):
    return place < fault

good, bad = 0, places
tests = 0
while bad - good > 1:
    ask = good + 1  # try (good + bad) // 2
    tests += 1
    if works(ask):
        good = ask
    else:
        bad = ask

print("the fault is at", bad)
print("tests:", tests)`,
        'Always ask in the middle of what’s left.',
        'ask = good + 1 ~> ask = (good + bad) // 2',
        '/tests: (9|10)\\b/',
      ),
      'Make it a million places. The old way would take all day, and the new one needs 20 tests.',
    ),
  ],
  1387: [
    hands(
      'Get to the real number',
      'The contract says 1,000 Mbit/s, and the test says 117. Remove what’s in the way, one thing after the other.',
      sim(
        'speedtest',
        {},
        'Make the test show at least 900 Mbit/s on this line.',
        'shown>=900 line<=1000',
      ),
      'Now switch on Wi-Fi again. From here on, a faster contract would change nothing.',
    ),
    hands(
      'How long does it take?',
      'The box of a game says 80 GB, and the contract says 250 Mbit/s. The program divides one by the other. There’s a mistake in it, and you’ve heard about it a minute ago.',
      js(
        `const line = 250    // megabits per second
const game = 80     // gigabytes
const bitsPerByte = 1 // try 8

const megabits = game * 1000 * bitsPerByte
const seconds = megabits / line
const minutes = Math.round(seconds / 60)

console.log("megabits to load:", megabits)
console.log("minutes:", minutes)

// Real lines lose about 5% to wrapping.
console.log("more likely:", Math.round(minutes / 0.95))`,
        'A byte has `8` bits.',
        'bitsPerByte = 1 // try 8 ~> bitsPerByte = 8',
        'minutes: 43',
      ),
      'Then put in your own line and the last large thing you’ve downloaded.',
    ),
  ],
  1388: [
    hands(
      'Zoom in on a second',
      'The highest bar shows about 30%, and still, data is being lost. Move the slider to look at the same second more closely.',
      sim(
        'bursts',
        {},
        'Find a bar over 200%, then stop the losses without a faster line.',
        'seen>=200 lost<=0',
      ),
      'The amount of data hasn’t changed at all. Go back to one bar per second and compare.',
    ),
    hands(
      'The window decides what you see',
      'Here’s the load of a line for 100 milliseconds, with a spike hidden in it. The program averages over a window and prints the highest value.',
      python(
        `load = [25] * 100         # percent, one number per ms
load[40:44] = [260, 270, 265, 255]

window = 100  # ms per bar, try 1

bars = []
for start in range(0, len(load), window):
    part = load[start:start + window]
    bars.append(sum(part) / len(part))

print("bars:", len(bars))
print("highest bar:", round(max(bars)), "%")
print("over 100%:", sum(b > 100 for b in bars), "times")`,
        'Look at every single millisecond.',
        'window = 100 ~> window = 1',
        'highest bar: 270 %',
      ),
      'Try 10 and 20 as well. At which window does the spike slip through your fingers?',
    ),
  ],
  1389: [
    hands(
      'Work on a router far away',
      'The new rules contain a mistake, and it isn’t a secret: just read them. Try it once without a net, and once with one.',
      sim('change', {}, 'Get the new rules running without driving there.', 'done>=1 drives<=0'),
      'Set the timer, switch without reading, and wait. That’s what a mistake should cost.',
    ),
    hands(
      'Read what will change',
      '`diff` compares two files and shows only the lines that differ: `<` goes, and `>` comes. The program switches to the new rules, and right now, there’s no way back.',
      shell(
        `# What would be different?
diff rules.now rules.new

# Keep a way back.
# cp rules.now rules.old

# Switch to the new rules.
cp rules.new rules.now

# Are the old ones still somewhere?
cat rules.old`,
        'Make a copy first: remove the `#` before `cp`.',
        '# cp rules.now ~> cp rules.now',
        'allow office 22\nallow anyone 443\ndrop anyone any',
        'rules.now=allow office 22\\nallow anyone 443\\ndrop anyone any\nrules.new=drop anyone any\\nallow office 22\\nallow anyone 443',
      ),
      'Did you see it? “Drop anyone” has moved to the top. With `cp rules.old rules.now`, it’s all undone.',
    ),
  ],
  1390: [
    hands(
      'Build a line that lasts',
      'Black marks are failures of one line. Red ones hit all lines at once. Bring the hours per year down.',
      sim(
        'spare',
        {},
        'Less than one hour offline per year, with two lines of 99.5% each.',
        'hours<1 count<=2 up<=99.5',
      ),
      'Take three lines and put them back into the same trench. Money can’t buy you out of that.',
    ),
    hands(
      'Two lines on paper, and in the street',
      'The program calculates the hours offline per year. Two lines are great, unless an excavator finds both.',
      js(
        `const hoursPerYear = 8766
const works = 0.995     // each line, 99.5% of the time
const lines = 1         // try 2
const sameTrench = 0    // hours per year, try 6

const allDown = (1 - works) ** lines
const byChance = allDown * hoursPerYear
const total = byChance + sameTrench

console.log("by chance:", byChance.toFixed(1), "hours")
console.log("in total: ", total.toFixed(1), "hours per year")`,
        'Buy a second line.',
        'lines = 1         // try 2 ~> lines = 2',
        'by chance: 0.2 hours',
      ),
      'Then set `sameTrench` to 6. A third line barely changes anything now.',
    ),
  ],
  1391: [
    hands(
      'Keep the shop open',
      'Three kinds of floods, and three things you can do about them. Watch which door gets jammed each time.',
      sim(
        'flooded',
        {},
        'Find settings that serve at least 95% of the real customers in all three cases.',
        'worst>=95',
      ),
      'Be very strict with the limit once. The flood is gone, and so is a fifth of your customers.',
    ),
    hands(
      'Who’s asking so often?',
      'Every request ends up in a table. The query counts how often each address has asked within ten seconds.',
      sql(
        `-- Who has asked more than 50 times?
SELECT address, SUM(requests) AS asked, note
FROM visits
GROUP BY address
HAVING SUM(requests) > 50
ORDER BY asked DESC;`,
        'Raise the limit to `500`, so the school isn’t shut out.',
        'HAVING SUM(requests) > 50 ~> HAVING SUM(requests) > 500',
        '/198\\.51\\.100\\.23(?![^]*203\\.0\\.113\\.7)/',
        'visits(address, second, requests, note): 198.51.100.23, 1, 900, search; 198.51.100.23, 2, 950, search; 198.51.100.77, 1, 700, search; 203.0.113.7, 1, 60, a school; 203.0.113.7, 2, 85, a school; 192.0.2.14, 1, 4, front page; 192.0.2.80, 2, 7, front page',
      ),
      'The number alone doesn’t tell you who’s real. What they ask for tells you more: always the most expensive page.',
    ),
  ],
  1392: [
    hands(
      'Your phone is ringing',
      'Shop, phones and VPN are gone. Every action costs minutes, and some cost more than they bring. What do you do first?',
      sim(
        'night',
        {},
        'Repair it within 20 minutes, and tell everybody within the first five.',
        'fixed>=1 minutes<=20 told<=5',
      ),
      'Start over, and begin by restarting the routers. It’s what most people would do.',
    ),
    hands(
      'What changed just before?',
      'All changes are in a table, and so is the time of the first alarm: 3:02, or minute 182 of the day. The query looks at the whole night.',
      sql(
        `-- What was changed before minute 182?
SELECT minute, who, what
FROM changes
WHERE minute BETWEEN 0 AND 182
ORDER BY minute DESC;`,
        'Only show the last `10` minutes before the alarm: from minute 172 on.',
        'BETWEEN 0 AND 182 ~> BETWEEN 172 AND 182',
        '/remove old filter(?![^]*new printer)/',
        'changes(minute, who, what): 15, night job, copy the logs; 64, support, new printer on floor 2; 131, core team, step 5 of 7; 182, core team, step 6 of 7: remove old filter; 190, night job, start the backup',
      ),
      'It only works if everybody writes down their changes, the small ones too. This table is worth more than any graph.',
    ),
  ],
} as Record<number, Page[]>
