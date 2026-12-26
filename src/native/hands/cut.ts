import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'
import { online } from '../../net/web.ts'

export default {
  1651: [
    hands(
      'Follow one bad day',
      'Posy sells bouquets online. In these 24 hours, a machine dies, a new version goes out, and at five in the afternoon, everybody remembers an anniversary.',
      sim(
        'badday',
        {},
        'Lose at most 10 orders with only three of the four changes. Which one can wait?',
        'lost<=10 changes<=3',
      ),
    ),
    hands(
      'Whose memory is it?',
      'Two copies of the shop are running. Ana’s first click lands on the left one, her second click on the right one. Each copy writes the basket into its own memory.',
      js(
        `const store = new Map()  // one small store for all copies

const startCopy = () => {
  const memory = new Map()  // only this copy can see it
  return (person, flower) => {
    const baskets = memory  // try store
    const basket = baskets.get(person) ?? []
    if (flower) basket.push(flower)
    baskets.set(person, basket)
    return basket.join(', ')
  }
}
const left = startCopy(), right = startCopy()

left('Ana', 'roses')
right('Ana', 'tulips')
console.log('Ana sees:', left('Ana'))`,
        'Keep the baskets in the shared `store` instead.',
        'const baskets = memory  // try store ~> const baskets = store',
        'Ana sees: roses, tulips',
      ),
      'With the store, any copy can take the next click. And if one of them dies, nothing that belongs to Ana dies with it.',
    ),
  ],
  1652: [
    hands(
      'The station on Fridays',
      'Three teams finish changes all the time, but one train takes all of them out, every seventh day. If a single wagon is broken, it stays in the station.',
      sim(
        'train',
        {},
        'Get the wait below two days, with all six teams. Then see what happens when many changes need two teams.',
        'wait<2 teams=6',
      ),
    ),
    hands(
      'How likely is a good Friday?',
      'Three in a hundred changes have a mistake. That sounds harmless. Now put forty of them into one release, and all forty have to be fine.',
      python(
        `good_change = 0.97          # 3 in 100 are broken
changes_per_release = 40    # try 2

# The train only leaves if every single change is fine.
on_time = good_change ** changes_per_release
print("leaves on time:", round(100 * on_time), "%")

chart([round(100 * good_change ** n) for n in range(1, 61)],
      "on time in %, with 1 to 60 changes")`,
        'Send out only `2` changes at a time.',
        'changes_per_release = 40    # try 2 ~> changes_per_release = 2',
        'leaves on time: 94 %',
      ),
      'The changes haven’t become any better. There are just fewer of them that can hold each other up.',
    ),
  ],
  1653: [
    hands(
      'One big rose for everybody',
      'So far, there’s one table called Rose, and all three places read all of it. Take away what a place doesn’t need. The cards below show whether it can still do its job.',
      sim(
        'threeroses',
        {},
        'Only one fact should have several owners, and every card has to be complete.',
        'shared<=1 missing=0',
      ),
    ),
    hands(
      'A translator at the door',
      'Since this morning, the florist’s program measures stems in millimeters. In Posy’s shop, exactly one function knows the florist’s words. Everything behind it only knows the shop’s own.',
      js(
        `// This is what the florist's program sends since today.
const fromFlorist = { id: 4711, stem_mm: 600, cut: 'Monday' }

// The only place in the shop that knows the florist's words
const translate = (rose) => ({
  number: rose.id,
  length: rose.stem_cm + ' cm',  // change this line
})

const rose = translate(fromFlorist)
console.log(\`Rose \${rose.number}, \${rose.length} long\`)`,
        'Read `stem_mm`, and divide it by 10.',
        "rose.stem_cm + ' cm',  // change this line ~> rose.stem_mm / 10 + ' cm',",
        'Rose 4711, 60 cm long',
      ),
      'One line, in one place. Without the translator, you’d be looking for `stem_cm` in the catalog, the basket and the invoice.',
    ),
  ],
  1654: [
    hands(
      'Pull the lines apart',
      'Nine jobs, and the lines show which of them were changed together over the last months. Right now, they’re sorted by shelf, not by work.',
      sim(
        'thinline',
        {},
        'Use three colors and at most four jobs for each. No more than ten changes may cross a border.',
        'crossing<=10 parts=3 biggest<=4',
      ),
    ),
    hands(
      'Ask the history',
      'Your version control knows where to cut. Each line in this list is one change with the jobs it touched. The program counts how many of them needed more than one team.',
      python(
        `changes = ["basket cards", "stock calendar", "stock calendar",
           "basket stock", "pay invoice", "stock calendar",
           "calendar route", "pay basket"]

home = {"basket": "shop", "cards": "shop",
        "pay": "money", "invoice": "money",
        "stock": "shop",        # try florists
        "calendar": "florists", "route": "florists"}

crossing = 0
for change in changes:
    teams = {home[job] for job in change.split()}
    if len(teams) > 1:
        crossing += 1
        print(change, "->", " and ".join(sorted(teams)))
print(crossing, "of", len(changes), "changes need two teams")`,
        'Give `stock` to the `florists`.',
        '"stock": "shop",        # try florists ~> "stock": "florists",',
        '2 of 8 changes need two teams',
      ),
      'Moving one job has halved the talking. You can do the same with your own project: `git log --name-only` prints the list.',
    ),
  ],
  1655: [
    hands(
      'Move the prices away',
      'The page with thirty bouquets asks for thirty prices. While they’re in the same program, that’s over before you notice. Move them out, and watch the bars.',
      sim(
        'chattycalls',
        {},
        'Put the prices in another house, and still have the page with 30 bouquets ready within 10 milliseconds.',
        'ms<=10 items>=30 city=1',
      ),
    ),
    hands(
      'Five questions or one',
      'Each trip to the price service takes 12 milliseconds, there and back. The loop below makes one trip for each flower.',
      online(
        `const cents = { rose: 490, tulip: 190, lily: 420, iris: 260, daisy: 90 }
server('prices.example', 12, (ask) => ask.path.slice(1).split(',').map((name) => cents[name]).join(' '))`,
        `const flowers = ['rose', 'tulip', 'lily', 'iris', 'daisy']
const questions = flowers  // try [flowers.join(',')]

const prices = []
for (const question of questions) {
  const answer = await fetch('https://prices.example/' + question)
  prices.push(await answer.text())
}

console.log('prices in cents:', prices.join(' '))
console.log(questions.length, 'trips,', now(), 'ms')`,
        'Put all five names into one question.',
        "const questions = flowers  // try [flowers.join(',')] ~> const questions = [flowers.join(',')]",
        '1 trips, 12 ms',
      ),
      'The prices are the same, in the same order. Only the road got shorter.',
    ),
  ],
  1656: [
    hands(
      'Which shortcut hurts most?',
      'Five rooms in one program. Each red line reads another room’s tables directly, because that was quicker to write on a Friday. Closing one takes two days of work.',
      sim(
        'walls',
        {},
        'With eight days of work, bring the breakdowns below 7 a year.',
        'broken<=7 days<=8',
      ),
    ),
    hands(
      'A guard that reads imports',
      'In one program, nothing stops anybody from reaching into another room. So let a small test do it. It runs with every change, and complains about shortcuts.',
      js(
        `const uses = {
  'basket/add.js': ['stock/desk'],
  'delivery/plan.js': ['stock/tables'],  // change to the desk
  'stock/count.js': ['stock/tables'],
}

let shortcuts = 0
for (const [file, parts] of Object.entries(uses)) {
  const room = file.split('/')[0]
  for (const part of parts) {
    // Your own drawers are fine. Elsewhere, only the desk is open.
    if (part.startsWith(room) || part.endsWith('/desk')) continue
    shortcuts++
    console.log(\`\${file} reaches into \${part}\`)
  }
}
console.log('shortcuts:', shortcuts)`,
        'Let `delivery/plan.js` ask at `stock/desk`.',
        "'delivery/plan.js': ['stock/tables'],  // change to the desk ~> 'delivery/plan.js': ['stock/desk'],",
        '/^shortcuts: 0/',
      ),
      'Twenty lines, and the walls hold even when everybody’s in a hurry. Stock may still open its own drawers.',
    ),
  ],
  1657: [
    hands(
      'Six paths, one after the other',
      'In front of both programs, there’s a door that knows each path. It can send nobody, a few people or everybody to the new program. Two of the paths have a mistake that nobody has found yet.',
      sim(
        'vine',
        {},
        'Move all six paths completely, and let at most 10 people see an error.',
        'moved=6 hurt<=10',
      ),
    ),
    hands(
      'The door in five lines',
      'This is all it takes to split the visitors. The number of a person decides on which side they end up, so nobody jumps back and forth between two programs.',
      js(
        `const share = {
  '/photos': 100,
  '/prices': 5,
  '/basket': 0,  // try 20
}
// The same person always ends up on the same side.
const isNew = (path, person) => person % 100 < share[path]

for (const path in share) {
  let count = 0
  for (let person = 1; person <= 1000; person++)
    if (isNew(path, person)) count++
  console.log(path, '->', count, 'of 1000 people use the new one')
}`,
        'Send `20` percent of the baskets to the new program.',
        "'/basket': 0,  // try 20 ~> '/basket': 20,",
        '/basket -> 200 of 1000',
      ),
      'And the way back is just as short: write a 0 again.',
    ),
  ],
  1658: [
    hands(
      'Eleven jobs, up to five programs',
      'Tap a job to move it to the next program. Each program costs a day and a half of care a month, each trip between them costs time, and two teams in one program wait for each other.',
      sim(
        'cutshop',
        {},
        'Keep the first three bars left of their marks, and let Photos grow without company.',
        'wait<=8 ms<=150 care<=6 waste=0',
      ),
    ),
    hands(
      'Look for the pair that crosses',
      'The table `changes` has one row for each job that a change touched, and the program it lives in. The query puts two jobs of the same change next to each other, and counts.',
      sql(
        `SELECT a.job AS one, b.job AS other,
       COUNT(*) AS together
FROM changes AS a
JOIN changes AS b
  ON  a.change = b.change
  AND a.job < b.job
  -- try AND a.program <> b.program
GROUP BY a.job, b.job
ORDER BY together DESC
LIMIT 1;`,
        'Only count pairs from two different programs.',
        '-- try AND a.program <> b.program ~> AND a.program <> b.program',
        '/catalog \\| prices \\| 3/',
        `CREATE TABLE changes (change INTEGER, job TEXT, program TEXT);
INSERT INTO changes VALUES
(1,'invoices','money'),(1,'payment','money'),(2,'invoices','money'),(2,'payment','money'),
(3,'invoices','money'),(3,'payment','money'),(4,'invoices','money'),(4,'payment','money'),
(5,'catalog','shop'),(5,'prices','money'),(6,'catalog','shop'),(6,'prices','money'),
(7,'catalog','shop'),(7,'prices','money'),(8,'routes','delivery'),(8,'stock','florists'),
(9,'routes','delivery'),(9,'stock','florists'),(10,'basket','shop'),(10,'catalog','shop');`,
      ),
      'Invoices and payments change together most, and that’s fine: they live together. Catalog and prices don’t. One of the two may be in the wrong place.',
    ),
  ],
} as Record<number, [Page, Page]>
