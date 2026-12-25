import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1471: [
    hands(
      'What does your robot see?',
      'This was a bad day. The bars show what customers got, the squares show what your robot noticed. Change the question.',
      sim('isup', {}, 'Bring your report within one percentage point of what customers got.', 'gap<=1'),
      'The first report wasn’t a lie. The servers really were there. It just answered a question nobody had asked.',
    ),
    hands(
      'Two truths about one day',
      'The log knows how many visits there were in each hour, and how many went well. This query takes the average of all hours.',
      sql(
        `SELECT
  round(avg(100.0 * good / visits), 1) AS by_hours
  -- , round(100.0 * sum(good) / sum(visits), 1) AS by_visits
FROM hours`,
        'Now count visits as well: remove the dashes in the third line.',
        '-- , round( ~> , round(',
        '/86.3[^\\n]*81/',
        `hours(hour, visits, good): 3, 2, 0; 7, 45, 45; 9, 90, 90; 10, 420, 147; 12, 140, 140; 13, 110, 110; 15, 90, 90; 16, 100, 100; 17, 30, 30; 18, 170, 170; 20, 190, 190; 22, 60, 60`,
      ),
      'The night with two visitors no longer counts as much as the morning with 420.',
    ),
  ],
  1472: [
    hands(
      'Close last year’s holes',
      'Last year, five things went wrong or took time. Each fix costs some days of work.',
      sim(
        'nines',
        {},
        'Reach 99.95 percent, with no more than 12 days of work.',
        'level>=99.95 level<=99.95 over<=0 days<=12',
      ),
      'The five holes were very different, and in the statistics, they all looked the same: minutes.',
    ),
    hands(
      'Turn percent into minutes',
      'This program prints how long you may be down, for each number of nines.',
      python(
        `days = 365        # a year: try 30 for a month

for target in [99, 99.9, 99.99, 99.999]:
    minutes = (100 - target) / 100 * days * 24 * 60
    if minutes > 120:
        text = str(round(minutes / 60, 1)) + " hours"
    else:
        text = str(round(minutes, 1)) + " minutes"
    print(target, "percent:", text)`,
        'What’s allowed in a month? Try 30 days.',
        'days = 365        # a year: try 30 for a month ~> days = 30',
        '/99.9 percent: 43.2 minutes/',
      ),
      'Now try 1 day. Four nines leave you nine seconds. That’s less than most servers take to restart.',
    ),
  ],
  1473: [
    hands(
      'Repair the chain',
      'Red parts fail most often. You can put a spare next to each one, or take a link out of the chain.',
      sim(
        'chains',
        {},
        'Bring the whole chain to at least 99.95 percent, for no more than 10 weeks of work.',
        'up>=99.95 cost<=10',
      ),
      'Did you buy a second mail sender? You didn’t need it. Nobody has to wait for a mail.',
    ),
    hands(
      'Multiply the chain',
      'The program calculates how good five parts are together. The last part of the list is a second opinion on spares.',
      python(
        `parts = {"balancer": 0.9999, "web": 0.995,
         "database": 0.999, "payment": 0.998}

def with_spare(works):
    fails = 1 - works
    return 1 - fails * fails

# parts["web"] = with_spare(parts["web"])     # try this

all_work = 1
for name, works in parts.items():
    all_work = all_work * works

print("together:", round(all_work * 100, 2), "percent")
print("hours down in a year:", round((1 - all_work) * 8760))`,
        'Give the web server a spare: remove the `#` at the start of the line.',
        '# parts["web"] = with_spare(parts["web"])     # try this ~> parts["web"] = with_spare(parts["web"])',
        '/together: 99.69 percent/',
      ),
      'Two servers with 99.5 percent each turned into one with 99.9975. Try the payment partner next.',
    ),
  ],
  1474: [
    hands(
      'Spend your 43 minutes',
      'Forty improvements want to go out this month. Decide how you pack them, and how quickly you can go back.',
      sim(
        'mistakes',
        {},
        'Get all 40 improvements live, and have at least 25 minutes left at the end.',
        'done>=40 left>=25',
      ),
      'You didn’t make fewer changes. You made smaller ones, and learned to undo them quickly.',
    ),
    hands(
      'May we release today?',
      'Before each release, this program looks into the account. Three disruptions have already happened this month.',
      js(
        `const target = 99.9
const budget = (100 - target) / 100 * 30 * 24 * 60

const disruptions = [
  { what: 'bad update', minutes: 12 },
  { what: 'payment partner down', minutes: 26 },
  { what: 'full disk', minutes: 9 },     // try 2
]
const used = disruptions.reduce((sum, d) => sum + d.minutes, 0)
const left = budget - used

console.log('budget:', budget.toFixed(0), 'minutes')
console.log('left:', left.toFixed(0), 'minutes')
console.log(left > 0 ? 'GO: release as usual' : 'STOP: only repairs')`,
        'What if somebody had noticed the full disk after 2 minutes? Change the 9.',
        'minutes: 9 },     // try 2 ~> minutes: 2 },',
        '/left: 3 minutes\\nGO/',
      ),
      'Seven minutes decide whether a whole team may release or not. That’s why it’s worth getting faster at noticing.',
    ),
  ],
  1475: [
    hands(
      'Let Dev sleep',
      'Three days with three troubles: a hiccup at 3 am, an outage at noon and a slow leak. Tune one alarm for all of them.',
      sim(
        'burnrate',
        {},
        'Miss nothing real, ring for nothing harmless, and stop within 40 minutes after the repair.',
        'missed<=0 noise<=0 after<=40',
      ),
      'One alarm for three very different troubles. The trick was to ask about the budget, and not about errors.',
    ),
    hands(
      'Calculate the burn rate',
      'Three moments, each with a number of failed visits. The program says how fast the budget is burning.',
      python(
        `allowed = 0.001          # target 99.9 percent

moments = {"hiccup": (11, 6000),
           "outage": (3000, 6000),
           "slow leak": (42, 6000)}
wake_at = 14.4           # try 6

for name, (failed, visits) in moments.items():
    speed = failed / visits / allowed
    days = 30 / speed
    call = "WAKE SOMEONE" if speed >= wake_at else "let them sleep"
    print(name, round(speed, 1), "times too fast,",
          "gone in", round(days, 1), "days:", call)`,
        'The slow leak would eat the budget in four days, and nobody’s told. Set the limit to 6.',
        'wake_at = 14.4           # try 6 ~> wake_at = 6',
        '/slow leak 7.0 times too fast, gone in 4.3 days: WAKE/',
      ),
      'Large teams use both limits: at 14.4 it rings at night, and at 6 there’s a little more time.',
    ),
  ],
  1476: [
    hands(
      'Three who can’t have the same',
      'A blog, a shop and an emergency number all want 99.999 percent. Give each the target that suits them.',
      sim(
        'perfect',
        {},
        'Bring the bill for all three together below $5.1 million a year.',
        'sum<=5100000',
      ),
      'The emergency number costs almost all of it, and that’s right. The other two were paying for minutes nobody misses.',
    ),
    hands(
      'Find the cheapest nine',
      'Building gets eight times as expensive with each nine, and downtime ten times as short. The program adds up both.',
      python(
        `lost_per_hour = 2000      # a ticket shop: try 200000

best = None
for nines in [1, 2, 3, 4, 5]:
    building = 1000 * 8 ** (nines - 1)
    hours_down = 8760 / 10 ** nines
    lost = hours_down * lost_per_hour
    total = building + lost
    print(nines, "nines: $", round(total))
    if best is None or total < best[1]:
        best = (nines, total)

print("cheapest:", best[0], "nines")`,
        'What if an hour costs $200,000, as it does for a large airline? Try it.',
        'lost_per_hour = 2000      # a ticket shop: try 200000 ~> lost_per_hour = 200000',
        '/cheapest: 4 nines/',
      ),
      'The right target isn’t a matter of taste. It depends on what an hour costs you.',
    ),
  ],
  1477: [
    hands(
      'Sign the contract',
      'The bars show how a whole year turned out. Choose what you’ll promise the theaters, and what they get if you break it.',
      sim(
        'promises',
        {},
        'Earn at least $67,000 in a year, and break your promise in no more than two months.',
        'year>=67000 broken<=2',
      ),
      'The biggest promise didn’t bring the most money. The one you could keep did.',
    ),
    hands(
      'Which months cost money?',
      'The table holds how reliable each month was. The contract promises 99.9 percent.',
      sql(
        `SELECT month, uptime,
  CASE
    WHEN uptime < 99.0 THEN '25% back'
    WHEN uptime < 99.9 THEN '10% back'  -- the promise: try 99.5
    ELSE 'fine'
  END AS refund
FROM months
WHERE refund <> 'fine'`,
        'You promise a little less than you aim for: change the 99.9 to 99.5.',
        `WHEN uptime < 99.9 THEN '10% back'  -- the promise: try 99.5 ~> WHEN uptime < 99.5 THEN '10% back'`,
        '/^month[^\\n]*\\nDecember/',
        `months(month, uptime): January, 99.97; March, 99.93; May, 99.72; July, 99.96; August, 99.91; October, 99.95; December, 99.4`,
      ),
      'May was a bad month, and you noticed it yourself. You still have to improve. You just don’t have to pay.',
    ),
  ],
  1478: [
    hands(
      'Spend 20 weeks',
      'Four journeys, three targets each. More reliability takes more weeks.',
      sim(
        'agree',
        {},
        'Bring the losses below $55,000 a year, with no more than 20 weeks of work.',
        'lost<=55000 weeks<=20',
      ),
      'The report got nothing, and nobody will ever miss it. The door got the most.',
    ),
    hands(
      'Is Curtain keeping its word?',
      'Each line is one visit: how long it took, and whether it worked. The program checks it against the target.',
      js(
        `const goodWithin = 1.0           // seconds: try 3.0
const target = 90                // percent

const good = visits.filter(v => v.ok && v.seconds <= goodWithin)
const percent = 100 * good.length / visits.length

console.log(good.length, 'of', visits.length, 'visits were good')
console.log(percent.toFixed(0) + '%, target ' + target + '%')
console.log(percent >= target ? 'We kept our word.' : 'We didn’t.')`,
        'Somebody suggests, “let’s just call three seconds good.” Try it.',
        'const goodWithin = 1.0           // seconds: try 3.0 ~> const goodWithin = 3.0',
        '/We kept our word/',
        `const visits = [0.3, 0.4, 0.2, 2.4, 0.5, 0.3, 2.8, 0.6, 0.4, 0.3, 0.7, 0.2, 1.9, 0.5, 0.4, 0.3, 0.6, 0.2, 0.4, 0.9].map((seconds, i) => ({ seconds, ok: i !== 7 }))`,
      ),
      'The number is fine now, and not a single customer waits any less. Change the target only if people really don’t mind.',
    ),
  ],
} as Record<number, [Page, Page]>
