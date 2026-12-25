import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1257: [
    hands(
      'Rescue an unfair study',
      'The two designs in this study are equally fast, and we know that for sure. The study says something else. Go through the five differences, and decide for each one: the same for both, or a coin?',
      sim(
        'confound',
        {},
        'Leave nothing as it is, and get the difference below 1 second.',
        'left=0 gap<=1',
      ),
    ),
    hands(
      'Who comes first is not like who comes last',
      'Twelve people stand in line for a test. The early ones are quick at everything. If the first six get the old design, it wins before anyone has started.',
      python(
        `# How many seconds each person usually needs, in the order they came
line = [18, 19, 20, 20, 21, 22, 24, 25, 27, 28, 30, 31]

def by_arrival(people):
    return people[:6], people[6:]

def alternate(people):       # one here, one there
    return people[::2], people[1::2]

split = by_arrival
group_a, group_b = split(line)

average_a = sum(group_a) / len(group_a)
average_b = sum(group_b) / len(group_b)
print("Group A needs", average_a, "seconds")
print("Group B needs", average_b, "seconds")
print("Unfair by", round(abs(average_a - average_b), 1))`,
        'Send people to the two groups in turns: `alternate`.',
        'split = by_arrival ~> split = alternate',
        'Unfair by 0.8',
      ),
    ),
  ],
  1258: [
    hands(
      'Four designs, twelve people',
      'B is really the fastest, and the other three are equal. With everyone in the same order, the last one wins instead. Change the order, turn up the practice, and see who’s ahead.',
      sim(
        'orders',
        {},
        'Find the true winner although people get 15% faster each time, with all bars at the right height.',
        'learn>=15 right=1 off<=0.5',
      ),
    ),
    hands(
      'Print the plan for the week',
      'This program writes down who starts with what. Right now, every person gets the same order. One small addition moves each row on by one, and it becomes a Latin square.',
      js(
        `const designs = ["A", "B", "C"]
const people = 6
const firsts = {}

for (let person = 0; person < people; person++) {
  const order = designs.map((_, round) => {
    // % makes the count start over after the last design
    return designs[(round + 0) % designs.length]
  })
  console.log("Person", person + 1, order.join(" "))
  firsts[order[0]] = (firsts[order[0]] ?? 0) + 1
}

for (const [design, times] of Object.entries(firsts))
  console.log(design, "came first", times, "times")`,
        'Shift the order by one for each person: `round + person`.',
        'round + 0 ~> round + person',
        'C came first 2 times',
      ),
    ),
  ],
  1259: [
    hands(
      'The same study, again and again',
      'In truth, the new design saves 3 seconds. Run the study a few times with 16 people in each group and see what it tells you. Then find a group size that you could rely on.',
      sim(
        'dance',
        {},
        'With at most 72 people in each group, find the difference at least 80% of the time. Run 20 studies.',
        'n<=72 power>=0.8 runs>=20',
      ),
    ),
    hands(
      'What does a sharper answer cost?',
      'People differ by about 6 seconds here. The program works out how blurry the average is for a group, and how large the group has to be for a blur that you choose.',
      python(
        `from math import sqrt, ceil

differ = 6        # how much people vary, in seconds
wanted = 2        # give or take this many seconds

for people in (5, 20, 80):
    blur = 2 * differ / sqrt(people)
    print(people, "people: give or take", round(blur, 1))

# The same formula, solved for the number of people
needed = ceil((2 * differ / wanted) ** 2)
print("For", wanted, "you need", needed, "people")`,
        'Ask for an answer that’s twice as sharp: `wanted = 1`.',
        'wanted = 2  ~> wanted = 1',
        'For 1 you need 144 people',
      ),
    ),
  ],
  1260: [
    hands(
      'Shuffle a thousand times',
      'Shuffle once and watch the colors mix. Each shuffle is a world in which the design makes no difference. After a thousand, look at how many reach the dashed line. Then change the data.',
      sim('shuffle', {}, 'Do 1,000 shuffles each for two of the three data sets.', 'sets>=2'),
    ),
    hands(
      'All 70 ways, without any luck',
      'With four people in each group, there are only 70 ways to hand out the labels. A computer can simply try all of them, and count how often the difference is as large as the real one.',
      js(
        `const old = [31, 27, 38, 29], fresh = [24, 28, 25, 30]

const all = [...old, ...fresh]
const sum = (list) => list.reduce((a, b) => a + b, 0)
const real = sum(old) - sum(fresh)

let ways = 0, asLarge = 0
for (let pick = 0; pick < 256; pick++) {
  // Each number from 0 to 255 is one choice out of eight people
  const group = all.filter((_, i) => pick >> i & 1)
  if (group.length !== 4) continue
  ways++
  const gap = sum(group) - (sum(all) - sum(group))
  if (gap >= real) asLarge++
}
console.log("Real gap:", real / 4, "seconds")
console.log(asLarge, "of", ways, "reach it by luck")`,
        'Make the new design faster: change the last person from `30` to `22`.',
        '25, 30] ~> 25, 22]',
        '2 of 70 reach it by luck',
      ),
    ),
  ],
  1261: [
    hands(
      'Read your own log',
      'You’ve borrowed a book and want to keep it longer. Find the right page, and watch what the website writes down about you. Then do the same on a version that uses people’s own words.',
      sim('footprints', {}, 'Find the page on both versions of the site.', 'sites=2'),
    ),
    hands(
      'Where do they turn around?',
      'A log of 15 page views, with the seconds each took and what came next. The most visited page is no surprise. Look for the pages that send people *back* instead.',
      sql(
        `-- Which pages are seen the most?
SELECT page,
       COUNT(*) AS views,
       ROUND(AVG(seconds)) AS seconds
FROM log
WHERE seconds > 0
GROUP BY page
ORDER BY views DESC`,
        "Look only at the views that ended with a step back: `WHERE next = 'back'`.",
        `WHERE seconds > 0 ~> WHERE next = 'back'`,
        'help | 3',
        `log(id, page, seconds, next): 1, home, 6, books; 2, books, 14, back; 3, home, 4, help; 4, help, 9, back; 5, home, 5, account; 6, account, 7, loans; 7, loans, 22, renew; 8, home, 8, help; 9, help, 12, back; 10, home, 3, help; 11, help, 8, back; 12, account, 6, loans; 13, loans, 31, renew; 14, rules, 48, end; 15, help, 25, end`,
      ),
    ),
  ],
  1262: [
    hands(
      'Twice the same game',
      'Find the odd letter eight times, as fast as you can. Say how hard it was. Then do it again without a single mistake, and compare the two lines about yourself.',
      sim('careful', {}, 'Play both rounds, and rate the effort after each.', 'fast=1 careful=1'),
    ),
    hands(
      'What a mistake really costs',
      'Two forms. B is quicker, but it causes more mistakes, and each mistake costs somebody a phone call. The program knows the seconds, and it ignores the calls.',
      python(
        `forms = {
    # name: (seconds to fill in, mistakes per 100 forms)
    "Form A": (30, 2),
    "Form B": (22, 11),
}
seconds_per_mistake = 0      # somebody has to call and correct it

costs = {}
for name, (seconds, mistakes) in forms.items():
    costs[name] = seconds + mistakes / 100 * seconds_per_mistake
    print(name, "costs", round(costs[name]), "seconds")

print("Better:", min(costs, key=costs.get))`,
        'A call takes four minutes. Count each mistake with `240` seconds.',
        'seconds_per_mistake = 0      ~> seconds_per_mistake = 240    ',
        'Better: Form A',
      ),
    ),
  ],
  1263: [
    hands(
      'Find Kim in the data',
      'Twenty people answered a survey, without names. You know your neighbor Kim’s age and address, and that’s enough. Make the data coarser until nobody can be found, but keep it useful.',
      sim(
        'anon',
        {},
        'At least 3 people in every group, and 40 of 100 points left for research.',
        'least>=3 use>=40',
      ),
    ),
    hands(
      'Count the people who stand alone',
      'The query groups people by age and area, and lists only the groups with a single person. Every line of the result is somebody you could find.',
      sql(
        `-- Who's alone in their group?
SELECT age AS years, area, COUNT(*) AS people
FROM survey
GROUP BY years, area
HAVING COUNT(*) = 1`,
        'Round the age down to tens: `age / 10 * 10`. Only one person is left.',
        'age AS years ~> age / 10 * 10 AS years',
        '60 | north | 1',
        `survey(person, age, area): 1, 31, north; 2, 34, north; 3, 38, north; 4, 42, south; 5, 47, south; 6, 44, south; 7, 52, north; 8, 55, north; 9, 63, north`,
      ),
    ),
  ],
  1264: [
    hands(
      'Three weeks, four questions',
      'Two of the seven studies tell you almost nothing, though they’re popular because they’re cheap. Choose the ones that answer all four questions, and mind the days.',
      sim(
        'followup',
        {},
        'Bring all four questions to 30 or less, within 13 days.',
        'doubt<=30 days<=13',
      ),
    ),
    hands(
      'The average that hides somebody',
      'Results from the station. On average, machine B is faster, and the case seems closed. Take the same numbers apart before you decide.',
      js(
        `const visits = [
  { machine: "A", who: "sighted", seconds: 41, count: 90 },
  { machine: "A", who: "low vision", seconds: 58, count: 10 },
  { machine: "B", who: "sighted", seconds: 33, count: 90 },
  { machine: "B", who: "low vision", seconds: 104, count: 10 },
]
// Everything with the same label goes into one group.
const label = (v) => v.machine

const total = {}
for (const v of visits) {
  const t = total[label(v)] ??= { seconds: 0, count: 0 }
  t.seconds += v.seconds * v.count
  t.count += v.count
}
for (const [name, t] of Object.entries(total))
  console.log(name, "takes", (t.seconds / t.count).toFixed(1), "s")`,
        'Group by machine *and* person: `v.machine + ", " + v.who`.',
        '(v) => v.machine ~> (v) => v.machine + ", " + v.who',
        'B, low vision takes 104.0 s',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
