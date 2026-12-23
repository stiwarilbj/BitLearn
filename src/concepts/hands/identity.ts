import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  793: [
    hands(
      'Whose message is it?',
      'Knowing who somebody is and deciding what they may do are two different questions. The program checks the first and forgets the second. It’s one of the most common security holes.',
      js(
        `const messages = {
  1: { owner: 'Ann', text: 'My PIN is 4711' },
  2: { owner: 'Bo', text: 'Lunch at noon?' },
}

function read(user, id) {
  if (!user) return 'please log in'
  const message = messages[id]
  // if (message.owner !== user) return 'not yours'
  return message.text
}

console.log('nobody asks for 1:', read(null, 1))
console.log('Bo asks for 2:', read('Bo', 2))
console.log('Bo asks for 1:', read('Bo', 1))`,
        'Remove the `//` in front of the check.',
        '// if (message.owner ~> if (message.owner',
        'Bo asks for 1: not yours',
      ),
    ),
    hands(
      'Only your own',
      'Signing in says who you are. For every single thing, the server then still has to ask if you may see it.',
      python(
        `me = "Ann"  # try "Eve"
roles = {"Ann": "customer", "Bo": "customer", "Eve": "support"}
messages = [{"id": 1, "of": "Ann"}, {"id": 2, "of": "Bo"},
            {"id": 3, "of": "Ann"}]

def may_see(person, message):
    if roles.get(person) == "support":
        return True
    # A customer only gets what belongs to them.
    return message["of"] == person

print(me, "sees:", [m["id"] for m in messages if may_see(me, m)])
# Someone who isn't on the list gets nothing at all.
print("Zoe sees:", [m["id"] for m in messages if may_see("Zoe", m)])`,
        'Sign in as someone from support: `"Eve"`.',
        'me = "Ann" ~> me = "Eve"',
        'sees: [1, 2, 3]',
      ),
    ),
  ],
  794: [
    hands(
      'Only the key it needs',
      'A report only needs sums. If somebody steals its password, they should find nothing but sums.',
      python(
        `may_read = ["orders", "customers"]  # try ["daily_totals"]
tables = {
    "orders": ["Ann, 30, card 4711", "Bo, 12, card 0815"],
    "customers": ["Ann, 5 Lake Road", "Bo, 9 Hill Street"],
    "daily_totals": ["Friday: 42"],
}

def report(role):
    if "daily_totals" in role:
        return tables["daily_totals"][0]
    return "Friday: " + str(30 + 12)  # it adds them up itself

print("the report says", report(may_read))  # works either way

# And now somebody else gets hold of the password.
loot = [row for name in may_read for row in tables[name]]
print("stolen:", len(loot), "sum" if len(loot) == 1 else "entries")
print(loot)`,
        'Give it only the totals: `may_read = ["daily_totals"]`.',
        'may_read = ["orders", "customers"] ~> may_read = ["daily_totals"]',
        'stolen: 1 sum',
      ),
    ),
    hands(
      'Enough to work, and no more',
      'Three roles for the same report. One can do too much, and one sees too much.',
      lab('Find the role with which the report works and nobody is exposed.'),
    ),
  ],
  795: [
    hands(
      'Three words against three attacks',
      'A cookie is your ticket. Three small words decide who can read it, how it travels, and which pages may send it.',
      python(
        `flags = ["Secure"]  # add "HttpOnly", then "SameSite=Lax"
attacks = {
    "a foreign script reads the cookie": "HttpOnly",
    "somebody listens on the open Wi-Fi": "Secure",
    "another page sends a form for you": "SameSite=Lax",
}

through = 0
for attack, helps in attacks.items():
    # Each word only helps against its own attack.
    ok = helps in flags
    through += not ok
    print("stopped:" if ok else "WORKS:  ", attack)

print("gets through:", through)`,
        'Add `"HttpOnly"`, so that scripts can’t read it.',
        'flags = ["Secure"] ~> flags = ["Secure", "HttpOnly"]',
        'gets through: 1',
      ),
    ),
    hands(
      'When does the browser send it?',
      'The browser decides with every request if the cookie goes along. This is what it checks.',
      js(
        `const cookie = { secure: true, sameSite: 'Lax' } // try 'Strict'

const requests = {
  'inside the shop': { https: true, sameSite: true },
  'from an email': { https: true, sameSite: false, click: true },
  'a form on another page': { https: true, sameSite: false },
  'without encryption': { https: false, sameSite: true },
}
for (const [name, r] of Object.entries(requests)) {
  // Lax: from the outside only if you click on a link yourself
  const fromHere = r.sameSite || (cookie.sameSite === 'Lax' && r.click)
  const sent = fromHere && (r.https || !cookie.secure)
  console.log(name + ':', sent ? 'with the cookie' : 'without the cookie')
}`,
        "Set it to the strictest: `sameSite: 'Strict'`.",
        "sameSite: 'Lax' ~> sameSite: 'Strict'",
        'from an email: without the cookie',
      ),
    ),
  ],
  796: [
    hands(
      'A name that’s more than a name',
      'The input is pasted into the query. The quote ends the text early, and what follows becomes part of the command. This is an SQL injection, and it’s real: run it.',
      sql(
        `-- the program expected a name, such as Ann
-- and pasted this in: ' OR '1'='1

SELECT name, secret
FROM accounts
WHERE name = '' OR '1'='1';
-- try WHERE name = ''' OR ''1''=''1';`,
        'Treat the whole input as text. In SQL, a quote inside text is written twice, which is what a parameter does for you.',
        "WHERE name = '' OR '1'='1';\\n ~> WHERE name = ''' OR ''1''=''1';\\n",
        'no rows',
        'accounts(name, secret): Ann, likes jazz; Bo, hates jazz',
      ),
    ),
    hands(
      'The blank and what goes into it',
      'Safe code sends two things separately: the sentence with a blank, and what goes into the blank. What’s in the blank can never become part of the sentence.',
      js(
        `const useBlank = true // try false
const names = ['Ann', 'Bo', 'Cy']
const typed = "x' OR '1'='1"

// This tiny database understands two kinds of sentences.
function query(sentence, value) {
  if (value !== undefined) return names.filter((n) => n === value)
  if (sentence.includes("OR '1'='1'")) return names // always true
  return names.filter((n) => sentence.endsWith(\`'\${n}'\`))
}

const found = useBlank
  ? query('SELECT * FROM users WHERE name = ?', typed)
  : query(\`SELECT * FROM users WHERE name = '\${typed}'\`)

console.log('rows found:', found.length, found.join())`,
        'Glue them together instead: set `useBlank` to `false`.',
        'const useBlank = true ~> const useBlank = false',
        'rows found: 3',
      ),
    ),
  ],
  797: [
    hands(
      'The hidden form',
      'A foreign page sends a form to your bank, and your browser adds your cookie on its own. Only a secret from your own page can tell them apart.',
      python(
        `check_token = False  # try True
secret = "k7f2"  # only in the bank's own page

requests = {
    "your bank page": {"cookie": "you", "token": "k7f2"},
    # The browser adds the cookie, but nobody knows the secret.
    "foreign page": {"cookie": "you", "token": None},
}

for name, request in requests.items():
    ok = request["cookie"] == "you"
    if check_token and request["token"] != secret:
        ok = False
    print(name + ":", "money sent" if ok else "refused")`,
        'Ask for the secret: set `check_token` to `True`.',
        'check_token = False ~> check_token = True',
        'foreign page: refused',
      ),
    ),
    hands(
      'Three questions before saving',
      'Who are you? Did this come from my own page? May you do that? Only if all three fit is something saved.',
      js(
        `const request = {
  user: 'Ann',
  from: 'shop.com', // try 'evil.com'
  token: 'k7f2',
  change: { of: 'Ann', city: 'Oslo' },
}

const checks = [
  ['nobody is signed in', (r) => Boolean(r.user)],
  ['not from my own page', (r) => r.from === 'shop.com'],
  ['the secret is wrong', (r) => r.token === 'k7f2'],
  ['this belongs to someone else', (r) => r.change.of === r.user],
]
// The first one that fails ends it.
const failed = checks.find(([, ok]) => !ok(request))
console.log(failed ? 'refused: ' + failed[0] : 'saved: Oslo')`,
        "Come from another page: `from: 'evil.com'`.",
        "from: 'shop.com' ~> from: 'evil.com'",
        'refused: not from my own page',
      ),
    ),
  ],
  798: [
    hands(
      'Really signed out',
      'If you sign out, it’s not enough to delete the cookie in your browser. Somebody may have a copy. The server has to forget the session.',
      python(
        `server_forgets = False  # try True
sessions = {"s-81": "Ann"}  # kept on the server
browser = "s-81"
copy = "s-81"  # somebody has copied it

# Ann signs out.
browser = None
if server_forgets:
    del sessions["s-81"]

def ask(ticket):
    # The ticket is only worth something if it's on the list.
    return "hello " + sessions[ticket] if ticket in sessions \\
        else "who are you?"

print("browser:", ask(browser))
print("copy:", ask(copy))`,
        'Let the server forget it: set `server_forgets` to `True`.',
        'server_forgets = False ~> server_forgets = True',
        'copy: who are you?',
      ),
    ),
    hands(
      'Take away both',
      'On one side there’s the ticket, and on the other the list that says it’s valid.',
      lab('End the session on both sides.'),
    ),
  ],
  799: [
    hands(
      'What goes into the diary?',
      'A log should help you find a problem. Passwords and card numbers don’t help with that, but they do help whoever steals it.',
      python(
        `secret = ["password"]  # add "card"
event = {"time": "12:04", "request": "r-77", "user": 81,
         "password": "hunter2", "card": "4711 0815",
         "status": 500, "ms": 2300}

def line(event):
    parts = []
    for key, value in event.items():
        # Better to hide it before it's written than after.
        shown = "***" if key in secret else value
        parts.append(key + "=" + str(shown))
    return " ".join(parts)

print(line(event))
# With the request number, you find the rest elsewhere.`,
        'Hide the card as well: add `"card"`.',
        'secret = ["password"] ~> secret = ["password", "card"]',
        'card=***',
      ),
    ),
    hands(
      'Only what’s on the list',
      'It’s easy to forget one secret. So turn it around: only fields that you’ve allowed get into the log, and everything new stays out.',
      js(
        `const allowed = ['request', 'status'] // add 'ms'
const event = {
  request: 'r-77',
  status: 500,
  ms: 2300,
  password: 'hunter2',
  newSecret: 'nobody thought of this one',
}

const safe = Object.fromEntries(
  // Whatever isn't on the list never gets in.
  Object.entries(event).filter(([key]) => allowed.includes(key)),
)
console.log(JSON.stringify(safe))
console.log('left out:', Object.keys(event).length - allowed.length)`,
        "Allow the time as well: add `'ms'`.",
        "['request', 'status'] ~> ['request', 'status', 'ms']",
        '"ms":2300',
      ),
    ),
  ],
  800: [
    hands(
      'Still allowed?',
      'Ann opens a document and may edit it. Ten minutes later, somebody takes that right away. The open tab knows nothing about it.',
      python(
        `check_at = "open"  # try "save"
may_edit = {"Ann"}
document = "Plan A"

allowed = "Ann" in may_edit  # 10:00, Ann opens it
print("10:00 the button is", "blue" if allowed else "gray")

may_edit.remove("Ann")  # 10:10, somebody changes the rights

if check_at == "save":
    allowed = "Ann" in may_edit  # ask again, right now
if allowed:
    document = "Plan B"
print("10:15 save:", "done" if allowed else "refused")
print("document:", document)`,
        'Check when saving: `check_at = "save"`.',
        'check_at = "open" ~> check_at = "save"',
        'refused',
      ),
    ),
    hands(
      'Check and save in one go',
      'Even between checking and saving, a right can disappear. In a single statement, there’s no gap anymore.',
      sql(
        `CREATE TABLE rights (person TEXT, may TEXT);
INSERT INTO rights VALUES ('Ann', 'read'); -- try 'edit'

-- It only saves if the right is there at this very moment.
UPDATE documents
SET text = 'Plan B'
WHERE id = 7
  AND EXISTS (
    SELECT 1 FROM rights WHERE person = 'Ann' AND may = 'edit'
  );
SELECT text FROM documents;`,
        "Give Ann the right: change `'read'` to `'edit'`.",
        "VALUES ('Ann', 'read') ~> VALUES ('Ann', 'edit')",
        'Plan B',
        'documents(id, text): 7, Plan A',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
