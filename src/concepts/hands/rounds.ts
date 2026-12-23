import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  809: [
    hands(
      'Where’s my cart?',
      'Three servers take turns. If each one keeps the carts to itself, you get an empty one with the next click.',
      python(
        `kept_in = "server"  # try "shared"
servers = [{}, {}, {}]
shared = {}

def cart(click):
    # Each click may end up at another server.
    return shared if kept_in == "shared" else servers[click % 3]

cart(0)["Ann"] = ["lamp"]

found = 0
for click in range(1, 5):
    items = cart(click).get("Ann", [])
    found += bool(items)
    print("click", click, "- server", click % 3, "shows", items)

print("always there" if found == 4 else "gone in "
      + str(4 - found) + " of 4 clicks")`,
        'Keep it in one place for all: `kept_in = "shared"`.',
        'kept_in = "server" ~> kept_in = "shared"',
        'always there',
      ),
    ),
    hands(
      'A server fails',
      'Now server A goes down. Which solution still has all the things in the cart?',
      lab('Keep all the things after a reload and after the loss of server A.'),
    ),
  ],
  810: [
    hands(
      'Everyone holds one and wants one more',
      'There are five connections. Each checkout takes one and later needs a second. If five start at once, nobody ever gets the second.',
      python(
        `let_in = 5  # at the same time, try 4
connections = 5

free = connections - let_in  # everyone takes the first one
waiting, done, rounds = let_in, 0, 0
while waiting and free > 0:
    rounds += 1
    # Whoever gets a second one can finish and gives back both.
    lucky = min(free, waiting)
    waiting -= lucky
    done += lucky
    free += lucky
    print("round", rounds, "done:", done)

print("all of them are done" if not waiting
      else "stuck: " + str(waiting) + " hold one and want one more")`,
        'Let only `4` start.',
        'let_in = 5 ~> let_in = 4',
        'all of them are done',
      ),
    ),
    hands(
      'Leave one free',
      'Each parent request later needs a connection for a child. One free place is enough for things to go on.',
      lab('Let as many in as you can, and still leave one place free.'),
    ),
  ],
  811: [
    hands(
      'Start in the middle',
      'The number on the screen is wrong. Between the source and the screen, there are several stations. Look at the middle one, and half of them drop out.',
      python(
        `wrong_from = 1  # try 3
path = ["database", "copy", "job", "cache", "app", "screen"]
shows = [90 if n < wrong_from else 60 for n in range(len(path))]

good, bad, looks = -1, len(path) - 1, 0
while bad - good > 1:
    middle = (good + bad) // 2
    looks += 1
    print("look at the", path[middle], "->", shows[middle])
    if shows[middle] == 90:
        good = middle  # everything before it is fine, too
    else:
        bad = middle

print("first wrong one:", path[bad])
print("looks:", looks, "instead of", len(path))`,
        'Let the mistake be in the cache: `wrong_from = 3`.',
        'wrong_from = 1 ~> wrong_from = 3',
        'first wrong one: cache',
      ),
    ),
    hands(
      'Get the right one, right now',
      'The cache has an old value. Only this one request should see the new one, without changing anything stored.',
      lab('Read version 6, without touching any copy.'),
    ),
  ],
  812: [
    hands(
      'The order and its letter',
      'The order is saved, and then the server crashes before the message goes out. If both are saved together, nobody gets forgotten.',
      python(
        `together = False  # try True
database = {"orders": [], "letters": []}

# One transaction: all of it, or none of it
database["orders"].append("lamp")
if together:
    database["letters"].append("lamp was ordered")

print("crash, before anything was sent")
in_memory = []  # whatever wasn't saved is gone

# After the restart, somebody goes through the letters.
if database["letters"]:
    print("after the restart: sent", database["letters"].pop(0))
else:
    print("after the restart: nobody knows about a letter")
print("orders:", database["orders"])`,
        'Save both together: set `together` to `True`.',
        'together = False ~> together = True',
        'after the restart: sent',
      ),
    ),
    hands(
      'The mail carrier in the database',
      'A helper looks for letters that haven’t been sent, sends them, and checks them off. If it crashes in between, it simply sends that one again.',
      sql(
        `-- 1. The order and its letter, in one transaction
BEGIN;
INSERT INTO orders VALUES (7, 'lamp');
INSERT INTO letters VALUES (7, 'lamp was ordered', NULL);
COMMIT;

-- 2. The helper sends it and checks it off.
-- UPDATE letters SET sent = 'now' WHERE id = 7;

SELECT 'still open' AS what, COUNT(*) AS n
FROM letters WHERE sent IS NULL;`,
        'Check it off: remove the `--` in front of `UPDATE`.',
        '-- UPDATE ~> UPDATE',
        'still open | 0',
        `orders(id, thing): 6, book
letters(id, text, sent): 6, book was ordered, yesterday`,
      ),
    ),
  ],
  813: [
    hands(
      'Hand it on, don’t pile it up',
      'An export reads page after page. If it keeps them all until the end, the memory fills up. If it passes each one on, it stays flat.',
      python(
        `keep = True  # try False
pages = 8
size = 5  # MB each

memory, history = 0, []
for page in range(pages):
    memory += size
    history.append(memory)
    if not keep:
        memory -= size  # sent, and forgotten

chart(history, "MB while it's running")
print("most at once:", max(history), "MB")
# With 1000 pages, only one of the two still works.
print("with 1000 pages:", 1000 * size if keep else size, "MB")`,
        'Pass each page on right away: `keep = False`.',
        'keep = True ~> keep = False',
        'most at once: 5 MB',
      ),
    ),
    hands(
      '40 or 5',
      'One version collects, and the other one passes on. Each page has 5 MB.',
      lab('Get to 40 MB with collecting, while the other one stays at 5.'),
    ),
  ],
  814: [
    hands(
      'One job each, then the next customer',
      'One customer sends 50 jobs at once. If everyone’s in the same line, all the others wait behind them.',
      python(
        `fair = False  # try True
lines = {"Big Corp": 50, "Bo": 1, "Cy": 1}

time, done = 0, {}
while any(lines.values()):
    for name in lines:
        # One job each, or all of them at once
        jobs = min(1, lines[name]) if fair else lines[name]
        time += jobs
        lines[name] -= jobs
        if jobs and lines[name] == 0:
            done[name] = time

for name in ("Bo", "Cy", "Big Corp"):
    print(name, "is done after", done[name])
# The big one hardly notices, and the small ones do.`,
        'Take turns: set `fair` to `True`.',
        'fair = False ~> fair = True',
        'Bo is done after 2',
      ),
    ),
    hands(
      'Two slots, both customers',
      'A has many jobs, and B has just one. Both should make progress within the first two slots.',
      lab('Finish B’s first job within two slots, while A starts as well.'),
    ),
  ],
  815: [
    hands(
      'In small steps',
      'You can’t change all servers in the same second. For a while, old and new ones run side by side, and both have to find what they’re looking for.',
      python(
        `steps = ["add new", "fill it", "switch", "drop old"]  # try ["rename"]
columns, old_servers = {"name"}, True

for step in steps:
    if step == "add new":
        columns.add("full_name")
    elif step == "switch":
        old_servers = False  # now everyone reads the new one
    elif step == "drop old":
        columns.remove("name")
    elif step == "rename":
        columns = {"full_name"}
    print(step, "->", sorted(columns))
    # Old servers still ask for "name".
    if old_servers and "name" not in columns:
        print("old servers: crash")
print("done")`,
        'Do it in one go: `steps = ["rename"]`.',
        'steps = ["add new", "fill it", "switch", "drop old"] ~> steps = ["rename"]',
        'old servers: crash',
      ),
    ),
    hands(
      'Is it filled everywhere?',
      'Before you switch, every row needs the new value. One query tells you if you may go on.',
      sql(
        `-- Rows that were written before the change have no new value.
-- UPDATE people SET full_name = name WHERE full_name IS NULL;

SELECT COUNT(*) AS missing,
  CASE COUNT(*)
    WHEN 0 THEN 'go ahead'
    ELSE 'not yet'
  END AS switch
FROM people
WHERE full_name IS NULL;`,
        'Fill the rest: remove the `--` in front of `UPDATE`.',
        '-- UPDATE ~> UPDATE',
        'go ahead',
        'people(id, name, full_name): 1, Ann, NULL; 2, Bo, NULL; 3, Cy, Cy',
      ),
    ),
  ],
  816: [
    hands(
      'What has to hold, whatever happens?',
      'Two people want the last ticket. You can build it in many ways, but one thing must never happen. Write that down first and test it.',
      python(
        `where = "app"  # who counts the tickets? try "database"

broken = 0
for order in (["look A", "look B", "buy A", "buy B"],
              ["look B", "look A", "buy A", "buy B"],
              ["look A", "buy A", "look B", "buy B"],
              ["look B", "buy B", "look A", "buy A"]):
    tickets, seen, sold = 1, {}, 0
    for step in order:
        what, who = step.split()
        if what == "look":
            seen[who] = tickets
        elif (tickets if where == "database" else seen[who]) > 0:
            tickets, sold = tickets - 1, sold + 1
    # The rule: never sell more than there are.
    broken += sold > 1
    print(sold, "sold:", ", ".join(order))
print("rule kept in all 4 cases" if not broken
      else "rule broken in " + str(broken) + " cases")`,
        'Check inside: `where = "database"`.',
        'where = "app" ~> where = "database"',
        'rule kept in all 4 cases',
      ),
    ),
    hands(
      'Everything at once',
      'The ticket, the receipt and the letter in one transaction. That’s a good part of this course in a few lines.',
      sql(
        `INSERT INTO tickets VALUES (1, NULL); -- free, try 'Zoe'

BEGIN;
-- It only works if the ticket is still free.
UPDATE tickets SET owner = 'Ann' WHERE owner IS NULL;
-- The number makes sure that asking twice does no harm.
INSERT OR IGNORE INTO receipts
  SELECT 'r1', owner FROM tickets WHERE owner = 'Ann';
-- And the letter gets sent later, even after a crash.
INSERT INTO letters
  SELECT 'ticket for ' || person FROM receipts WHERE number = 'r1';
COMMIT;

SELECT owner, (SELECT COUNT(*) FROM letters) AS letters
FROM tickets;`,
        "Let Zoe have the ticket already: `VALUES (1, 'Zoe')`.",
        "VALUES (1, NULL) ~> VALUES (1, 'Zoe')",
        'Zoe | 0',
        `tickets(id, owner):
receipts(number, person):
letters(text):
CREATE UNIQUE INDEX one_each ON receipts (number);`,
      ),
    ),
  ],
} as Record<number, [Page, Page]>
