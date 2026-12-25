import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1448: [
    hands(
      'Take the rights apart',
      'Everybody may do everything. Tap a box to change it, and mind the people who need it.',
      sim(
        'roles',
        {},
        'Take away every right that nobody needs, without stopping anyone, and get by with 60 entries or fewer.',
        'missing<=0 extra<=0 work<=60',
      ),
      'The same five rights, looked after in two ways. Only one of them still works with 400 people.',
    ),
    hands(
      'Give a job, not a right',
      'The table of jobs is all there is. Each person only gets a job, and the program looks up the rest.',
      python(
        `may = {"box office": {"sell", "refund"},
       "support": {"refund", "mail"},
       "finance": {"payroll", "prices"}}

people = {"kim": ["box office"], "sam": ["support"]}
people["kim"] = ["box office", "finance"]   # only finance

def allowed(name, action):
    return any(action in may[job] for job in people[name])

for action in ["sell", "refund", "prices"]:
    print("kim", action, allowed("kim", action))

both = allowed("kim", "refund") and allowed("kim", "prices")
print("dangerous mix!" if both else "fine")`,
        'Kim has changed to the finance team, but kept the old job. Take it away.',
        '["box office", "finance"]   # only finance ~> ["finance"]',
        '/^fine$/',
      ),
      'Nobody had ticked a wrong box. The danger came from an old job that was never taken away.',
    ),
  ],
  1449: [
    hands(
      'Guard the singer’s file',
      'Six people want to open the file, and three of them have a good reason. Build the rule.',
      sim('depends', {}, 'Let in everyone with a good reason, and nobody else.', 'wrong<=0 stuck<=0'),
      'The job alone was far too generous. The glass pane was needed for just one of six, and for that one, it’s everything.',
    ),
    hands(
      'Write the rule as code',
      'A rule with facts is just a function that answers yes or no. This one only asks for the job.',
      python(
        `def may_open(person, patient, hour):
    is_doctor = person["job"] == "doctor"
    same_ward = person["ward"] == patient["ward"]
    on_duty = person["from"] <= hour < person["to"]
    return is_doctor      # and same_ward and on_duty

singer = {"ward": 3}
staff = {
    "Osei": {"job": "doctor", "ward": 3, "from": 8, "to": 17},
    "Lind": {"job": "doctor", "ward": 7, "from": 8, "to": 17},
    "Reyes": {"job": "doctor", "ward": 3, "from": 20, "to": 24},
}
for name, person in staff.items():
    print(name, may_open(person, singer, hour=10))`,
        'Add the other two facts to the last line of the rule. The comment shows how.',
        'return is_doctor      # and same_ward and on_duty ~> return is_doctor and same_ward and on_duty',
        '/Osei True\\nLind False\\nReyes False/',
      ),
      'Three doctors, one yes. Two more facts did that, and the hospital knew both of them already.',
    ),
  ],
  1450: [
    hands(
      'Count up',
      'You’re signed in as Ana, and you’re looking at order 1042. Change the number, then close the gap.',
      sim(
        'receipts',
        {},
        'Make sure Ana can see all four of Ana’s orders, and none of anyone else’s.',
        'seen<=0 mine>=4 asks>=2',
      ),
      '“Signed in?” changed almost nothing. Everyone who’s curious has an account.',
    ),
    hands(
      'Put the check into the query',
      'Ana asks for order 1043, which is Ben’s. This query doesn’t care who’s asking.',
      sql(
        `-- The number comes from the address. Ana is signed in
SELECT id, show, street
FROM orders
WHERE id = 1043
-- AND owner = 'ana'`,
        'Add the owner to the query: remove the two dashes in the last line.',
        "-- AND owner = 'ana' ~> AND owner = 'ana'",
        '/street(?![^]*Elm)/',
        'orders(id, owner, show, street): 1042, ana, Hamlet, 3 Lake Road; 1043, ben, Hamlet, 19 Elm Street; 1044, ana, Swan Lake, 3 Lake Road',
      ),
      'For Ana, order 1043 no longer exists. Now ask for 1044, which does.',
    ),
  ],
  1451: [
    hands(
      'Search for O’Neill',
      'Type into the search box, or take one of the examples. The dark box shows what the database reads.',
      sim(
        'inject',
        {},
        'Let people find O’Neill, and leave the secret shows secret.',
        'neill=1 evil<=0',
      ),
      'Removing characters locked out honest people. Handing the text over separately solved both problems at once.',
    ),
    hands(
      'Hand it over separately',
      'This is a real database in your browser, and the first line is what a visitor typed. The command is glued together.',
      sql(
        `-- The visitor typed:   x' OR 1=1 --
-- Glued into the command, it becomes:

SELECT name, open
FROM shows
WHERE open = 1 AND name = 'x' OR 1=1 --'
ORDER BY name;`,
        "Do what a prepared statement does, and keep the quote as text: write two of them, `x''`.",
        "WHERE open = 1 AND name = 'x' OR 1=1 --' ~> WHERE open = 1 AND name = 'x'' OR 1=1 --'",
        '/open(?![^]*Secret)/',
        'shows(name, open): Hamlet, 1; Swan Lake, 1; Secret concert, 0; Staff party, 0',
      ),
      'Two quotes mean “a quote, as text”. Now the database looks for a show with that odd name, and finds none.',
    ),
  ],
  1452: [
    hands(
      'Send the server on an errand',
      'Choose an address for your poster, and see where the server goes. Then put up fences.',
      sim(
        'fetcher',
        {},
        'Stop all four tricks, let real posters through, and use no more than two measures.',
        'good=1 leaks<=0 used<=2',
      ),
      'Two careful checks work, and so does one empty room. The room needs no attention afterwards.',
    ),
    hands(
      'Look up the number first',
      'The list forbids two beginnings. But the same number can be written in several ways.',
      python(
        `names = {"posters.example": "93.184.215.14",
         "innocent.example": "169.254.169.254",
         "0xA9FEA9FE": "169.254.169.254"}

def allowed(address):
    number = address               # names.get(address, address)
    inside = number.startswith(("10.", "169.254."))
    return not inside

for address in ["posters.example", "169.254.169.254",
                "0xA9FEA9FE", "innocent.example"]:
    print("fetch " if allowed(address) else "refuse", address)`,
        'Check the number behind the address, not its spelling: `names.get(address, address)`.',
        'number = address               # names.get(address, address) ~> number = names.get(address, address)',
        '/fetch +posters.example\\nrefuse 169[^\\n]*\\nrefuse 0x[^\\n]*\\nrefuse innocent/',
      ),
      'Now only the poster gets through. In real life, you’d also have to connect to that very number, and not look it up twice.',
    ),
  ],
  1453: [
    hands(
      'Open the mail',
      'Seven files have arrived, and each one brings a name of its own. Decide what the shop does with them.',
      sim(
        'uploads',
        {},
        'Let nothing do any harm, and keep all three harmless pictures. Three rules are enough.',
        'harm<=0 refused<=0 used<=3',
      ),
      'Four bad files, four different tricks. What they had in common: each one told you something, and hoped you’d believe it.',
    ),
    hands(
      'Follow the two dots',
      'Where does a file end up? This program puts the folder and the name together, just like a careless server.',
      python(
        `def where(name):
    path = []
    for part in ("shop/posters/" + name).split("/"):
        if part == "..":
            path.pop()             # one level up
        else:
            path.append(part)
    return "/".join(path)

def safe(name, number):
    return "file-" + str(number) + ".jpg"

names = ["hamlet.jpg", "../index.html", "../../passwords.txt"]
for i, name in enumerate(names):
    print(name, "->", where(name))     # try where(safe(name, i))`,
        'Give each file a name of your own: `where(safe(name, i))`.',
        'where(name))     # try where(safe(name, i)) ~> where(safe(name, i)))',
        '/index.html -> shop/posters/file-1.jpg/',
      ),
      'You could search for dots. Or you could stop using the sender’s name, and then there’s nothing to search for.',
    ),
  ],
  1454: [
    hands(
      'Cover your tracks',
      'Be Lou for a minute, and make line 3 disappear. Then make it harder for Lou.',
      sim(
        'diary',
        {},
        'Change the diary and seal it all again, and still get caught.',
        'changed=1 redone=1 found=1',
      ),
      'The chain alone only helps against people who don’t own the diary. The copy outside does the rest.',
    ),
    hands(
      'Build the chain',
      'Each seal is a fingerprint of the line and the seal before it. The inspector does the math again.',
      python(
        `from hashlib import sha256

def seal(before, line):
    return sha256((before + line).encode()).digest().hex()[:6]

diary, last = [], "start"
for line in ["Sam opens", "Kim refunds 40", "Lou refunds 900"]:
    last = seal(last, line)
    diary.append([line, last])

# diary[2][0] = "Lou refunds 9"      # remove the first #

last = "start"
for line, found in diary:
    last = seal(last, line)
    print(line, found, "ok" if last == found else "CHANGED")`,
        'Be Lou: remove the first `#` in the middle, and run it.',
        '# diary[2][0] ~> diary[2][0]',
        '/Lou refunds 9 .*CHANGED/',
      ),
      'One digit less, and the seal doesn’t fit. Try changing the first line, and see how far down it’s noticed.',
    ),
  ],
  1455: [
    hands(
      'Set up the portal',
      'Everyone can see everything. Tap the boxes, then think about whose child it is.',
      sim(
        'portal',
        {},
        'Give everyone what they need and nothing more, keep the child safe, and write down who looked.',
        'missing<=0 leaks<=0 danger<=0 log=1',
      ),
      'The table was the easy part. Without the question “whose child?”, it would have been worth nothing.',
    ),
    hands(
      'The exception wins',
      'Three rules in one query. Toni is a relative without contact and asks for the address of Mia.',
      sql(
        `SELECT children.name, children.street
FROM children
JOIN family ON family.child = children.name
WHERE family.adult = 'toni'
  -- AND NOT EXISTS (SELECT 1 FROM exceptions
  --   WHERE adult = 'toni' AND child = children.name)
;
SELECT child, grade FROM grades WHERE child = 'mia';`,
        'Remove the dashes from the two lines with the exception.',
        `-- AND NOT EXISTS ~> AND NOT EXISTS
--   WHERE adult ~>   WHERE adult`,
        '/street(?![^]*Birch)[^]*mia/',
        `children(name, street): mia, 8 Birch Lane; leo, 2 Hill Road
family(adult, child): toni, mia; sasha, leo
exceptions(adult, child): toni, mia
grades(child, grade): mia, B+; leo, A`,
      ),
      'The grades still arrive, as the judge decided. The address never leaves the database.',
    ),
  ],
} as Record<number, [Page, Page]>
