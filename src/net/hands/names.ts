import { hands, sim, type Page } from '../../read/model.ts'
import { online } from '../web.ts'
import { python, js, shell } from '../../run/model.ts'

export default {
  1281: [
    hands(
      'Take an address apart',
      'Edit the address and watch the page change. Below it, you can see what a name server hears, what the shop hears, and what stays with you.',
      sim(
        'url',
        {},
        'Ask the shop for blue lamps, and let the page open at the reviews.',
        'blue=1 reviews=1 shop=1',
      ),
    ),
    hands(
      'Let the machine find the seams',
      'Every browser has a tool that cuts an address into its parts. It also puts on the disguises, so that a wish with a space or an ampersand arrives in one piece.',
      js(
        `const address = new URL("https://shop.example/search")

// searchParams disguises special signs by itself.
address.searchParams.set("q", "Cups & Co")
address.searchParams.set("max", "20")

console.log("full:", address.href)
console.log("machine:", address.hostname)
console.log("sent along:", address.search)
console.log("read back:", address.searchParams.get("q"))`,
        'Search for `"tea? yes!"` and see which signs get a disguise.',
        '"Cups & Co" ~> "tea? yes!"',
        'read back: tea? yes!',
      ),
    ),
  ],
  1282: [
    hands(
      'Send the resolver around',
      'Ask for a name and follow the questions. Then ask for another one. The notebook below shows what the resolver already knows and for how long.',
      sim(
        'resolve',
        {},
        'Find a name that needs just one question outside, thanks to what’s remembered.',
        'out=1',
      ),
    ),
    hands(
      'Walk down from the root',
      'With `+trace`, the program does the resolver’s work itself and prints every stop. The second command asks the short way.',
      shell(
        `# Start at the very top and go down.
dig +trace shop.example

# Now let the resolver do it.
dig +short shop.example`,
        'Look up `tea.example` the short way, too.',
        'dig +short shop.example ~> dig +short shop.example\\ndig +short tea.example',
        '198.51.100.7',
        `@name shop.example A 203.0.113.10 300
@name tea.example A 198.51.100.7 300
@ns shop.example ns1.shop.example
@ns tea.example ns1.names.example`,
      ),
    ),
  ],
  1283: [
    hands(
      'Change the number and wait',
      'Eight name servers remember the old number, each for as long as it was told to. Change it, let time pass, and see who follows first.',
      sim(
        'stale',
        {},
        'Get everybody to the new number within 10 minutes, with no more than 60 questions an hour.',
        'last<=10 asks<=60',
      ),
    ),
    hands(
      'A memory with a best-before date',
      'This small resolver keeps each answer for a fixed time. `now()` tells the time in milliseconds, and `sleep()` lets it pass.',
      online(
        `let number = '203.0.113.10'
server('names.example', 40, () => { const said = number; number = '198.51.100.7'; return said })`,
        `const keepFor = 5 * 60 * 1000    // five minutes
const memory = new Map()

async function lookUp(name) {
  const known = memory.get(name)
  if (known && known.until > now()) return known.number + " (remembered)"
  // Too old or never asked: go and ask.
  const answer = await fetch("https://names.example/" + name)
  const number = await answer.text()
  memory.set(name, { number, until: now() + keepFor })
  return number + " (asked)"
}

for (const minute of [0, 1, 2, 3]) {
  console.log("minute", minute, await lookUp("shop.example"))
  await sleep(60 * 1000)
}`,
        'The number changed after the first question. Keep answers for only `2` minutes and see when the new one shows up.',
        '5 * 60 * 1000 ~> 2 * 60 * 1000',
        'minute 2 198.51.100.7 (asked)',
      ),
    ),
  ],
  1284: [
    hands(
      'Repair a zone',
      'Five records decide what works for this shop, and most of them are wrong. Change one after the other and watch the four testers.',
      sim('records', {}, 'Get all four testers to say yes.', 'works=4'),
    ),
    hands(
      'Ask for a certain type',
      'You get what you ask for. Without a type, `dig` wants the number of the website. For everything else, you have to name the type.',
      shell(
        `# Where is the website?
dig +short shop.example

# Who takes the mail, and where is that machine?
dig +short shop.example MX
dig +short mail.shop.example`,
        'Also ask for the notes, with the type `TXT`.',
        'dig +short mail.shop.example ~> dig +short mail.shop.example\\ndig +short shop.example TXT',
        'v=spf1',
        `@name shop.example A 203.0.113.10 300
@name shop.example MX mail.shop.example 3600
@name mail.shop.example A 203.0.113.25 3600
@name shop.example TXT "v=spf1 a:mail.shop.example -all" 3600`,
      ),
    ),
  ],
  1285: [
    hands(
      'Plan the move',
      'The blue area shows who still goes to the old server, and red ones find it closed. Decide when to shorten the keeping time and how long the old server stays on.',
      sim(
        'moving',
        {},
        'Move without losing a single visitor, and switch the old server off after at most an hour.',
        'lost=0 keep<=1',
      ),
    ),
    hands(
      'Count the stragglers',
      'A thousand resolvers asked at random moments, each before the move. The program counts how many still hold the old answer some hours later.',
      python(
        `import random

ttl_hours = 24
resolvers = 1000

# When did each of them ask, counted back from the move?
asked = [random.uniform(0, ttl_hours) for r in range(resolvers)]

for hours_later in [0, 1, 6, 12, 24]:
    # An answer is good for ttl_hours after it was given.
    still_old = sum(a + hours_later < ttl_hours for a in asked)
    print(f"{hours_later:2} hours later: {still_old} go to the old one")`,
        'See what a keeping time of a single hour does.',
        'ttl_hours = 24 ~> ttl_hours = 1',
        ' 1 hours later: 0 go to the old one',
      ),
    ),
  ],
  1286: [
    hands(
      'Send nine cities home',
      'Each line shows where a city is sent, and its color says to whom. Choose a rule for the name server. Then tap a data center to switch it off.',
      sim(
        'answers',
        {},
        'Stop one data center and still serve all nine cities, with fewer than 110 ms on average.',
        'failed=0 down>=1 ping<110',
      ),
    ),
    hands(
      'Pick the nearest one alive',
      'This is what happens for each question. First, everybody who didn’t answer the last check is taken off the list. Then the nearest one wins.',
      js(
        `const centers = [
  { name: "Frankfurt", ms: 22, alive: true },
  { name: "New York", ms: 81, alive: true },
  { name: "Singapore", ms: 165, alive: true },
]

function answerFor(visitor) {
  const healthy = centers.filter(c => c.alive)
  healthy.sort((a, b) => a.ms - b.ms)
  // Nobody left? Then better a guess than silence.
  const best = healthy[0] ?? centers[0]
  return visitor + " goes to " + best.name + ", " + best.ms + " ms"
}

console.log(answerFor("Paris"))`,
        'Let Frankfurt fail its check with `alive: false`.',
        '{ name: "Frankfurt", ms: 22, alive: true } ~> { name: "Frankfurt", ms: 22, alive: false }',
        'Paris goes to New York, 81 ms',
      ),
    ),
  ],
  1287: [
    hands(
      'Who does this name belong to?',
      'Type any name. The marked part is the one that somebody bought, and everything in front of it can be made up.',
      sim(
        'lookalike',
        {},
        'Build a name that begins with mybank.example and still belongs to somebody else.',
        'front=1 foreign=1 odd=0',
      ),
    ),
    hands(
      'What a password manager checks',
      'It doesn’t look at logos or colors. It finds the owner of the name and compares it with the one it has saved.',
      python(
        `saved_for = "mybank.example"

def owner(name):
    # The last two parts were bought. The rest is free.
    return ".".join(name.split(".")[-2:])

visits = [
    "login.mybank.example",
    "mybank.example.help-desk.example",
    "mybаnk.example",
]
for name in visits:
    foreign = [letter for letter in name if ord(letter) > 127]
    same = owner(name) == saved_for
    print("fill in" if same else "stay silent", name, foreign or "")`,
        'Add `"help.mybank.example",` to the visits. Does the manager trust it?',
        '"mybank.example.help-desk.example", ~> "mybank.example.help-desk.example",\\n    "help.mybank.example",',
        'fill in help.mybank.example',
      ),
    ),
  ],
  1288: [
    hands(
      'Four shops, four reasons',
      'Each of these shops is closed for another reason. Pick one, ask the terminal some questions, and then choose the repair that fits what you found.',
      sim('vanished', {}, 'Bring all four shops back.', 'open=4'),
    ),
    hands(
      'Build a watchdog',
      'It visits each shop once and tells you which step failed. A program like this, run every minute, would have called you before the customers did.',
      online(
        `server('tea.example', 40, () => 'Tea from nine countries')
server('book.example', 40, () => ({ status: 500, body: 'Oops' }))`,
        `const shops = ["tea.example", "book.example", "lamp.example"]
let trouble = 0

for (const shop of shops) {
  try {
    const answer = await fetch("https://" + shop)
    // ok is only true for codes from 200 to 299.
    console.log(shop, answer.ok ? "fine" : "says " + answer.status)
    if (!answer.ok) trouble++
  } catch (error) {
    // No answer at all: look at the name first.
    console.log(shop, "is silent:", error.message)
    trouble++
  }
}
console.log(trouble, "need a look")`,
        'Let it watch only `tea.example` and see what a quiet morning looks like.',
        '["tea.example", "book.example", "lamp.example"] ~> ["tea.example"]',
        '0 need a look',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
