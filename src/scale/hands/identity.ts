import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1440: [
    hands(
      'Race three thieves',
      'Every line is made up of different characters. Move the length, and watch where the lines cross.',
      sim(
        'cracking',
        {},
        'Find a password without symbols that the fastest thief needs at least 100 years for.',
        'years>=100 symbols=0',
      ),
      'A few more letters beat every symbol. Four random words look like a lot and still aren’t enough.',
    ),
    hands(
      'Crack a password yourself',
      'This program tries every combination until it hits the right one, and counts. The password is yours to change.',
      python(
        `from itertools import product

password = "cab"        # try "zebra"
letters = "abcdefghijklmnopqrstuvwxyz"

tries = 0
for guess in product(letters, repeat=len(password)):
    tries += 1
    if "".join(guess) == password:
        break

print("found after", tries, "tries")
print("possible:", len(letters) ** len(password))`,
        'Make the password two letters longer, such as `zebra`. How many tries does it take?',
        'password = "cab"        # try "zebra" ~> password = "abbey"',
        '/possible: 11881376/',
      ),
      'Two more letters, and there are 676 times as many combinations. Your browser can feel that already.',
    ),
  ],
  1441: [
    hands(
      'Look at the stolen list',
      'Four people, four ways to store their passwords. Be the thief first, and read what you’ve got.',
      sim(
        'salted',
        {},
        'Make the thief need at least 20 years, while a sign-in takes 300 ms at most.',
        'years>=20 signIn<=300 twins=0',
      ),
      'With salt alone, two minutes are enough. The slowness does the work, and salt makes it count for each person.',
    ),
    hands(
      'Check without knowing',
      'The shop stores a salt and a fingerprint, and never the password. The loop makes guessing slow.',
      python(
        `from hashlib import sha256

def fingerprint(password, salt, rounds=300):
    mix = salt + password
    for _ in range(rounds):        # slow on purpose
        mix = sha256(mix.encode()).digest().hex()
    return mix[:12]

stored = {"ana": ("k3", fingerprint("sunshine", "k3")),
          "cleo": ("p1", fingerprint("sunshine", "p1"))}
print(stored)

typed = "sunshin"       # change it to sunshine
salt, right = stored["ana"]
print("welcome" if fingerprint(typed, salt) == right else "no")`,
        'Type the password correctly: `sunshine`.',
        'typed = "sunshin"       # change it to sunshine ~> typed = "sunshine"',
        '/^welcome$/',
      ),
      'Ana and Cleo have the same password, and you can’t tell from the list.',
    ),
  ],
  1442: [
    hands(
      'Defend the sign-in page',
      'A million pairs from another shop are being tried tonight. Give the thief more computers, then choose your defense.',
      sim(
        'stuffing',
        {},
        'Against at least 1,000 computers, keep it to 10 open accounts, and annoy no more than 10 of 100 customers.',
        'robots>=1000 opened<=10 annoyed<=10 reuse>=40',
      ),
      'Two quiet measures beat the puzzle. Most of your customers never notice them.',
    ),
    hands(
      'Spot the robot in the log',
      'Each address tried only a few times, so no limit was hit. Group the sign-ins by hour instead.',
      sql(
        `SELECT hour,
       COUNT(*) AS tries,
       COUNT(DISTINCT address) AS addresses,
       ROUND(100.0 * SUM(ok = 0) / COUNT(*)) AS failed
FROM signins
GROUP BY hour
-- try: HAVING failed > 50
ORDER BY hour`,
        'Show only the hours in which more than half of the tries failed.',
        '-- try: HAVING failed > 50 ~> HAVING failed > 50',
        '/failed\\n3[^0-9]+8[^0-9]+8[^0-9]+88/',
        `signins(hour, address, name, ok): 1, a1, ana, 1; 1, a2, ben, 0; 1, a2, ben, 1; 1, a3, cleo, 1; 2, a4, dev, 1; 2, a5, eli, 1; 2, a5, eli, 1; 3, b1, fay, 0; 3, b2, gus, 0; 3, b3, hana, 0; 3, b4, ivo, 0; 3, b5, jo, 1; 3, b6, kim, 0; 3, b7, lea, 0; 3, b8, max, 0; 4, a1, ana, 1; 4, a6, noor, 0; 4, a6, noor, 1`,
      ),
      'At 3 am, eight tries came from eight addresses, and nearly all of them failed. Only the whole picture shows it.',
    ),
  ],
  1443: [
    hands(
      'Set the clock wrong',
      'Phone and server never talk to each other, and still show the same number. Let time run, then move the phone’s clock.',
      sim(
        'onetime',
        {},
        'Let the server accept a phone that’s off by at least 40 seconds, without allowing more than one code on each side.',
        'off>=40 wide<=1 ok=1 steps=1',
      ),
      'These are real codes, calculated the way your app does it. Only the secret is shorter than usual.',
    ),
    hands(
      'Calculate the six digits',
      'Here’s the whole method. Both sides run it, each with its own clock.',
      python(
        `from hashlib import sha256

def code(secret, seconds):
    step = seconds // 30           # a new number every 30 seconds
    mix = sha256((secret + str(step)).encode()).digest().hex()
    return int(mix[:8], 16) % 1_000_000

secret = "curtain-and-ana-only"
phone, server = 1000, 1021     # two clocks, in seconds

print("phone ", code(secret, phone))
print("server", code(secret, server))
print("the same?", code(secret, phone) == code(secret, server))`,
        'The phone shows second 1,000. Bring the server’s clock closer, to 1015.',
        'phone, server = 1000, 1021 ~> phone, server = 1000, 1015',
        'the same? True',
      ),
      'As long as both clocks are in the same half minute, the number is the same. One second later, it’s completely different. Real apps mix a little more thoroughly.',
    ),
  ],
  1444: [
    hands(
      'Fall for it, three times',
      'Follow the link in the mail with a password, with six digits, and with a passkey. See who ends up inside.',
      sim(
        'bound',
        {},
        'Go to the fake page and get to the end without anything being stolen.',
        'fake=1 done=1 stolen=0',
      ),
      'You made the same mistake three times. Only one of the three ways forgives it.',
    ),
    hands(
      'Sign the address, too',
      'The key signs a random number together with the address. A fake page passes the number on, but its own address is in there.',
      js(
        `const shop = 'curtain.example'
const page = 'curta1n.example'    // try the real address
const number = 'random-7741'

// The browser adds the address, not the page
const signed = seal(number + '|' + page, 'secret in the phone')

// The shop checks against its own address
const expected = seal(number + '|' + shop, 'secret in the phone')
console.log('sent:    ', signed)
console.log('expected:', expected)
console.log(signed === expected ? 'welcome' : 'refused')`,
        'Put the real address in the second line, `curtain.example`.',
        "const page = 'curta1n.example'    // try the real address ~> const page = 'curtain.example'",
        'welcome',
        `const seal = (text, key) => { let a = 2166136261; for (const c of key + text + key) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return (a >>> 0).toString(16) }`,
      ),
      'A real passkey uses two halves of a key, so the shop can check without knowing the secret. The idea is the same.',
    ),
  ],
  1445: [
    hands(
      'Lose your phone',
      'On day 12, the phone is stolen. After two hours, you notice and sign out everywhere. Does it work?',
      sim(
        'signedin',
        {},
        'Sign in at most twice a month, let the thief stay no longer than 3 hours, look things up at most 10 times an hour, and protect the money.',
        'signIns<=2 thief<=3 lookups<=10 money<=0',
      ),
      'The sealed ticket alone can’t be taken back. Together with a number on a list, it can.',
    ),
    hands(
      'End all the others',
      'Ana changes the password after a break-in. Look at who’s still signed in afterwards.',
      sql(
        `UPDATE users SET password = 'new' WHERE name = 'ana';

-- Now end every session but the current one.
-- Remove the two dashes:
-- DELETE FROM sessions WHERE name = 'ana' AND id <> 7;

SELECT id, device, since
FROM sessions
WHERE name = 'ana'`,
        'End the other sessions: remove the two dashes in front of `DELETE`.',
        '-- DELETE FROM sessions ~> DELETE FROM sessions',
        '/^(?![^]*unknown)[^]*laptop/',
        `users(name, password): ana, old; ben, x
sessions(id, name, device, since): 3, ana, phone, March; 7, ana, laptop, today; 9, ana, unknown, last night; 4, ben, phone, May`,
      ),
      'Without that line, the new password doesn’t bother the thief at all. The session from last night is still good.',
    ),
  ],
  1446: [
    hands(
      'Walk the seven steps',
      'Go through once. Then let somebody read the code on its way, and see how far they get.',
      sim(
        'consent',
        {},
        'Get all the way in while somebody reads along, without a stolen token, and ask only for what’s needed.',
        'done=1 spy=1 stolen=0 extra=0',
      ),
      'Curtain never saw your password, and whoever read the code had half a key.',
    ),
    hands(
      'Trade the code',
      'This is Postbox’s side of the counter. A code is good once, for a minute, and only with the shop’s secret.',
      python(
        `codes = {"c81": {"for": "curtain", "until": 60, "who": "ana"}}
secrets = {"curtain": "only-curtain-knows"}

def trade(code, secret, now):
    entry = codes.pop(code, None)      # good only once
    if not entry or now > entry["until"]:
        return "no such code"
    if secret != secrets[entry["for"]]:
        return "wrong secret"
    return "token for " + entry["who"]

# Somebody read the code, but doesn't know the secret
print("thief:  ", trade("c81", "???", now=5))
print("curtain:", trade("c81", "only-curtain-knows", now=9))`,
        'Imagine nobody was faster: put a # in front of the line with the thief.',
        'print("thief: ~> # print("thief:',
        'curtain: token for ana',
      ),
      'The thief gets nothing, but spoils the code. Put a # in front of that line, and Curtain gets through.',
    ),
  ],
  1447: [
    hands(
      'Write the rules for the help desk',
      'A hundred honest people a month have lost their phone, and five thieves say so, too. Choose what they have to do.',
      sim(
        'recovery',
        {},
        'Let fewer than 1 thief in two months get in, and keep the average wait at 1 hour or less.',
        'fakes<=0.5 mean<=1',
      ),
      'The codes on paper don’t stop any thief. They give the help desk time to be strict with the rest.',
    ),
    hands(
      'Weigh the proof',
      'Each proof gets points, and changing an account takes ten. An administrator’s account takes more.',
      python(
        `points = {"birthday": 0, "call back": 4, "paper code": 8,
          "known device": 7, "video with boss": 6}

def allowed(proofs, admin=False):
    total = sum(points[p] for p in proofs)
    return total >= (16 if admin else 10), total

calls = [("ana", ["birthday", "call back"], False),
         ("ben", ["paper code", "call back"], False),
         ("cleo", ["paper code", "call back"], True)]
# add "video with boss" for cleo

for name, proofs, admin in calls:
    ok, total = allowed(proofs, admin)
    print(name, total, "points:", "reset" if ok else "not yet")`,
        'Cleo is an administrator and has 12 points. Add "video with boss" to the list.',
        '("cleo", ["paper code", "call back"], True) ~> ("cleo", ["paper code", "call back", "video with boss"], True)',
        'cleo 18 points: reset',
      ),
      'The person at the help desk doesn’t have to decide if a voice sounds honest. They only have to count.',
    ),
  ],
} as Record<number, [Page, Page]>
