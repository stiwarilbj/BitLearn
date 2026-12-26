import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1597: [
    hands(
      'Somebody copies it at 10:20',
      'The program that makes the pages has to get to the photos. At 10:20, somebody copies whatever it uses to get in. From 1:55 pm, the badge desk is closed for 20 minutes.',
      sim(
        'badge',
        {},
        'The thief has at most an hour, and only for one room. The program is never locked out.',
        'badge=1 thief<=60 broken=0 doors=1',
      ),
    ),
    hands(
      'Is this badge still valid?',
      'A badge has a time written on it, and the door compares it with its clock. The door doesn’t need a list of thieves for that.',
      js(
        `const valid = 720                 // minutes, try 30
const badge = { who: "pages", until: 600 + valid }

function open(clock) {
  return clock < badge.until ? "open" : "closed"
}
console.log("10:20", open(620))
console.log("11:00", open(660))
console.log("17:00", open(1020))
console.log("useless after", badge.until - 620, "minutes")`,
        'Issue badges that are only valid for `30` minutes.',
        'const valid = 720 ~> const valid = 30 ',
        '11:00 closed\n17:00 closed\nuseless after 10 minutes',
      ),
      'The shorter it’s valid, the less a copy is worth. In return, the program has to fetch a new one more often, and services in the cloud do that by themselves.',
    ),
  ],
  1598: [
    hands(
      'Three rules for six requests',
      'The page program reads photos and writes finished pages. It shouldn’t get at anything else, and least of all at the private photos. Change the rules and watch the answers.',
      sim('verdict', {}, 'Get all six answers right: three times yes and three times no.', 'right=6'),
    ),
    hands(
      'What if two rules disagree?',
      'Rule one says yes to all photos, and rule two says no to the private ones. The program currently only looks for a yes.',
      js(
        `const rules = [
  { effect: "allow", folder: "photos/" },
  { effect: "deny",  folder: "photos/private/" },
]
function may(file) {
  const hits = rules.filter((rule) => file.startsWith(rule.folder))
  const yes = hits.some((rule) => rule.effect === "allow")
  const no = hits.some((rule) => rule.effect === "deny")
  return yes                      // try: yes && !no
}
for (const file of ["photos/eva", "photos/private/ida", "bills/1"])
  console.log(file, "->", may(file))`,
        'A no should always win: `yes && !no`.',
        'return yes                      // ~> return yes && !no               //',
        'photos/eva -> true\nphotos/private/ida -> false\nbills/1 -> false',
      ),
      'For the bill, there’s no rule at all, and the answer’s no all the same. That’s the most important line, although nobody wrote it.',
    ),
  ],
  1599: [
    hands(
      'Take away what nobody uses',
      'A program was allowed everything: 24 rights. The table shows what it has really used. Take away the rest, and then let a whole year go by.',
      sim(
        'trimstar',
        {},
        'At most six rights are left, and nothing breaks in the whole year.',
        'left<=6 broken=0 ran=1',
      ),
    ),
    hands(
      'Rights that nobody has used',
      'One table holds all rights, and the other the last use of each. The query looks for rights without a use in the last 30 days.',
      sql(
        `SELECT rights.name AS can_go
FROM rights
LEFT JOIN uses
  ON  uses.name = rights.name
  AND uses.days_ago <= 30      -- try 365
WHERE uses.name IS NULL
ORDER BY can_go;`,
        'Look back over a whole year: `365` days.',
        'uses.days_ago <= 30 ~> uses.days_ago <= 365',
        'can_go\ndelete orders\nshare photos',
        'rights(name): read photos; write pages; write archive; delete orders; share photos; read bills\nuses(name, days_ago): read photos, 0; write pages, 0; read bills, 71; write archive, 340',
      ),
      'With 30 days, the archive would have been on the list, and it runs only once a year. You’d have found out on December 31.',
    ),
  ],
  1600: [
    hands(
      'Three visitors, one guest',
      'Countwell does the books for many companies, and its program looks at Owlbook’s bills. A crook is a customer there, too. Decide whom the door trusts.',
      sim(
        'visitor',
        {},
        'Let Countwell in for Owlbook. The crook’s request and the stranger stay outside.',
        'right=3',
      ),
    ),
    hands(
      'Who sent you?',
      'The door asks which account the visitor comes from. Both times, it’s Countwell. One time, however, somebody else has sent it.',
      js(
        `const trusted = "countwell"
const agreed = "owl-7731"         // only Owlbook and Countwell know it

function letIn(visitor) {
  const known = visitor.from === trusted
  const right = visitor.number === agreed
  return known                    // try: known && right
}
console.log("for Owlbook:",
  letIn({ from: "countwell", number: "owl-7731" }))
console.log("sent by the crook:",
  letIn({ from: "countwell", number: "crook-1" }))`,
        'Ask for the number as well: `known && right`.',
        'return known                    // ~> return known && right           //',
        'for Owlbook: true\nsent by the crook: false',
      ),
      'The guest is honest, and that’s what makes it tricky. The number doesn’t say who’s coming. It says for whom.',
    ),
  ],
  1601: [
    hands(
      'One picture for everybody',
      'The catalog picture has to be visible in the shop. So somebody wrote a rule for the bucket: “everybody may read”. Look at what a stranger sees now.',
      sim(
        'openbucket',
        {},
        'The catalog is visible, nothing else leaks, and the main lock stays shut.',
        'shown=1 leaked=0 all=1',
      ),
    ),
    hands(
      'Knock at your own door',
      'Ida pretends to be a stranger, without any login, and asks for a file. Only the number of the answer gets printed. 200 means “here you go”.',
      shell(
        `# What does a stranger get? 200 = the file, 403 = "no"
site=https://photos.owlbook.example

curl -s -o /dev/null -w "%{http_code} catalog\\n" $site/catalog.jpg

# Now the one nobody should get. Try backup.sql
curl -s -o /dev/null -w "%{http_code} second file\\n" $site/logo.png`,
        'Ask for `backup.sql` as the second file.',
        '$site/logo.png ~> $site/backup.sql',
        '/200 catalog\\n200 second file/',
        '@name photos.owlbook.example A 203.0.113.61 300\n@web https://photos.owlbook.example/catalog.jpg 200 picture\n@web https://photos.owlbook.example/logo.png 403 no\n@web https://photos.owlbook.example/backup.sql 200 orders',
      ),
      'A 200 for the backup. Better that Ida finds it than somebody else. Programs that try out names like these run all day long, so knock at your own doors first.',
    ),
  ],
  1602: [
    hands(
      'Spread six things over four accounts',
      'So far, everything lives in one account. Carry the things to other accounts by pressing them, and then let a key leak or a burglar in.',
      sim(
        'accounts',
        {},
        'A leak in the playground costs nothing important, and a break-in leaves diaries and backups alone.',
        'play=0 shop=0 calm=1 hit=1',
      ),
    ),
    hands(
      'How far does the fire spread?',
      'Each thing lives in an account. When one of them is lost, everything in the same account is lost with it.',
      python(
        `lives_in = {
    "shop": "A",
    "orders": "A",
    "playground": "A",     # try "B"
    "backups": "C",
}
def lost_with(thing):
    account = lives_in[thing]
    return [x for x in lives_in if lives_in[x] == account]

print("playground leaks:", ", ".join(lost_with("playground")))
print("shop is broken into:", ", ".join(lost_with("shop")))`,
        'Give the playground an account of its own: `"B"`.',
        '"playground": "A", ~> "playground": "B",',
        'playground leaks: playground\nshop is broken into: shop, orders',
      ),
      'You haven’t changed a single rule. You’ve only put a wall where there wasn’t one.',
    ),
  ],
  1603: [
    hands(
      'Change the lock at noon',
      'The password of the orders database has to be changed. Three programs use it, or so everybody thinks. Each step takes a minute, and whoever has the wrong password fails.',
      sim(
        'rotate',
        {},
        'Everybody has the new password, the old one is deleted, and not one login has failed.',
        'errors=0 done=1',
      ),
    ),
    hands(
      'For a while, both fit',
      'At noon, the database gets a new password. The programs learn about it one after another, up to three minutes later.',
      js(
        `const learns = { shop: 0, printer: 1, mail: 3 }     // minutes later
const accepted = ["new"]                 // try ["old", "new"]
let failed = 0

for (let minute = 0; minute <= 3; minute++)
  for (const [name, later] of Object.entries(learns)) {
    const password = minute >= later ? "new" : "old"
    if (!accepted.includes(password)) {
      failed++
      console.log("minute", minute, name, "is locked out")
    }
  }
console.log(failed, "failed logins")`,
        'Let the old and the new password work side by side: `["old", "new"]`.',
        'const accepted = ["new"]  ~> const accepted = ["old", "new"]  ',
        '/^0 failed logins$/',
      ),
      'It’s an old trick of locksmiths. First hand out the new keys, and only change the lock when everybody has one.',
    ),
  ],
  1604: [
    hands(
      'Close seven ways in',
      'Jo is leaving Owlbook today, on good terms. There are seven ways in, and only two of them hang on the main login. Press the ones you want to close.',
      sim('lastday', {}, 'No way in is left, and tonight’s backup still runs.', 'left=0 broken=0'),
    ),
    hands(
      'What did the main login miss?',
      'One list of everything that’s open under Jo’s name. First, the query only shows what the main login covers. That’s the part everybody thinks of.',
      sql(
        `SELECT name, opened
FROM access
WHERE person = 'Jo'
  AND through = 'main login'     -- try <> instead of =
ORDER BY opened;`,
        'Turn it around: show everything that does **not** hang on the main login, with `<>`.',
        "through = 'main login'     -- ~> through <> 'main login'    --",
        '/^name \\| opened\\nguest at the print shop \\| 2022\\nkey for the backup \\| 2024\\nnewsletter tool \\| 2025$/',
        'access(person, name, through, opened): Jo, mail, main login, 2021; Jo, guest at the print shop, invitation, 2022; Jo, cloud console, main login, 2023; Jo, key for the backup, key, 2024; Jo, newsletter tool, shared password, 2025; Ida, root, password, 2020',
      ),
      'Such a list only exists if somebody has kept it. The best time to start was in Jo’s first week.',
    ),
  ],
} as Record<number, [Page, Page]>
