import { online } from '../../net/web.ts'
import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1689: [
    hands(
      'The caretaker oversleeps',
      'Three towns, and a list that says how many copies of the shop belong in each. Change the list, crash a few copies, and send the caretaker to bed for a while.',
      sim(
        'caretaker',
        {},
        'Let at least two messages go unheard while the caretaker’s asleep, wake them up, and get back to no difference at all, with at least seven copies on the list.',
        'missed>=2 wrong=0 copies>=7',
      ),
    ),
    hands(
      'What does the list say?',
      'A caretaker in a few lines. Two copies crash one after the other, but only one message arrives, since the other was lost. The round comes every ten seconds anyway.',
      python(
        `want = 3
have = 3
messages = ["one crashed"]
have -= 2                      # really, it was two

for second in range(0, 40, 10):
    missing = len(messages)    # try want - have
    if missing > 0:
        have += 1
        messages = messages[1:]
    print(second, "s:", have, "of", want)`,
        'Count what’s missing, and not the messages: `want - have`.',
        'missing = len(messages)    # try want - have ~> missing = want - have',
        '30 s: 3 of 3',
      ),
      'It would also work after three days without electricity. Whoever compares doesn’t need to know what happened.',
    ),
  ],
  1690: [
    hands(
      'Five answers',
      'Before the form existed, a new service took a team about two weeks, and most of that went into files like these. Fill it in, and look at what comes out.',
      sim(
        'oneform',
        {},
        'Order a medium-sized service that customers can reach, with a database, and let the platform team improve the form.',
        'files=9 size=1 new=2',
      ),
    ),
    hands(
      'A form is a function',
      'It takes a few answers and hands back files. Three services have been made with it, and someone has found out that they should be spread over several zones.',
      js(
        `const form = ({ name, team, copies = 2 }) => \`
kind: Deployment
name: \${name}
team: \${team}
replicas: \${copies}
spread: no                  # try over three zones
\`
const services = [
  { name: 'photo-cards', team: 'cards' },
  { name: 'reminders', team: 'cards', copies: 3 },
  { name: 'stock', team: 'stock', copies: 6 },
]
for (const s of services) console.log(form(s).trim() + '\\n')`,
        'Change one line in the form: `spread: over three zones`.',
        'spread: no                  # try over three zones ~> spread: over three zones',
        '/(spread: over three zones[\\s\\S]*){3}/',
      ),
      'You changed one place, and it’s in three files. With thirty teams, that’s an afternoon instead of a quarter.',
    ),
  ],
  1691: [
    hands(
      'Eight at the gate',
      'These eight things arrive at the cluster today. Four of them are a real risk. Choose your rules, and let them only watch at first.',
      sim(
        'guardrails',
        {},
        'First, see what your rules would do without stopping anything. Then close the gate: nothing risky gets in, and nobody’s stopped for no reason.',
        'risky=0 wrong=0 stop=1 seen=1',
      ),
    ),
    hands(
      'A rule that helps',
      'A rule is a short check, plus a sentence for whoever fails it. Right now, the sentence is “forbidden”. What would you do with that at five on a Friday?',
      js(
        `const rules = [
  { ok: (s) => s.tag !== 'latest', say: 'Name a version, like 1.9.0' },
  { ok: (s) => s.copies >= 2, say: 'Set replicas to 2 or more' },
]
const sent = [
  { name: 'mail', tag: '2.2.7', copies: 2 },
  { name: 'search', tag: 'latest', copies: 1 },
]
for (const s of sent) {
  const broken = rules.filter((r) => !r.ok(s))
  if (!broken.length) { console.log(s.name, 'is in'); continue }
  console.log(s.name, 'was stopped')
  const hint = 'forbidden'  // try broken.map((r) => r.say).join('. ')
  console.log(hint)
}`,
        "Tell them how to fix it: `broken.map((r) => r.say).join('. ')`.",
        "const hint = 'forbidden'  // try broken.map((r) => r.say).join('. ') ~> const hint = broken.map((r) => r.say).join('. ')",
        'Name a version, like 1.9.0. Set replicas to 2 or more',
      ),
      'Both hints come at once, and not one after the other. That saves the team a second round.',
    ),
  ],
  1692: [
    hands(
      'Build a street',
      'All customers live in six cities, and an order needs four services. Decide how many clusters you’ll have, and what lives in each. Then turn off the light in one of them.',
      sim(
        'oneorten',
        {},
        'If one house goes dark, at most a third of the cities may notice it. Have a separate cluster for tests, and don’t spend more than 40 hours a month on all of them.',
        'hurt<=33 hours<=40 test=1',
      ),
    ),
    hands(
      'One house first',
      'Eight clusters need an update, and nobody knows yet that it’s broken. It goes out in waves. After each wave, somebody checks if the houses still have light.',
      python(
        `clusters = ["test", "Linz", "Graz", "Bregenz", "Vienna 1",
            "Vienna 2", "Salzburg", "Innsbruck"]
waves = [8]              # try [1, 1, 2, 4]

done = 0
for size in waves:
    now = clusters[done:done + size]
    done += size
    print("update:", ", ".join(now))
    print("dark! Stop here.")    # this update is broken
    break
print("towns without a shop:", done - 1)`,
        'Begin with a single house: `[1, 1, 2, 4]`.',
        'waves = [8]              # try [1, 1, 2, 4] ~> waves = [1, 1, 2, 4]',
        'towns without a shop: 0',
      ),
      'The first house is the one for tests. The next is a small town, and the big ones come last.',
    ),
  ],
  1693: [
    hands(
      'Five at the door',
      'Everybody here claims to be the shop. Two of them really are. Look at their passports, and decide what the payment service should ask.',
      sim(
        'passport',
        {},
        'Let both shops in, and none of the three strangers. Ask three questions at most.',
        'wrong=0 shut=0 checks<=3',
      ),
    ),
    hands(
      'The copied passport',
      'Somebody copied a passport this morning, and tries it out at noon. The payment service looks at the name and the stamp. Isn’t there something else in it?',
      online(
        '',
        `const real = { name: 'shop', stamp: 'office', until: 13 }
const copied = { name: 'shop', stamp: 'office', until: 9 }

server('payment.internal', 5, ({ headers }) => {
  const pass = JSON.parse(headers.passport)
  const hour = 12
  const valid = true          // try pass.until > hour
  return pass.stamp === 'office' && pass.name === 'shop' && valid
    ? 'Welcome, shop!' : { status: 401, body: 'Please get a new one.' }
})
for (const pass of [real, copied]) {
  const headers = { passport: JSON.stringify(pass) }
  const answer = await fetch('https://payment.internal/', { headers })
  console.log(answer.status, await answer.text())
}`,
        'Look at the date, too: `pass.until > hour`.',
        'const valid = true          // try pass.until > hour ~> const valid = pass.until > hour',
        '/200 Welcome, shop!\\n401 Please get a new one\\./',
      ),
      'A real passport also has a signature over the whole thing, so nobody can write a later hour into it.',
    ),
  ],
  1694: [
    hands(
      'Follow the note',
      'You’ve changed the payment service and want to try it out, in a shop with 40 services. A dozen others want the same today. Three ways to do it, and one of them needs everybody’s help.',
      sim(
        'ownshop',
        {},
        'Let at least 12 people test their own version at the same time, with 40 extra copies at most. Nobody may be in anybody’s way.',
        'people>=12 copies<=40 calm=100 mine=1',
      ),
    ),
    hands(
      'Hand it on',
      'Your browser sends a note along: “version ana”. The shop calls the basket, the basket calls payment, and payment decides by the note. But something’s getting lost.',
      online(
        `
server('payment.test', 10, ({ headers }) =>
  headers.baggage === 'version=ana' ? 'Ana’s new payment' : 'the usual payment')
`,
        `server('shop.test', 10, async ({ headers }) => {
  const note = { baggage: headers.baggage }
  const answer = await fetch('https://basket.test/', { headers: note })
  return answer.text()
})
server('basket.test', 10, async ({ headers }) => {
  const note = {}            // try { baggage: headers.baggage }
  const answer = await fetch('https://payment.test/', { headers: note })
  return answer.text()
})
const answer = await fetch('https://shop.test/', {
  headers: { baggage: 'version=ana' },
})
console.log('You’re talking to:', await answer.text())`,
        'Let the basket hand on `headers.baggage`, too.',
        'const note = {}            // try { baggage: headers.baggage } ~> const note = { baggage: headers.baggage }',
        'Ana’s new payment',
      ),
      'One service that forgets is enough. That’s why this belongs in the form that all services are made with.',
    ),
  ],
  1695: [
    hands(
      'Your first quarter',
      'You’re three people, you have eleven weeks, and 30 teams have wishes. Building everything takes nearly twice as long as you’ve got. The hours next to each idea are what people said in a meeting.',
      sim(
        'oneroad',
        {},
        'Save at least 200 hours a week, without forcing anybody.',
        'saved>=200 must=0 done=1',
      ),
    ),
    hands(
      'Loud, or expensive?',
      'Thirty teams were asked what annoys them, and for two weeks, somebody wrote down how much time things really take. Here are both lists in one table.',
      sql(
        `-- What should the platform team fix first?
SELECT what,
       votes,
       minutes * times AS minutes_a_week
FROM annoying
ORDER BY votes DESC       -- try minutes * times
LIMIT 3;`,
        'Sort by the time it costs: `minutes * times`.',
        'ORDER BY votes DESC       -- try minutes * times ~> ORDER BY minutes * times DESC',
        '/minutes_a_week\\nWaiting for a test shop/',
        `CREATE TABLE annoying (what TEXT, votes INTEGER, minutes INTEGER, times INTEGER);
INSERT INTO annoying VALUES
('The portal is ugly',21,2,30),
('Creating a new service',17,900,3),
('Too many colors in the logs',12,1,40),
('Waiting for a test shop',6,45,96),
('Asking for a database',4,240,16),
('Finding out who owns a service',9,15,40);`,
      ),
      'The things that people complain about are the ones they notice. The most expensive ones have become a habit.',
    ),
  ],
} as Record<number, [Page, Page]>
