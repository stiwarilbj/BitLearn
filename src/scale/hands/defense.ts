import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1464: [
    hands(
      'Three partners, one limit',
      'Green requests get through, red ones don’t. Look at each partner, then change the way you count.',
      sim(
        'limits',
        {},
        'Never refuse the steady partner, and let none of the three send more than 8 requests within two seconds.',
        'steady<=0 worst<=8',
      ),
      'With the tally sheet, that’s impossible. A bucket has two numbers, and each one takes care of one problem.',
    ),
    hands(
      'Build the bucket',
      'A limit like this takes just a few lines. Tokens drip in with time, and each request takes one.',
      python(
        `rate = 2          # new tokens per second
size = 3          # the bucket holds this many

tokens, last = size, 0

def ask(now):
    global tokens, last
    tokens = min(size, tokens + (now - last) * rate)
    last = now
    if tokens >= 1:
        tokens -= 1
        return "ok"
    return "429, try again in half a second"

for now in [0, 0, 0, 0, 0, 1, 1, 1]:
    print("second", now, ask(now))`,
        'Five requests come at once, and two are refused. Make the bucket larger, so that all five get through.',
        'size = 3          # ~> size = 5          #',
        '/second 0 ok\\nsecond 0 ok\\nsecond 0 ok\\nsecond 0 ok\\nsecond 0 ok/',
      ),
      'The long run hasn’t changed: two a second, whatever the size. You’ve only allowed a deeper breath.',
    ),
  ],
  1465: [
    hands(
      'Watch over the gate',
      'Four kinds of honest visitors, two kinds of robots. Choose what you look at, and what happens then.',
      sim(
        'robots',
        {},
        'Lose no more than 10 honest visitors, and let in no more than 100 robots.',
        'lost<=10 robots<=100',
      ),
      'No combination of signs could tell the clever robot from Ana. A phone number could, because Ana needs just one.',
    ),
    hands(
      'Draw lots',
      'One thousand people and a hundred robots want 50 tickets. The robots are always faster.',
      python(
        `import random
random.seed(7)

waiting = [("robot", 0.1) for _ in range(100)]
waiting += [("person", random.uniform(1, 60)) for _ in range(1000)]

def first_come(line):
    return sorted(line, key=lambda who: who[1])[:50]

def draw(line):
    return random.sample(line, 50)

winners = first_come(waiting)      # try draw(waiting)

people = sum(1 for kind, _ in winners if kind == "person")
print("tickets for people:", people, "of 50")`,
        'Let chance decide: use `draw(waiting)`.',
        'winners = first_come(waiting)      # try draw(waiting) ~> winners = draw(waiting)',
        '/tickets for people: 4[0-9] of 50/',
      ),
      'The robots are still there, all hundred of them. They just don’t gain anything by being fast.',
    ),
  ],
  1466: [
    hands(
      'Make the alarm believable',
      'A million sign-ins a day, and a hundred of them are thieves. Red squares are real alarms.',
      sim(
        'intruder',
        {},
        'Make at least 75 of 100 alarms real, and miss no more than 15 thieves.',
        'right>=75 missed<=15',
      ),
      'You didn’t need a better detector. You needed a smaller haystack and a second opinion.',
    ),
    hands(
      'Do the math on the brochure',
      'This program checks a million sign-ins with a detector that’s right 99 percent of the time.',
      python(
        `sign_ins = 1_000_000
thieves = 100                # try 10_000
right = 0.99

honest = sign_ins - thieves
found = thieves * right
false_alarms = honest * (1 - right)
alarms = found + false_alarms

print("alarms:", round(alarms))
print("real ones:", round(found))
print("out of 100 alarms,", round(100 * found / alarms),
      "are real")`,
        'What if thieves weren’t so rare? Try `10_000`.',
        'thieves = 100                # try 10_000 ~> thieves = 10_000',
        'out of 100 alarms, 50 are real',
      ),
      'Now go back to 100, and see how good the detector would have to be: try 0.9999.',
    ),
  ],
  1467: [
    hands(
      'Server 3, 3:20 am',
      'Choose six steps, one after the other. As long as the line is open, each step costs you 2,000 customers.',
      sim(
        'contain',
        {},
        'Lose no more than 2,000 customers, keep all three traces, and end up with a clean server.',
        'lost<=2000 traces>=3 clean=1',
      ),
      'The same six steps in a different order would have cost thousands of customers, or the answer to “how did they get in?”.',
    ),
    hands(
      'Read the footprints',
      'The log from server 3 was saved in time. Go through it and look for what doesn’t fit.',
      shell(
        `# The last lines before the alarm
tail -n 3 server3.log

# Who signed in, and how often?
grep "login" server3.log | cut -d " " -f 3 | sort | uniq -c

# Now follow one of them: grep "mia" server3.log
`,
        'Mia left the company in March. Follow the trail: add `grep "mia" server3.log`.',
        '# Now follow one of them: grep "mia" server3.log ~> grep "mia" server3.log',
        '/export mia 24000 customers/',
        `server3.log=01:12 login sam office\\n01:40 logout sam\\n02:00 login mia 203.0.113.9\\n02:04 read mia orders\\n02:09 newkey mia backup2\\n02:10 export mia 24000 customers\\n03:05 login kim phone\\n03:19 read kim statistics\\n03:20 alarm far more than usual`,
      ),
      'Four lines tell the whole story, and one of them is a task: the key named “backup2” still works.',
    ),
  ],
  1468: [
    hands(
      'Make it not worth stealing',
      'Curtain asks for six things and keeps them for five years. Cross out what nobody needs.',
      sim(
        'forget',
        {},
        'Keep the shop working, and make sure a theft would cost less than $90,000.',
        'works=1 harm<=90000',
      ),
      'You could have built a higher wall for the same data. Crossing out four lines was cheaper.',
    ),
    hands(
      'Find the governor',
      'Two harmless lists. One has no names in it, and the other is public. This query lays them side by side.',
      sql(
        `SELECT voters.name, medical.diagnosis
FROM medical
JOIN voters
  ON voters.zip = medical.zip
 -- AND voters.born = medical.born
 -- AND voters.gender = medical.gender
ORDER BY voters.name`,
        'At first, too many people fit. Add the other two facts: remove the dashes.',
        `-- AND voters.born ~> AND voters.born
-- AND voters.gender ~> AND voters.gender`,
        '/diagnosis\\nThe governor[^\\n]*\\n?$/',
        `medical(zip, born, gender, diagnosis): 02138, 1944-03-09, m, a broken wrist
voters(name, zip, born, gender): The governor, 02138, 1944-03-09, m; Pat Lee, 02138, 1981-02-11, f; Jo Hart, 02138, 1944-03-09, f; Max Oduya, 02138, 1990-10-02, m; Rae Cole, 02139, 1944-03-09, m`,
      ),
      'Three facts that everybody would give away without thinking, and just one line is left.',
    ),
  ],
  1469: [
    hands(
      'Set the price',
      'There are 24 gaps in your system. Decide what you’ll pay for one, where people may look, and how fast you’ll reply.',
      sim('bounty', {}, 'Find a year that costs no more than $68,500 in total.', 'total<=68500'),
      'With too little, nobody writes. With too much, everybody does. And without an answer, the money doesn’t matter.',
    ),
    hands(
      'Sort the letters',
      'Five letters came in overnight. The program decides what to read first, from what’s possible and how easy it is.',
      js(
        `const harm = { 'reads all orders': 9, 'reads one order': 5,
               'sees a version number': 1 }
const ease = { 'anyone': 3, 'signed in': 2, 'needs a click': 1 }

const letters = [
  ['Robin', 'reads one order', 'signed in'],
  ['Lee', 'sees a version number', 'anyone'],
  ['Ada', 'reads all orders', 'needs a click'],
  ['Noor', 'reads all orders', 'signed in'],
]
const points = ([, what, who]) => harm[what]     // * ease[who]

letters.sort((a, b) => points(b) - points(a))
for (const l of letters) console.log(points(l), l.join(', '))`,
        'Take into account how easy it is: multiply by `ease[who]`.',
        'harm[what]     // * ease[who] ~> harm[what] * ease[who]',
        '/^18 Noor[^]*10 Robin[^]*9 Ada/',
      ),
      'Robin has moved up past Ada. A smaller gap that anybody can use comes before a big one that’s hard to reach.',
    ),
  ],
  1470: [
    hands(
      'Prepare for Saturday',
      'You have 19 hours on quiet days. Choose what to prepare, and see how the weekend turns out.',
      sim(
        'breakin',
        {},
        'Write to no more than 30,000 customers, within a day, with 19 hours of preparation at most.',
        'affected<=30000 told<=24 hours<=19',
      ),
      'None of these things kept the thief out. They turned a catastrophe into a bad weekend.',
    ),
    hands(
      'Notice it after an hour',
      'How many customers are normally read at 2 am? The program compares tonight with the last few weeks.',
      python(
        `usual = [310, 280, 295, 330, 300, 290, 315]   # at 2 am
tonight = {"1 am": 320, "2 am": 12300, "3 am": 11900}

average = sum(usual) / len(usual)
limit = average * 100         # far more than usual: try 5

for hour, read in tonight.items():
    times = read / average
    alarm = "  <- CALL SOMEONE" if read > limit else ""
    print(hour, read, "=", round(times), "times", alarm)`,
        'With 100 times the usual, nothing ever happens. Set the limit to 5 times.',
        'limit = average * 100         # far more than usual: try 5 ~> limit = average * 5',
        '/2 am 12300 = 41 times +<- CALL/',
      ),
      'Forty times as many as usual, and nobody would have noticed. An alarm like this fits on ten lines.',
    ),
  ],
} as Record<number, [Page, Page]>
