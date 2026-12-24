import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1001: [
    hands(
      'Everything or nothing',
      'The tea is taken off the shelf and the order is written down. Then the card gets declined. ROLLBACK undoes both, as if nothing had happened.',
      sql(
        `BEGIN;
UPDATE stock SET units = units - 1 WHERE product = 'tea';
INSERT INTO orders VALUES (1, 'tea');
-- The card gets declined. And now?
COMMIT; -- try ROLLBACK

SELECT units FROM stock;
SELECT COUNT(*) AS orders FROM orders;`,
        'Undo everything: `ROLLBACK`.',
        'COMMIT; ~> ROLLBACK;',
        '/^5$/',
        `stock(product, units): tea, 5
orders(id, product):`,
      ),
    ),
    hands(
      'One after the other',
      'If the second buyer waits until the first is done, nothing can go wrong. That’s what you compare everything else with.',
      lab('Sell two units one after the other, without a guard or a retry.'),
    ),
  ],
  1002: [
    hands(
      'Two sold, one missing',
      'A and B both read 5. Each of them subtracts one and writes 4. Two teas are gone, but the shop has only noticed one.',
      python(
        `order = "ABAB"  # who does the next step? try "AABB"
stock = 5
seen = {}

for who in order:
    if who not in seen:
        seen[who] = stock
        print(who, "reads", stock)
    else:
        # Not "one less", but "what I've seen, minus one"
        stock = seen[who] - 1
        print(who, "writes", stock)

print("sold: 2 of 5")
print("left:", stock)`,
        'Let one finish before the other starts: `"AABB"`.',
        'order = "ABAB" ~> order = "AABB"',
        'left: 3',
      ),
    ),
    hands(
      'Lose a sale',
      'Let two buyers read the same number. Without protection, one of them overwrites the other.',
      lab('Let both overlap with two units, without a guard or a retry.'),
    ),
  ],
  1003: [
    hands(
      'Only if there’s still one left',
      'Two people buy the last cup. If you only subtract, you end up at minus one. With the condition, the second one simply gets nothing.',
      sql(
        `-- The first buyer
UPDATE stock SET units = units - 1
WHERE product = 'cup';

-- The second buyer, a moment later
UPDATE stock SET units = units - 1
WHERE product = 'cup'; -- try AND units > 0

-- "0 rows" would mean: sorry, sold out.
SELECT * FROM stock;`,
        'Add the condition: `AND units > 0`.',
        "WHERE product = 'cup'; -- try ~> WHERE product = 'cup' AND units > 0; -- try",
        'cup | 0',
        'stock(product, units): cup, 1; tea, 5',
      ),
    ),
    hands(
      'One lock for one cup',
      'The first one locks the row, and the second one waits. After that, they see that nothing is left.',
      lab('Let both overlap for one unit, with a row lock and no retry.'),
    ),
  ],
  1004: [
    hands(
      'A report that doesn’t contradict itself',
      'While the report is running, people keep buying. If it looks at the latest number each time, its lines don’t fit together. So the database keeps older versions for it.',
      python(
        `snapshot = False  # try True
versions = [(0, 5)]  # (time, units), old ones are kept

def read(moment):
    # The newest version that existed at this moment
    return [units for time, units in versions if time <= moment][-1]

first = read(1)
print("report, line 1:", first)

versions.append((2, 4))  # meanwhile, two people buy something
versions.append((3, 3))

second = read(1 if snapshot else 4)
print("report, line 2:", second)
print("fits together:", first == second)
# The shop itself has moved on, of course.
print("in the shop:", versions[-1][1])`,
        'Stay with the first moment: set `snapshot` to `True`.',
        'snapshot = False ~> snapshot = True',
        'fits together: True',
      ),
    ),
    hands(
      'An old picture',
      'Both see three units. One of them buys, and the picture of the other one is out of date.',
      lab('Let both overlap with three units and version checks, without a retry.'),
    ),
  ],
  1005: [
    hands(
      'Someone was faster',
      'Ann and Ben open the same page. Ann saves first. Ben’s page still has version 1, so the database turns the change away, instead of losing Ann’s.',
      js(
        `const retry = false // try true
const row = { units: 5, version: 1 }

function save(units, version) {
  if (version !== row.version) return 'no, somebody was faster'
  row.units = units
  row.version++
  return 'saved'
}

const ann = { ...row } // both open the same page
const ben = { ...row }
console.log('Ann:', save(ann.units - 1, ann.version))
console.log('Ben:', save(ben.units - 1, ben.version))

if (retry) {
  const fresh = { ...row } // look again, then calculate again
  console.log('Ben again:', save(fresh.units - 1, fresh.version))
}
console.log('units:', row.units)`,
        'Let Ben look again and retry: set `retry` to `true`.',
        'const retry = false ~> const retry = true',
        'units: 3',
      ),
    ),
    hands(
      'The second try works',
      'There are two units, so there’s enough for both. One of them just has to look again.',
      lab('Let both overlap with two units, version checks and a retry.'),
    ),
  ],
  1006: [
    hands(
      'Now nobody’s there',
      'At least one doctor has to stay. Ada and Bo both see that the other one is there, and both go home. Each of them only changed their own row.',
      python(
        `check_again = False  # try True
on_call = {"Ada": True, "Bo": True}

def may_leave(seen):
    return sum(seen.values()) >= 2  # one has to stay

# Both look at the plan at the same moment.
ada_sees, bo_sees = dict(on_call), dict(on_call)

if may_leave(ada_sees):
    on_call["Ada"] = False
    print("Ada goes home")
if may_leave(on_call if check_again else bo_sees):
    on_call["Bo"] = False
    print("Bo goes home")

print("still there:", [name for name in on_call if on_call[name]])`,
        'Check once more before leaving: set `check_again` to `True`.',
        'check_again = False ~> check_again = True',
        "still there: ['Bo']",
      ),
    ),
    hands(
      'What would be right?',
      'If they come one after the other, the second one sees that nothing is left. Every other schedule should lead to the same result.',
      lab('Let two buyers come one after the other for one unit, without a guard or a retry.'),
    ),
  ],
  1007: [
    hands(
      'You first. No, you first.',
      'A has the tea and waits for the cup. B has the cup and waits for the tea. Neither of them will ever move again. Waiting longer doesn’t help.',
      python(
        `same_order = False  # try True
wants = {"A": ["tea", "cup"], "B": ["cup", "tea"]}
if same_order:
    wants = {who: sorted(wants[who]) for who in wants}

locked = {}  # product: who has it
for who in "ABABBB":
    left = [p for p in wants.get(who, []) if locked.get(p) != who]
    if left and left[0] in locked:
        print(who, "waits for the", left[0])
    elif left:
        locked[left[0]] = who
        print(who, "locks the", left[0])
        if len(left) == 1:  # has everything, so finish and let go
            locked = {p: w for p, w in locked.items() if w != who}
            del wants[who]

if wants:
    print("stuck:", ", ".join(sorted(wants)))
else:
    print("everyone is done")`,
        'Let both start with the same product: `same_order = True`.',
        'same_order = False ~> same_order = True',
        'everyone is done',
      ),
    ),
    hands(
      'Waiting isn’t bad',
      'With a lock, the second one waits for a moment. As long as the first one finishes, that’s fine.',
      lab('Let both overlap with three units and a row lock, without a retry.'),
    ),
  ],
  1008: [
    hands(
      'Four buyers, one unit',
      'All of them look at the same moment, and all of them see one unit. Only the first one gets it. The others look again and learn that it’s sold out.',
      python(
        `units = 1  # try 3
version, sold = 1, 0
buyers = ["Ann", "Ben", "Cy", "Dee"]

while buyers:
    seen_units, seen_version = units, version  # all look at once
    again = []
    for who in buyers:
        if seen_units == 0:
            print(who, "-> sold out")
        elif seen_version == version:
            units -= 1
            version += 1
            sold += 1
            print(who, "-> got one")
        else:
            again.append(who)  # somebody was faster, so look again
    buyers = again

print("sold:", sold)
print("left:", units)`,
        'Put `3` on the shelf.',
        'units = 1 ~> units = 3',
        'sold: 3',
      ),
    ),
    hands(
      'Trying again doesn’t create cups',
      'The second buyer notices the conflict, looks again and sees zero. That’s a clear answer as well.',
      lab('Let both overlap for one unit, with version checks and a retry.'),
    ),
  ],
} as Record<number, [Page, Page]>
