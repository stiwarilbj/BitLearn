import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'
import { online } from '../../net/web.ts'

export default {
  1659: [
    hands(
      'Three readers, one answer',
      'The florists’ program answers a question, and three other programs take the answer apart. Change it, and watch what they show.',
      sim(
        'threereaders',
        {},
        'Make four changes, and don’t break any of the three. One of them has to learn something first.',
        'made>=4 broken=0',
      ),
    ),
    hands(
      'Compare two promises',
      'This little check reads the old and the new version of an answer. It doesn’t mind additions. It only complains about what somebody may be relying on.',
      python(
        `old = {"id": "number", "stem_cm": "number", "vase": "yes/no"}
new = {"id": "number",
       "stem_mm": "number",    # try adding "stem_cm" as well
       "vase": "yes/no"}

broken = []
for field, kind in old.items():
    if field not in new:
        broken.append(field + " is gone")
    elif new[field] != kind:
        broken.append(field + " is now a " + new[field])

print("added:", ", ".join(f for f in new if f not in old))
print("broken promises:", ", ".join(broken) or "none")`,
        'Keep `"stem_cm": "number"` next to the new field.',
        '"stem_mm": "number",    # try adding "stem_cm" as well ~> "stem_mm": "number", "stem_cm": "number",',
        'broken promises: none',
      ),
      'Let a check like this run with every change, and nobody has to remember the rule.',
    ),
  ],
  1660: [
    hands(
      'Every byte has a job',
      'Here’s an order as text, and below it, the same order in bytes. Both sides know that number 1 is the order and number 3 is the stems, so the names can stay at home.',
      sim(
        'wirebytes',
        {},
        'Send the weight as well, in at most 14 bytes, and don’t confuse the old program.',
        'bytes<=14 wrong=0 new=1',
      ),
    ),
    hands(
      'How a number shrinks',
      'Small numbers should take little room. So each byte carries seven bits of the number, and the eighth bit says whether there’s more to come.',
      js(
        `const stems = 12  // try 300

function pack(number) {
  const bytes = []
  while (number > 127) {
    bytes.push((number % 128) + 128)  // 128 means: more to come
    number = Math.floor(number / 128)
  }
  return [...bytes, number]
}

console.log(stems, 'stems:', pack(stems).join(' '))
for (const n of [127, 128, 16383, 16384])
  console.log(n, 'needs', pack(n).length, 'bytes')`,
        'Pack an order of `300` stems.',
        'const stems = 12  // try 300 ~> const stems = 300',
        '300 stems: 172 2',
      ),
      'Up to 127, one byte is enough. That’s why common numbers should be small ones.',
    ),
  ],
  1661: [
    hands(
      'More copies, same queue',
      'The shop asks for prices 600 times a minute, over connections that stay open. In minute 4, new copies of Prices start. Does anybody call them?',
      sim(
        'longcall',
        {},
        'Run six copies, and let none of them carry more than a fifth of the work. The calls mustn’t get slower.',
        'most<=20 idle=0 copies=6 ms=0',
      ),
    ),
    hands(
      'When does somebody choose?',
      'The network has a fair rule: the next connection goes to the next copy. The shop opens one connection in the morning, and then makes 300 calls.',
      js(
        `const copies = ['A', 'B', 'C']
const calls = { A: 0, B: 0, C: 0 }
let turn = 0

// The network picks a copy, but only when a connection opens.
const openConnection = () => copies[turn++ % 3]

const line = openConnection()
for (let call = 1; call <= 300; call++) {
  const copy = line  // try copies[call % 3]
  calls[copy]++
}

for (const name of copies)
  console.log(name, '#'.repeat(calls[name] / 10), calls[name])`,
        'Let the shop choose for each call: `copies[call % 3]`.',
        'const copy = line  // try copies[call % 3] ~> const copy = copies[call % 3]',
        '/A #+ 100\\nB #+ 100\\nC #+ 100/',
      ),
      'Nothing was wrong with the rule. It was just asked only once.',
    ),
  ],
  1662: [
    hands(
      'Keep the list fresh',
      'Four addresses, ten minutes. One copy dies, a new one arrives, and one is so busy for twelve seconds that it doesn’t say a word.',
      sim(
        'leases',
        {},
        'Let nobody call a dead address for more than 25 seconds, and don’t strike off a healthy one. The list can take 300 questions a minute.',
        'wrong<=25 kicked=0 asks<=300',
      ),
    ),
    hands(
      'Who hasn’t been heard from?',
      'The list notes when each copy last said “I’m here”. Whoever has been silent for too long gets struck off, without anybody checking.',
      python(
        `now = 1000                  # the clock, in seconds
last_sign = {"10.0.1.4": 998,
             "10.0.2.9": 955,
             "10.0.3.7": 991}

patience = 60               # try 15

for address, seen in last_sign.items():
    silent = now - seen
    if silent <= patience:
        print(address, "is on the list")
    else:
        print(address, "is struck off, silent for", silent, "s")`,
        'Only wait `15` seconds.',
        'patience = 60               # try 15 ~> patience = 15',
        '10.0.2.9 is struck off, silent for 45 s',
      ),
      'Nobody has to sign out. A machine that burns down can’t do that anyway.',
    ),
  ],
  1663: [
    hands(
      'Choose the question',
      'Four copies of the shop are asked every ten seconds how they are. Whoever gives a bad answer gets no visitors. Below, you’ll see what that does in three bad moments.',
      sim('howareyou', {}, 'Lose at most 1 percent on average, over all three.', 'lost<=1'),
    ),
    hands(
      'Three opinions about being well',
      'The photos are down for everyone, and copy C hangs. The first rule wants everything to be perfect.',
      js(
        `const copies = [
  { name: 'A', answers: true, photos: false },
  { name: 'B', answers: true, photos: false },
  { name: 'C', answers: false, photos: false },
]

// Who gets visitors?
const isWell = (copy) => copy.answers && copy.photos // try copy.answers

const open = copies.filter(isWell)
;['Ana', 'Ben', 'Cleo'].forEach((visitor, i) => {
  const copy = open[i % open.length]
  console.log(visitor, '->', copy ? 'page from ' + copy.name : '503')
})`,
        'Only ask what the copy can do something about: `copy.answers`.',
        'copy.answers && copy.photos // try copy.answers ~> copy.answers',
        '/Ana -> page from A\\nBen -> page from B\\nCleo -> page from A/',
      ),
      'The pages come without photos now. That’s still a lot better than no pages.',
    ),
  ],
  1664: [
    hands(
      'Move the chores out',
      'Every service has to encrypt its calls, repeat failed ones and measure how long they take. The question is where that code lives. Each color is a programming language.',
      sim(
        'assistants',
        {},
        'With 20 services: retries included, at most 1 GB of memory, and a new version within two days.',
        'services>=20 retries=1 mb<=1000 days<=2',
      ),
    ),
    hands(
      'An assistant in seven lines',
      'The function `getPrice` knows nothing about retries. The assistant wraps around it, and could do the same for any other function.',
      js(
        `let calls = 0
function getPrice(flower) {
  calls++
  if (calls % 3) throw Error('the line is down')  // works every 3rd time
  return flower + ' costs $4.90'
}

const assist = (job, tries) => (...question) => {
  for (let n = 1; n <= tries; n++) {
    try {
      return job(...question) + ' (try ' + n + ')'
    } catch {}
  }
  return 'gave up'
}

const price = assist(getPrice, 1)  // try 3
console.log(price('A rose'))
console.log(price('A tulip'))`,
        'Allow `3` tries.',
        'assist(getPrice, 1)  // try 3 ~> assist(getPrice, 3)',
        '/A rose costs \\$4\\.90 \\(try 3\\)\\nA tulip costs/',
      ),
      'A sidecar does the same thing, only outside the program. That’s why it doesn’t care about the language.',
    ),
  ],
  1665: [
    hands(
      'When the customer has left',
      'Five programs in a row, and each one waits for the next. The customer’s phone gives up after a while. Make Stock slow, and see who’s still working then.',
      sim(
        'travelclock',
        {},
        'Stock needs two seconds or more. Let nobody work in vain, and give the customer an answer anyway.',
        'wasted=0 happy=1 slow>=2000',
      ),
    ),
    hands(
      'Pass on what’s left',
      'The customer waits for half a second. The shop needs 150 of those milliseconds for itself, but it doesn’t tell Stock about any of that.',
      online(
        '',
        `async function stock(timeLeft) {
  if (timeLeft < 400) return 'about 40 roses, says the notebook'
  await sleep(400)  // count them one by one
  return 'exactly 38 roses'
}
async function shop(timeLeft) {
  await sleep(150)
  return stock(9999)  // try timeLeft - 150
}

const customerWaits = 500
const answer = await shop(customerWaits)
console.log(answer, 'after', now(), 'ms')
if (now() > customerWaits) console.log('But the customer has left.')`,
        'Tell Stock how much time is left: `timeLeft - 150`.',
        'return stock(9999)  // try timeLeft - 150 ~> return stock(timeLeft - 150)',
        'about 40 roses, says the notebook after 150 ms',
      ),
      'With the number, Stock can choose. Without it, Stock does its best, and that’s too slow.',
    ),
  ],
  1666: [
    hands(
      'Set the table for 4,000 people',
      'The home screen of the app needs six services. Decide for each part whether the screen waits for it. The percentages say how often it’s there in the end.',
      sim(
        'onescreen',
        {},
        'Meet all three limits in the table, and let at most one part come in later.',
        'slow<=250 broken<=0.5 parts>=5.7 jumps<=1 empty=0',
      ),
    ),
    hands(
      'Serve what’s ready',
      'All three kitchens start at the same time. `within` waits for a dish, but only for so long. After that, the plate stays empty.',
      online(
        '',
        `const kitchens = { bouquets: 60, reviews: 900, points: 80 }
const cook = (dish) => sleep(kitchens[dish]).then(() => dish)

// Whoever is first: the dish, or the clock
const within = (ms, dish) =>
  Promise.race([dish, sleep(ms).then(() => 'empty plate')])

const patience = 2000  // try 200
const table = await Promise.all(
  Object.keys(kitchens).map((dish) => within(patience, cook(dish))),
)
console.log(table.join(' | '))
console.log('served after', now(), 'ms')`,
        'Wait `200` milliseconds at most.',
        'const patience = 2000  // try 200 ~> const patience = 200',
        '/bouquets \\| empty plate \\| points\\nserved after 200 ms/',
      ),
      'One slow kitchen no longer decides when everybody gets to eat.',
    ),
  ],
} as Record<number, [Page, Page]>
