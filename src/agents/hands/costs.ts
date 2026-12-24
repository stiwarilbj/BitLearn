import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1049: [
    hands(
      'Where’s the time?',
      'Four steps from one run, with their start and end. Sort them, and the answer to “What should we improve?” is in the first line.',
      sql(
        `SELECT step, ended - started AS seconds
FROM spans
ORDER BY started; -- try seconds DESC`,
        'Put the longest one first: `ORDER BY seconds DESC`.',
        'ORDER BY started; -- try seconds DESC ~> ORDER BY seconds DESC;',
        '/^step \\| seconds\\nsearch \\| 8/',
        'spans(step, started, ended): read, 0, 1; search, 1, 9; decide, 9, 11; answer, 11, 15',
      ),
    ),
    hands(
      'Twice as fast, but where?',
      'You may make one of the steps twice as fast. Which one is worth it? Try the wrong one first, so you see how little it brings.',
      python(
        `steps = {"read": 1, "search": 8, "decide": 2, "answer": 4}
faster = "decide"  # try "search"

before = sum(steps.values())
steps[faster] = steps[faster] / 2
after = sum(steps.values())

print("before:", before, "s")
print("after:", after, "s")
print("saved:", round(100 * (before - after) / before), "%")`,
        'Speed up the largest one: `"search"`.',
        'faster = "decide"  # try "search" ~> faster = "search"',
        'saved: 27 %',
      ),
    ),
  ],
  1050: [
    hands(
      'Eight turns',
      'More turns mean more reading, again and again. Move the slider and watch how the cost grows faster than the number of turns. Then use what you know to bring it down.',
      sim('spans', { turns: 8 }, 'Keep all eight turns and get below 12 cents.', 'cents<12 turns=8'),
    ),
    hands(
      'What does a solved case cost?',
      'Two agents, and one of them is much cheaper per call. Add the people who have to take over when it fails, and the picture turns around.',
      js(
        `const person = 4 // dollars for a case done by hand
const agents = [
  { name: 'cheap', call: 0.03, solves: 0.5 },
  { name: 'good', call: 0.1, solves: 0.9 },
]
const countPeople = false // try true

for (const { name, call, solves } of agents) {
  // Whatever the agent can't solve ends up on somebody's desk.
  const extra = countPeople ? (1 - solves) * person : 0
  console.log(name + ':', '$' + (call + extra).toFixed(2), 'per case')
}`,
        'Count the whole bill: set `countPeople` to `true`.',
        'countPeople = false // try true ~> countPeople = true',
        'good: $0.50 per case',
      ),
    ),
  ],
  1051: [
    hands(
      'The clock at the top',
      'The cache is switched on, and it brings nothing at all. The clock at the top of the prompt is the reason. Move it, and look at the cents.',
      sim(
        'spans',
        { turns: 5, cache: true, clock: true },
        'Read more than half from the cache.',
        'kept>50',
      ),
    ),
    hands(
      'Find the first difference',
      'The cache compares from the front and stops at the first character that’s different. In this prompt, it’s the order of the tools. They come out of a set, and it has no fixed order.',
      python(
        `first_call = ["search", "refund", "scan"]
second_call = ["scan", "search", "refund"]
sort_tools = False  # try True

if sort_tools:
    first_call.sort()
    second_call.sort()

a = "RULES " + " ".join(first_call)
b = "RULES " + " ".join(second_call)
same = 0
while same < len(a) and a[same] == b[same]:
    same += 1
print("the same:", same, "of", len(a), "characters")`,
        'Always send them in the same order: set `sort_tools` to `True`.',
        'sort_tools = False  # try True ~> sort_tools = True',
        'the same: 24 of 24',
      ),
    ),
  ],
  1052: [
    hands(
      'Really at the same time',
      'JavaScript can wait for several things at once. The three lookups take 30, 20 and 10 milliseconds. One after the other, that’s 60.',
      js(
        `const look = (name, ms) =>
  new Promise((done) => setTimeout(() => done(name), ms))
const together = false // try true

const start = performance.now()
if (together) {
  // All three start now. We wait for the slowest.
  const jobs = [look('order', 30), look('van', 20), look('rules', 10)]
  await Promise.all(jobs)
} else {
  await look('order', 30)
  await look('van', 20)
  await look('rules', 10)
}
const ms = performance.now() - start
console.log(ms > 55 ? 'in a row, about 60 ms' : 'together, about 30 ms')`,
        'Start all three at once: set `together` to `true`.',
        'together = false // try true ~> together = true',
        'together, about 30 ms',
      ),
    ),
    hands(
      'One tool that takes a list',
      'Five lookups mean five turns if the tool only takes one number. If it takes a list, one turn is enough. This counts how much the model has to read.',
      python(
        `window = 4000
orders = [41, 42, 43, 44, 45]
takes_a_list = False  # try True

calls = [orders] if takes_a_list else [[o] for o in orders]
read = 0
for call in calls:
    read += window          # the model reads everything
    window += 200 * len(call)  # and the result is added
read += window  # the final answer

print("turns:", len(calls) + 1)
print("tokens read:", read)`,
        'Ask for all of them in one call: set `takes_a_list` to `True`.',
        'takes_a_list = False  # try True ~> takes_a_list = True',
        'tokens read: 9000',
      ),
    ),
  ],
  1053: [
    hands(
      'Small first, large if needed',
      'Here’s the whole cascade. The small model says how sure it is. If that isn’t enough, the large one has to step in.',
      js(
        `const small = {
  'Where is my parcel?': 0.97,
  'Two refunds, one wrong': 0.55,
}
const bar = 0.5 // try 0.8

let cents = 0
for (const [question, sure] of Object.entries(small)) {
  cents += 0.4 // the small one always goes first
  const enough = sure >= bar
  if (!enough) cents += 5
  console.log(enough ? 'small:' : 'LARGE:', question)
}
console.log(cents.toFixed(1), 'cents')`,
        'Raise the bar to `0.8`, so the tricky one goes to the large model.',
        'bar = 0.5 // try 0.8 ~> bar = 0.8',
        'LARGE: Two refunds, one wrong',
      ),
    ),
    hands(
      'As cheap as it gets',
      'Here’s the run from before with all the switches. A small model for the steps in between is one of them. Some of them get in each other’s way, so keep an eye on the cents.',
      sim(
        'spans',
        { turns: 5 },
        'Get below 4 cents and below 17 seconds, still with five turns.',
        'cents<4 seconds<17 turns=5',
      ),
    ),
  ],
  1054: [
    hands(
      'Throw out what’s old',
      'Twelve turns with long tool results. Nothing overflows in this large window, but everything is sent again and again. Drop the old results, and compare what was sent in total.',
      sim(
        'window',
        { limit: 32000, keep: 'all' },
        'Finish all 12 turns with fewer than 100,000 tokens sent.',
        'finished=1 sent<100000',
      ),
    ),
    hands(
      'Say that there’s more',
      'A tool that silently cuts off its list makes the agent say something wrong. One more line puts it right.',
      python(
        `orders = ["late"] * 23
show = 5
say_how_many = False  # try True

result = orders[:show]
text = "orders: " + ", ".join(result)
if say_how_many:
    text += f" (showing {show} of {len(orders)})"
print(text)

# The agent can only repeat what it was told.
known = 23 if "of 23" in text else len(result)
print("agent says: there are", known, "late orders")`,
        'Say how many there are: set `say_how_many` to `True`.',
        'say_how_many = False  # try True ~> say_how_many = True',
        'agent says: there are 23 late orders',
      ),
    ),
  ],
  1055: [
    hands(
      'Put a trace together',
      'Three programs have written their own logs, all mixed up. Only the number of the run tells you which lines belong together.',
      python(
        `logs = [
    ("8812", 2, "scan tool", "timeout"),
    ("9001", 1, "agent", "started"),
    ("8812", 1, "agent", "started"),
    ("8812", 3, "agent", "handed to Ada"),
    ("9001", 2, "refund", "paid $20"),
]
run = "9001"  # try "8812"

# Same number, sorted by time: that's one story.
for number, time, who, what in sorted(logs, key=lambda l: l[1]):
    if number == run:
        print(time, who, "|", what)`,
        'What happened in the other run? Set `run` to `"8812"`.',
        'run = "9001"  # try "8812" ~> run = "8812"',
        '3 agent | handed to Ada',
      ),
    ),
    hands(
      'When should the phone ring?',
      'An alarm that rings all the time gets ignored. One that never rings is useless. This one looks at the share of failures and at how many cases there were.',
      js(
        `const hours = [
  { hour: 9, runs: 400, failed: 12 },
  { hour: 10, runs: 2, failed: 1 }, // half of them, but only two
  { hour: 11, runs: 380, failed: 95 },
]
const atLeast = 0 // try 50

for (const { hour, runs, failed } of hours) {
  const share = failed / runs
  // Tiny numbers jump around, so they don't count.
  const ring = share > 0.1 && runs >= atLeast
  const percent = Math.round(share * 100) + '%'
  console.log(hour + ':00', ring ? 'ALARM' : 'quiet', percent)
}`,
        'Ignore hours with hardly any cases: set `atLeast` to `50`.',
        'atLeast = 0 // try 50 ~> atLeast = 50',
        '10:00 quiet 50%',
      ),
    ),
  ],
  1056: [
    hands(
      'The bill for a million',
      'One line per measure, and the total at the end. Switch them on one after the other, and you’ll know what to do first.',
      python(
        `conversations = 1_000_000
cents = 16.3
short_results = False  # try True
keep_beginning = False

if short_results:
    cents *= 0.54  # less text in every turn
if keep_beginning:
    cents *= 0.42  # most of it has been read before

print("per conversation:", round(cents, 1), "cents")
print(f"per month: {round(cents * conversations / 100):,} dollars")`,
        'Start with the easiest one: set `short_results` to `True`.',
        'short_results = False  # try True ~> short_results = True',
        'per month: 88,020 dollars',
      ),
    ),
    hands(
      'Someone always answers',
      'The first provider is down. A plan B in code takes three lines. Without it, the customer gets an error.',
      js(
        `const helpers = [
  { name: 'main model', up: false },
  { name: 'second provider', up: true },
  { name: 'plain form', up: true },
]
const usable = helpers.slice(0, 1) // try helpers

// Take the first one that works.
const chosen = usable.find((h) => h.up)
console.log(chosen ? 'answered by: ' + chosen.name : 'ERROR')`,
        'Use the whole list: replace `helpers.slice(0, 1)` with `helpers`.',
        'usable = helpers.slice(0, 1) // try helpers ~> usable = helpers',
        'answered by: second provider',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
