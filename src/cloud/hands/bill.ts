import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1605: [
    hands(
      'Find the line that grew',
      'This month costs almost $2,000 more than the last one. The bill has 48 lines, and each belongs to a service, a team and a city. Sort them, and press a group to look inside.',
      sim(
        'thebill',
        {},
        'Find the single line that’s behind nearly all of the increase.',
        'lines=1 grown>1000',
      ),
    ),
    hands(
      'Sort by what has changed',
      'The same question as a query. So far, the list is sorted by size, and at the top there’s something large that has always been large.',
      sql(
        `SELECT service, team,
       last_month, this_month,
       this_month - last_month AS more
FROM bill
ORDER BY this_month DESC     -- try more DESC
LIMIT 3;`,
        'Sort by the change: `ORDER BY more DESC`.',
        'ORDER BY this_month DESC     -- ~> ORDER BY more DESC           --',
        '/more\\nDiaries \\| Covers \\| 40 \\| 1880 \\| 1840/',
        'bill(service, team, last_month, this_month): Machines, Shop, 2590, 2612; Machines, Covers, 760, 771; Machines, Print, 604, 599; Disks, Shop, 310, 322; Traffic, Shop, 240, 251; Diaries, Shop, 160, 158; Diaries, Covers, 40, 1880',
      ),
      'Big things are usually big for a reason. What has suddenly grown is usually a mistake.',
    ),
  ],
  1606: [
    hands(
      'Four streams, four prices',
      'Data moves in four directions, and each has its own price. The thicker the arrow, the more data. Owlbook pays $1,100 a month for it at the moment.',
      sim(
        'egress',
        {},
        'With 10 TB of pictures seen, pay at most $200 for the traffic.',
        'views>=10 sum<=200',
      ),
    ),
    hands(
      'What does one picture cost?',
      'A single picture costs next to nothing. The program multiplies it by the visitors, and then it’s something after all.',
      js(
        `const kilobytes = 4000        // the original, try 400
const visitors = 250000
const picturesEach = 10
const pricePerGb = 0.09

const gb = visitors * picturesEach * kilobytes / 1e6
const month = gb * pricePerGb

console.log(gb.toLocaleString("en-US"), "GB a month")
console.log("$" + month.toFixed(0), "a month")
console.log("$" + (month * 12).toFixed(0), "a year")`,
        'Send a version that fits the screen, with `400` kilobytes.',
        'const kilobytes = 4000 ~> const kilobytes = 400 ',
        '1,000 GB a month\n$90 a month\n$1080 a year',
      ),
      'It saves nearly $10,000 a year, and on a train, the page is there ten times as fast. Visitors feel this kind of saving, too.',
    ),
  ],
  1607: [
    hands(
      'Draw the line',
      'Each column is one hour of a week and shows how many machines were needed. Whoever promises some of them for a year pays 6 cents an hour instead of 10, used or not.',
      sim(
        'commit',
        {},
        'Pay at most $5,800 in a normal year, and at most $2,800 if only half is needed.',
        'year<=5800 half<=2800',
      ),
    ),
    hands(
      'Which promise is the cheapest?',
      'Eight hours with different numbers of machines. The program tries every promise from 0 to 10 and keeps the cheapest one.',
      python(
        `needed = [4, 4, 5, 6, 9, 10, 8, 5]
normal = 10          # cents for one machine for one hour
promised = 6         # try 9

def cost(promise):
    total = 0
    for machines in needed:
        extra = max(0, machines - promise)
        total += promise * promised + extra * normal
    return total

best = min(range(11), key=cost)
print("promise", best, "machines:", cost(best), "cents")
print("without a promise:", cost(0), "cents")`,
        'The discount gets smaller: `9` cents instead of 6. How many would you still promise?',
        'promised = 6 ~> promised = 9',
        'promise 4 machines: 478 cents',
      ),
      'With a small discount, it’s only worth promising what’s always needed. With a large one, you can afford a few empty hours.',
    ),
  ],
  1608: [
    hands(
      'Print posters overnight',
      'Computing 200 posters takes ten hours, and they have to be done by 8 am. The cheap machine costs a third, but the provider takes it back whenever somebody pays the full price.',
      sim(
        'spotmarket',
        {},
        'The posters are done by 8 am, on the cheap seat, for at most $3.50.',
        'ready=1 cheap=1 cost<=3.5',
      ),
    ),
    hands(
      'Remember the last page',
      'Twelve pages have to be computed, and the machine disappears after every five. The program starts again afterward, but where?',
      python(
        `pages, done, saved, runs = 12, 0, 0, 0

while done < pages and runs < 6:
    runs += 1
    done = saved                 # begin at the last saved page
    for work in range(5):        # after 5 pages, it's taken away
        if done < pages:
            done += 1
    saved = 0                    # try done
    print("run", runs, "got to page", done)

print("finished" if done == pages else "never finished")`,
        'Save how far it got: `saved = done`.',
        'saved = 0                    # try done ~> saved = done',
        'run 3 got to page 12\nfinished',
      ),
      'The program has become patient. It no longer matters how often it’s disturbed, only that it notes its place.',
    ),
  ],
  1609: [
    hands(
      'Turn the lights off, but not on Theo',
      'The test shop runs around the clock and costs $600 a month. The green hours show when somebody’s working on it. Set the times so that nobody’s left in the dark.',
      sim(
        'bored',
        {},
        'At most 60 hours a week, and nobody has to wait in front of a dark machine.',
        'on<=60 missing=0',
      ),
    ),
    hands(
      'Who’s bored here?',
      'A list with each machine, how busy it is in percent and what it costs a month. The command adds up what the bored ones cost.',
      shell(
        `# name, busy in percent, dollars a month
cat machines.txt

# Everything below the limit counts as bored. Try 10 instead of 2
awk '$2 < 2 { print "bored:", $1; sum += $3 }
     END    { print sum, "dollars a month" }' machines.txt`,
        'Raise the limit to `10` percent.',
        "'$2 < 2 ~> '$2 < 10",
        'bored: old-shop\nbored: test-3\nbored: report\n510 dollars a month',
        'machines.txt=shop-1 61 140\\nold-shop 1 140\\ntest-3 4 280\\nprint-1 38 140\\nreport 7 90',
      ),
      'Don’t switch them off right away. The report might only be busy once a month, so ask first. Then stop the machine for two weeks, and if nobody calls, delete it.',
    ),
  ],
  1610: [
    hands(
      'A bell for thirty machines',
      'On day 9, somebody starts thirty large machines for a test and forgets them. They cost $180 a day. Decide when a bell should ring, and whom it should reach.',
      sim(
        'whoordered',
        {},
        'Waste at most $400, and don’t let the bell ring for nothing.',
        'damage<=400 alarms=0 watch=1',
      ),
    ),
    hands(
      'What counts as unusual?',
      'The program compares each day with the average of the days before. If it’s far above that, it rings. How far is far?',
      js(
        `const days = [40, 42, 38, 47, 41, 39, 43, 221, 219]
const factor = 6               // try 1.5

days.forEach((dollars, i) => {
  if (i < 3) return            // too little to compare with
  const before = days.slice(0, i)
  const usual = before.reduce((a, b) => a + b) / i
  if (dollars > usual * factor)
    console.log("day", i + 1, "rings: $" + dollars)
})
console.log("checked", days.length, "days")`,
        'Ring as soon as a day costs `1.5` times as much as usual.',
        'const factor = 6 ~> const factor = 1.5',
        'day 8 rings: $221\nday 9 rings: $219\nchecked 9 days',
      ),
      'Day 4 was a bit more expensive, too, and it stayed quiet. That’s how it should be: a bell that rings all the time soon gets ignored.',
    ),
  ],
  1611: [
    hands(
      'Six thousand, please',
      'Owlbook pays $6,000 a month, and Ida has ten working days to change something about it. Press the measures in the order in which you’d carry them out.',
      sim('halve', {}, 'Get to $3,000 or less within ten working days.', 'sum<=3000 days<=10'),
    ),
    hands(
      'Shrink first, or promise first?',
      'Two measures, both good. The program carries them out one after another. Pay attention to what happens to the promise when the machines get smaller afterward.',
      python(
        `steps = ["promise", "shrink"]      # swap the two
machines, promised = 3400, 0

for step in steps:
    if step == "promise":
        promised = machines * 0.65   # fixed for a year
    if step == "shrink":
        machines = machines / 2
    pay = max(promised, 0) if promised else machines
    print(step + ":", round(pay), "dollars a month")`,
        'Swap the two steps: first `"shrink"`, then `"promise"`.',
        '["promise", "shrink"]      # ~> ["shrink", "promise"]      #',
        'shrink: 1700 dollars a month\npromise: 1105 dollars a month',
      ),
      'The same two steps, and one order costs twice as much as the other, for a whole year. First throw out what you don’t need. Then haggle over the price of the rest.',
    ),
  ],
} as Record<number, [Page, Page]>
