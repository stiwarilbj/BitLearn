import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  761: [
    hands(
      'All of it, or none of it',
      'A transfer has two steps: take money from one account and add it to the other. Here, the program stops after the first one. A transaction holds both together, and you can take all of it back.',
      sql(
        `BEGIN;
UPDATE accounts SET money = money - 30 WHERE name = 'Ann';
-- the power fails before Bo gets the money
COMMIT;  -- try ROLLBACK

SELECT name, money FROM accounts;
SELECT SUM(money) AS together FROM accounts;`,
        'Replace `COMMIT` with `ROLLBACK`.',
        'COMMIT;  -- try ROLLBACK ~> ROLLBACK;',
        `together
150`,
        'accounts(name, money): Ann, 100; Bo, 50',
      ),
    ),
    hands(
      'The crash in the middle',
      '40 dollars should move from one account to the other. The program crashes between the two steps.',
      lab('Make sure that there are still 100 dollars after the crash.'),
    ),
  ],
  762: [
    hands(
      'Read something that never was',
      'B writes 999 but takes it back later. If A is allowed to read it in between, A works with a number that never existed.',
      python(
        `committed_only = False  # try True
final = 100
draft = None  # what B has written, but not confirmed

for step in ["B writes 999", "A reads", "B takes it back"]:
    if step == "B writes 999":
        draft = 999
    elif step == "A reads":
        # The question is whose version A gets to see.
        seen = final if committed_only or draft is None else draft
        step = "A reads " + str(seen)
    else:
        draft = None
    print(step)

print("really there:", final)`,
        'Only let A read what’s final: `committed_only = True`.',
        'committed_only = False ~> committed_only = True',
        'A reads 100',
      ),
    ),
    hands(
      'The first rule break',
      'Go through the events one at a time. At some point, somebody sees something that isn’t confirmed yet.',
      lab('Find the first event that breaks the rule.'),
    ),
  ],
  763: [
    hands(
      'Same question, different answer',
      'You ask twice within one report, and in between, someone changes the price. With a snapshot, you get the same answer both times.',
      python(
        `snapshot = False  # try True
prices = {"lamp": 20}

photo = dict(prices)  # what it looked like at the start
def read(name):
    return photo[name] if snapshot else prices[name]

first = read("lamp")
prices["lamp"] = 25  # someone else, in the middle of the report
second = read("lamp")

print("first:", first, " second:", second)
print("the report is", "consistent" if first == second
      else "wrong, it uses two prices")`,
        'Work with a snapshot: set `snapshot` to `True`.',
        'snapshot = False ~> snapshot = True',
        'the report is consistent',
      ),
    ),
    hands(
      'Twenty stays twenty',
      'The report reads the same row twice. Two levels of protection are on offer.',
      lab('Keep the first value until the end of the report.'),
    ),
  ],
  764: [
    hands(
      'A new row appears',
      'You count the bookings for Friday. Then someone adds one, and you count again. No row has changed, but there’s one more.',
      sql(
        `SELECT 'first count' AS moment, COUNT(*) AS bookings
FROM bookings WHERE day = 'Fri';

-- Somebody else gets in between:
INSERT INTO bookings VALUES ('Cy', 'Fri'); -- try 'Sat'

SELECT 'second count' AS moment, COUNT(*) AS bookings
FROM bookings WHERE day = 'Fri';`,
        "Let the new one be on `'Sat'`.",
        "('Cy', 'Fri') ~> ('Cy', 'Sat')",
        'second count | 2',
        'bookings(name, day): Ann, Fri; Ben, Fri; Di, Mon',
      ),
    ),
    hands(
      'Lock the gap as well',
      'Locking the rows you found isn’t enough, because the new one wasn’t there yet. You have to lock the range that you asked about.',
      js(
        `const lockRange = false // try true
const ages = [12, 20, 24, 40]
const range = [18, 30]
const count = () =>
  ages.filter((a) => a >= range[0] && a <= range[1]).length

console.log('first count:', count())

const newOne = 27
const inRange = newOne >= range[0] && newOne <= range[1]
if (lockRange && inRange) {
  console.log(newOne, 'has to wait until the report is done')
} else {
  ages.push(newOne) // this row didn't exist, so nobody locked it
}
console.log('second count:', count())`,
        'Lock the whole range: set `lockRange` to `true`.',
        'const lockRange = false ~> const lockRange = true',
        'second count: 2',
      ),
    ),
  ],
  765: [
    hands(
      'Did somebody get there first?',
      'You and Kim both opened version 7. Each save says which version it’s based on. If that’s not the current one, it’s refused.',
      python(
        `your_version = 7  # try 8
page = {"version": 7, "text": "draft"}

def save(who, based_on, text):
    if page["version"] != based_on:
        # Nothing is lost, you just have to look again.
        return who + ": refused, it's version " + str(page["version"])
    page["version"] += 1
    page["text"] = text
    return who + ": saved as version " + str(page["version"])

print(save("Kim", 7, "Kim's text"))
print(save("you", your_version, "your text"))
print("on the page:", page["text"])`,
        'Reload before you save: `your_version = 8`.',
        'your_version = 7 ~> your_version = 8',
        'you: saved as version 9',
      ),
    ),
    hands(
      'The right number',
      'Only the current version can be replaced. Which one do you have to name?',
      lab('Send the version that’s allowed to replace the row.'),
    ),
  ],
  766: [
    hands(
      'Both look, both leave',
      'One doctor always has to be on call. Both look at the same moment, see two names, and sign out. Each decision alone was fine.',
      python(
        `one_by_one = False  # try True
on_call = ["Ann", "Ben"]

seen = {}
if not one_by_one:
    # Both look at the same picture.
    seen = {"Ann": len(on_call), "Ben": len(on_call)}

for name in ("Ann", "Ben"):
    count = seen.get(name, len(on_call))
    if count >= 2:
        on_call.remove(name)
        print(name, "sees", count, "and leaves")
    else:
        print(name, "sees", count, "and stays")

print("still on call:", on_call)`,
        'Let Ben look only after Ann is done: set it to `True`.',
        'one_by_one = False ~> one_by_one = True',
        "still on call: ['Ben']",
      ),
    ),
    hands(
      'The second one has to see the first',
      'Two decisions, one rule. The second one should know what the first one did.',
      lab('Make the second one notice the change.'),
    ),
  ],
  767: [
    hands(
      'The diary comes first',
      'Before the database touches the table, it writes the change to its log. After a crash, it reads the log and catches up.',
      python(
        `log_first = True  # try False
table = {"Ann": 100}  # on disk
log = []  # also on disk, but quick to write

new = 70
if log_first:
    log.append(("Ann", new))
print("customer hears: saved")

# Crash! The table on disk hasn't been touched yet.
print("on disk:", table["Ann"])

for name, value in log:
    table[name] = value  # do it again from the log
print("after the restart:", table["Ann"])`,
        'Skip the log: set `log_first` to `False`.',
        'log_first = True ~> log_first = False',
        'after the restart: 100',
      ),
    ),
    hands(
      'When may you say “saved”?',
      'Write it down, wait until it’s really on the disk, and only then answer. If you answer earlier, a power cut can make you a liar.',
      js(
        `const steps = ['write log', 'flush', 'answer', 'table']

let worst = 'nothing promised'
for (let crash = 1; crash <= steps.length; crash++) {
  const done = steps.slice(0, crash) // the power goes out here
  const promised = done.includes('answer')
  // Without a flush, it's only in memory, and that's empty now.
  const safe = done.includes('flush')
  const result = !promised
    ? 'nothing promised'
    : safe ? 'promised and kept' : 'promised, but lost'
  console.log('crash after', done.at(-1) + ':', result)
}`,
        "Answer too early: swap `'flush'` and `'answer'`.",
        "['write log', 'flush', 'answer', 'table'] ~> ['write log', 'answer', 'flush', 'table']",
        'promised, but lost',
      ),
    ),
  ],
  768: [
    hands(
      'The same receipt twice',
      'The answer got lost, so the shop sends the request again. The server knows the number and simply gives the same answer once more.',
      python(
        `requests = ["a1", "a1"]  # one order, sent twice, try "b2"
answers = {}  # number: what we answered back then
paid = 0

for number in requests:
    if number in answers:
        print(number, "again:", answers[number])
        continue
    paid += 30
    # Payment and answer are saved together.
    answers[number] = "receipt " + str(len(answers) + 1)
    print(number, "new:", answers[number])

print("paid:", paid)`,
        'Send a new number the second time: `"b2"`.',
        'requests = ["a1", "a1"] ~> requests = ["a1", "b2"]',
        'paid: 60',
      ),
    ),
    hands(
      'The database guards the number',
      'The number is a primary key, and it’s in the same transaction as the order. If it’s already there, nothing happens at all.',
      sql(
        `CREATE TABLE requests (number TEXT PRIMARY KEY, answer TEXT);

INSERT INTO requests VALUES ('a1', 'lamp');
-- The answer got lost, so the shop asks once more.
INSERT OR IGNORE INTO requests VALUES ('a1', 'lamp again');

SELECT * FROM requests;
SELECT 'orders' AS what, COUNT(*) AS n FROM requests;`,
        "Send another number: change the last `'a1'` to `'b2'`.",
        "VALUES ('a1', 'lamp again') ~> VALUES ('b2', 'lamp again')",
        'orders | 2',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
