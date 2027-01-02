import { hands, sim, type Page } from '../../read/model.ts'
import { html, js, python, sql } from '../../run/model.ts'

export default {
  3143: [
    hands(
      'A day, written down by others',
      'You’re pregnant, and so far, only you and your doctor know. This is an ordinary Tuesday. Switch things off until nobody else can tell.',
      sim('cyTrail', {}, 'Keep your secret, but leave the phone *on*.', 'secret<=0 phone>=1'),
      'You don’t have to disappear to have a secret. Usually one or two sources give it away. It’s worth knowing which.',
    ),
    hands(
      'Three lists and one address',
      'Each shop knows a little. A company that trades in data buys all three lists and puts them together. The key is your email address.',
      python(
        `# Many mail programs let you write ana+shop@mail. It still arrives.
def address(shop):
    return "ana@mail"   # try: "ana+" + shop + "@mail"

lists = [
    (address("pharmacy"), "vitamins for two"),
    (address("furniture"), "one crib, white"),
    (address("insurance"), "asked about hospitals"),
    ("ben@mail", "a fishing rod"),
]

people = {}
for email, fact in lists:
    people.setdefault(email, []).append(fact)

for email, facts in people.items():
    print(email, "→", ", ".join(facts))`,
        'Give each shop an address of its *own*.',
        '"ana@mail"   # try: "ana+" + shop + "@mail" ~> "ana+" + shop + "@mail"',
        'ana+furniture@mail → one crib, white',
      ),
      'A company that knows this trick simply cuts off everything after the plus sign. Services that invent a random address for each shop are better. They’re built into many phones by now.',
    ),
  ],
  3144: [
    hands(
      'Who writes to whom',
      'Nine people, and only the number of letters between them. No names of topics, no content. Tap on somebody to take them away, and see what falls apart.',
      sim(
        'cyEnvelope',
        {},
        'Split the nine into *three* groups by taking away one.',
        'groups>=3 gone<=1',
      ),
      'You’ve found the most important person in this circle without having read a word. In 1775, the British in Boston would’ve loved to have this picture.',
    ),
    hands(
      'Five clubs and one person in the middle',
      'You only have the lists of members. That’s enough to find out who carries news from one club to the next.',
      python(
        `clubs = {
    "chess":  ["Ana", "Ben", "Margit", "Hedda"],
    "choir":  ["Yara", "Margit", "Romy", "Ruben"],
    "rowing": ["Lorenz", "Jasper", "Margit"],
    "bridge": ["Ana", "Ben", "Hedda"],
    "theater": ["Yara", "Romy", "Ruben"],
}

def score(name):
    mine = [members for members in clubs.values() if name in members]
    return len(mine)  # try: len({n for club in mine for n in club}) - 1

everybody = {name for members in clubs.values() for name in members}
for name in sorted(everybody, key=lambda n: (-score(n), n))[:4]:
    print(score(name), name)`,
        'Count how many different *people* each of them meets.',
        'len(mine)  # try: len({n for club in mine for n in club}) - 1 ~> len({n for club in mine for n in club}) - 1',
        '/8 Margit/',
      ),
      'Margit isn’t the boss of anything. But whatever’s said in the chess club reaches the rowers through Margit. And whoever wants to silence all of them knows now where to begin.',
    ),
  ],
  3145: [
    hands(
      'The same label on every page',
      'Visit the four pages. Each of them shows a tiny picture that comes from the same ad company. Watch what it writes into its notebook.',
      sim('cyShops', {}, 'Visit all *four* websites, and nobody can connect them.', 'most<=1 sites>=4'),
      'A jar for each website is the best of both worlds. Your shopping cart still works, and the company in the middle meets a stranger each time.',
    ),
    hands(
      'The server behind the tiny picture',
      'This is how little it takes. Each page asks for the picture, and the browser sends along whatever’s in the jar. The server does the rest.',
      js(
        `const notebook = {}
let customers = 0

// The ad company's server
function tinyPicture(cookie, page) {
  const label = cookie ?? 'visitor-' + ++customers
  notebook[label] = [...(notebook[label] ?? []), page]
  return label                  // "Please keep this cookie"
}

// Your browser
const jars = {}
function visit(page) {
  const jar = 'all'             // try: const jar = page
  jars[jar] = tinyPicture(jars[jar], page)
}

const day = ['news', 'shoes', 'clinic', 'news', 'loans']
for (const page of day) visit(page)
for (const name in notebook) console.log(name, notebook[name].join(', '))`,
        'Use a jar of its own for each *page*.',
        "'all'             // try: const jar = page ~> page",
        'visitor-1 news, news',
      ),
      'The news still recognizes you when you come back. That’s what cookies were made for. What’s gone is the thread *between* the pages.',
    ),
  ],
  3146: [
    hands(
      'How many people look like you?',
      'Eight million people live in this city. Each thing that your browser tells about itself leaves fewer of them. Make your answers more ordinary, one at a time.',
      sim('cyFace', {}, 'Hide among at least *10,000* people.', 'alike>=10000'),
      'It’s not enough to hide the strangest thing. Six small ones add up. That’s why browsers that take this seriously give everybody exactly the same answers.',
    ),
    hands(
      'The face of your own browser',
      'This program asks the browser you’re using right now. Any website can do the same, without asking you. Here, nothing is sent anywhere.',
      html(
        `<p id="face"></p>
<script>
const everybodyElse = false   // try true

const facts = everybodyElse
  ? ['English', 'UTC', '1000 × 900', 4]
  : [
      navigator.languages.join(' '),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      screen.width + ' × ' + screen.height,
      navigator.hardwareConcurrency,
      navigator.userAgent,
    ]

let number = 7
for (const sign of facts.join('|'))
  number = (number * 31 + sign.charCodeAt(0)) % 999999937

face.innerText = facts.join('\\n')
console.log('Your number on every website:', number)
</script>`,
        'Answer like *everybody else*.',
        'false   // try true ~> true',
        'Your number on every website: 481036385',
      ),
      'Run it twice, and the number stays the same. Delete all your cookies, and it’s *still* the same. Now everybody who switches to “true” has the same number, and it’s worth nothing anymore.',
    ),
  ],
  3147: [
    hands(
      'A list without names',
      'A clinic wants to publish its data for research, without names, of course. Red means: this person’s the only one with this age, this code and this pet.',
      sim(
        'cyNames',
        {},
        'Nobody’s in a group of fewer than *three*, and no group shares one illness.',
        'small>=3 same<=0',
      ),
      'The stricter you are, the less the list says. There’s no setting at which everybody’s safe and nothing is lost. Somebody has to decide, and it should be somebody who knows that.',
    ),
    hands(
      'Put a name back on',
      'The first table comes from the clinic and has no names. The second one is a public list of voters. Lay them side by side.',
      sql(
        `-- What the clinic publishes
CREATE VIEW published AS
SELECT id, substr(birth, 1, 10) AS birth,   -- try 1, 3
       code, illness
FROM patients;

-- Who fits? Only count the ones who fit exactly once.
SELECT MAX(name) AS name, illness
FROM published
JOIN voters ON voters.code = published.code
           AND voters.birth LIKE published.birth || '%'
GROUP BY id
HAVING COUNT(*) = 1;`,
        'Publish only the *decade* of birth.',
        '1, 10) AS birth,   -- try 1, 3 ~> 1, 3) AS birth,',
        'no rows',
        'patients(id, birth, code, illness): 1, 1971-07-31, 20138, heart; 2, 1988-04-02, 20138, insomnia; 3, 1985-11-19, 20140, allergy\nvoters(name, birth, code): Anselm, 1971-07-31, 20138; Ottilie, 1979-02-14, 20138; Leonie, 1988-04-02, 20138; Ruben, 1981-09-09, 20138; Edda, 1985-11-19, 20140; Balthasar, 1983-01-05, 20140',
      ),
      'In 1997, a student in Massachusetts did exactly that with two real lists, and found the health record of the governor.',
    ),
  ],
  3148: [
    hands(
      'Two averages too many',
      'The Marabou’s program never says what a single person earns. It only answers with averages, and only for five people or more. Find a wage anyway.',
      sim('cyAsk', {}, 'Find out what *one* person earns, to the euro.', 'known>=1'),
      'Each answer was allowed, and together, they weren’t. Now switch on the random amount and try the same trick again.',
    ),
    hands(
      'A program with a memory',
      'Each question has to be about at least five people. That sounds safe. But what about the *difference* between two questions?',
      python(
        `wages = {"Ana": 2810, "Ben": 2640, "Edda": 3120, "Romy": 2590,
         "Hedda": 3890, "Kaspar": 3475, "Samir": 3660}
earlier = []
remember = False   # try True

def total(group):
    if len(group) < 5:
        return None
    for old in earlier:
        if remember and 0 < len(old ^ group) < 5:
            return None
    earlier.append(group)
    return sum(wages[name] for name in group)

everybody = total(set(wages))
without = total(set(wages) - {"Kaspar"})
print("All seven:", everybody)
print("Without Kaspar:", without or "no answer, too close to an old one")
if without:
    print("So Kaspar earns", everybody - without)`,
        'Let it *remember* what it has already said.',
        'False   # try True ~> True',
        'no answer, too close to an old one',
      ),
      'It helps, but not for long. With five or six questions that overlap cleverly, you get there anyway, and two people can share the questions. A different idea is needed. It comes in the next unit.',
    ),
  ],
  3149: [
    hands(
      'Where the dots sleep',
      'This is a week of one phone, sold by a weather app. No name, no number, only dots. Look at the nights first, and then make the dots coarser.',
      sim(
        'cyDots',
        {},
        'Look at the *night*, and hide the home among at least 100 others.',
        'homes>=100 night>=1 blur<=2',
      ),
      'The question is always the same: how many others could it be? One is a name. Five hundred is a neighborhood.',
    ),
    hands(
      'From a dot to a doorbell',
      'The program looks for the place where the phone is most often at night. Then it counts how many homes are in that square.',
      python(
        `from collections import Counter

# hour, meters to the east, meters to the north
dots = [(1, 1207, 2331), (3, 1204, 2333), (9, 2950, 410),
        (14, 1820, 1660), (23, 1206, 2329), (2, 1208, 2334),
        (10, 2955, 402), (4, 1205, 2332)]
homes = [(x, y) for x in range(0, 3000, 25) for y in range(0, 3000, 25)]

square = 20   # meters, try 500

def place(x, y):
    return x // square, y // square

nights = Counter(place(x, y) for hour, x, y in dots if hour < 6)
bed, times = nights.most_common(1)[0]
possible = [home for home in homes if place(*home) == bed]

print("It sleeps here", times, "times:", bed)
print("Homes in this square:", len(possible))`,
        'Round the dots to *500 meters* before you keep them.',
        '20   # meters, try 500 ~> 500',
        'Homes in this square: 400',
      ),
      'The rounding has to happen *before* the dots are stored or sold. Whoever keeps the exact ones and promises to round them later still has the exact ones.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
