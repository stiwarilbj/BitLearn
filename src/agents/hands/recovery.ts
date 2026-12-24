import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  921: [
    hands(
      'No answer, but what happened?',
      'The shop sends a payment and hears nothing back. There are two reasons why that can happen, and from the outside, they look exactly the same.',
      python(
        `lost = "answer"  # try "request"
bank = []

def charge(amount):
    if lost == "request":
        return None  # it never got there
    bank.append(amount)
    if lost == "answer":
        return None  # paid, but nobody hears about it
    return "receipt"

answer = charge(20)

# The shop can't tell the difference.
print("the shop sees:", answer or "no answer")
print("the bank knows:", bank or "nothing")`,
        'Lose the request instead: `lost = "request"`.',
        'lost = "answer" ~> lost = "request"',
        'the bank knows: nothing',
      ),
    ),
    hands(
      'Paid twice',
      'Trying again seems harmless. But if the first payment did get through, it isn’t.',
      lab('Lose one answer after the payment, and pay twice by trying again.'),
    ),
  ],
  922: [
    hands(
      'The bank recognizes it',
      'Each purchase has its own key. If the same key comes again, it’s the same purchase, and the bank does nothing.',
      sql(
        `CREATE TABLE payments (key TEXT PRIMARY KEY, amount INT);

-- One purchase, sent twice because the answer got lost
INSERT OR IGNORE INTO payments VALUES ('cart-1', 20);
INSERT OR IGNORE INTO payments VALUES ('cart-1', 20);

-- A new purchase, tomorrow
INSERT OR IGNORE INTO payments VALUES ('cart-1', 20); -- try 'cart-2'

SELECT COUNT(*) AS payments, SUM(amount) AS total
FROM payments;`,
        "Tomorrow’s purchase is a new one. Give it the key `'cart-2'`.",
        "VALUES ('cart-1', 20); -- try ~> VALUES ('cart-2', 20); -- try",
        '2 | 40',
      ),
    ),
    hands(
      'Once, in spite of everything',
      'The answer gets lost, and you try again. With a key, the customer still only pays once.',
      lab('Lose one answer after the payment, and get the receipt within two seconds.'),
    ),
  ],
  923: [
    hands(
      'Write it down before you do it',
      'The power goes out right after the payment. The next worker has to know that something was going on. For that, the note has to be there first.',
      python(
        `note_first = False  # try True
disk, bank = [], []

def pay(key):
    if note_first:
        disk.append(key)  # "I'm about to pay this"
    bank.append(key)
    raise RuntimeError("power cut")
    disk.append(key)  # it never gets here

try:
    pay("order-7")
except RuntimeError as error:
    print(error)

if disk:  # the next worker looks at the disk
    print("unfinished:", disk[0])
    print("the bank says:", "paid" if disk[0] in bank else "not paid")
else:
    print("nothing noted. Was it paid? Nobody knows.")`,
        'Note it down first: set `note_first` to `True`.',
        'note_first = False ~> note_first = True',
        'the bank says: paid',
      ),
    ),
    hands(
      'Start over, pay twice',
      'This workflow remembers nothing. If you pull the plug after the charge, it starts from the beginning after the restart. See what the customer finds on their statement.',
      sim('durable', {}, 'Cause a second charge with a single power cut.', 'charges=2'),
    ),
  ],
  924: [
    hands(
      'Not everyone at once',
      'Sixty programs fail at the same moment. If all of them wait equally long, they all come back at the same moment, too. A bit of chance spreads them out.',
      python(
        `import random
random.seed(4)
by_chance = False  # try True
can_do = 15  # calls per second, the others fail

due = [(0, 1)] * 60  # (second, how long to wait next time)
load = [0] * 14
for second in range(14):
    now = [d for d in due if d[0] == second]
    due = [d for d in due if d[0] != second]
    load[second] = len(now)
    for _, wait in now[can_do:]:
        pause = random.randint(1, 3 * wait) if by_chance else wait
        due.append((second + pause, wait * 2))

chart(load, "Calls in each second")
print("busiest second after that:", max(load[1:]))`,
        'Let chance decide: set `by_chance` to `True`.',
        'by_chance = False ~> by_chance = True',
        '/after that: [12]\\d$/',
      ),
    ),
    hands(
      'Seven seconds, then they’re gone',
      'Three answers get lost, and the fourth one arrives. Whether that’s still in time depends on the pauses.',
      python(
        `pauses = [1, 2, 4]  # between the tries, try [1, 1, 1]
patience = 7  # seconds

row = []
for n in range(4):
    row.append("green")  # each try takes one second
    if n < 3:
        row += ["gray"] * pauses[n]

for second in range(patience, len(row)):
    row[second] = "red"  # too late

grid([row], "Green is a try, gray a pause, red is too late")
print("the fourth answer comes after", len(row), "s")
print("in time" if len(row) <= patience else "the customer is gone")`,
        'Wait one second each time: `[1, 1, 1]`.',
        'pauses = [1, 2, 4] ~> pauses = [1, 1, 1]',
        'in time',
      ),
    ),
  ],
  925: [
    hands(
      'The list of ways back',
      'After every step that worked, the program notes how to take it back. If something fails, it walks through this list from the end.',
      python(
        `steps = [("hold seat", "give seat back"),
         ("charge card", "refund card"),
         ("print ticket", "void ticket")]
fails_at = "print ticket"  # try "charge card"

way_back = []
for do, undo in steps:
    if do == fails_at:
        print(do, "FAILED, going back:")
        # The last step is the first one to be taken back.
        for u in reversed(way_back):
            print("  ", u)
        break
    print(do, "ok")
    way_back.append(undo)`,
        'Let the charge fail. How much is there to take back now?',
        'fails_at = "print ticket"  # try "charge card" ~> fails_at = "charge card"',
        'charge card FAILED, going back:\n   give seat back',
      ),
    ),
    hands(
      'Everything in reverse',
      'The card is declined for good, and a seat is already on hold. Somebody has to give it back. Switch on what’s missing and let it run.',
      sim(
        'durable',
        { journal: true, keys: true, fails: 'card' },
        'Let the job end cleanly, without a blocked seat.',
        'undone=1 seats=0',
      ),
    ),
  ],
  926: [
    hands(
      'A budget for the whole run',
      'Each tool may be tried three times. That sounds strict, but with four tools it adds up to twelve calls. One budget for the entire run keeps a lid on it.',
      js(
        `// All four tools are down.
const tools = ['search', 'scan', 'policy', 'refund']
const triesPerTool = 3
const budget = 100 // try 5

let calls = 0
for (const tool of tools) {
  for (let n = 1; n <= triesPerTool; n++) {
    if (calls >= budget) break // the whole run has had enough
    calls++
  }
}
console.log('calls:', calls)
console.log(calls >= budget ? 'stopped by the budget' : 'all tries used')`,
        'Give the whole run a budget of `5`.',
        'budget = 100 // try 5 ~> budget = 5',
        'stopped by the budget',
      ),
    ),
    hands(
      'Shorter, longer, shorter',
      'One agent wants the text shorter, and the other one wants it longer. Neither of them notices the circle. The program around them counts the rounds.',
      python(
        `words = 100
max_rounds = 50  # try 3

for round_number in range(1, max_rounds + 1):
    # Each critic is right, from its own point of view.
    if words >= 100:
        words -= 40
    else:
        words += 40
print("rounds:", round_number)
print("words:", words)
print("a person decides" if max_rounds < 10 else "that was expensive")`,
        'Stop after three rounds: `max_rounds = 3`.',
        'max_rounds = 50  # try 3 ~> max_rounds = 3',
        'a person decides',
      ),
    ),
  ],
  927: [
    hands(
      'Who waits the longest?',
      'Four cases have been handed over to people. In the order in which they came in, the most urgent one is at the bottom. Sort them so that nobody has to search.',
      sql(
        `SELECT customer, unknown, minutes
FROM handovers
ORDER BY customer; -- try minutes DESC`,
        'Put the one who has waited longest at the top: `ORDER BY minutes DESC`.',
        'ORDER BY customer; -- try minutes DESC ~> ORDER BY minutes DESC;',
        '/^customer \\| unknown \\| minutes\\nMina \\| did the refund go through \\| 45/',
        'handovers(customer, unknown, minutes): Ada, nothing, 3; Lee, which address, 12; Lind, nothing, 8; Mina, did the refund go through, 45',
      ),
    ),
    hands(
      'The scanner is down',
      'Usually, the agent finds the parcel by itself. Switch off the scanner, and watch what it does. It should try again, but not forever.',
      sim(
        'loop',
        { tools: 'find_order live_scan', limit: 8 },
        'Let the run end with a person taking over.',
        'person=1',
      ),
    ),
  ],
  928: [
    hands(
      'Three lost answers, one payment',
      'Every try gets through to the bank, but the answer gets lost three times. Watch what a key changes about that.',
      python(
        `same_key = False  # try True
lost_answers = 3
bank = {}

def charge(key, amount):
    global lost_answers
    bank[key] = amount  # the same key is the same payment
    if lost_answers > 0:
        lost_answers -= 1
        return None
    return "receipt"

pause = 1
for n in range(1, 5):
    key = "order-7" if same_key else "order-7, try " + str(n)
    answer = charge(key, 20)
    print("try", n, "->", answer or "nothing, wait " + str(pause))
    pause *= 2

print("payments:", len(bank))
print("charged:", sum(bank.values()), "dollars")`,
        'Use the same key each time: `same_key = True`.',
        'same_key = False ~> same_key = True',
        'charged: 20',
      ),
    ),
    hands(
      'Two power cuts, one trip',
      'Now for the big test. The power goes out at least twice, wherever you like. In the end, there should be one seat, one charge and one email. You decide what the workflow needs for that.',
      sim(
        'durable',
        {},
        'Survive two power cuts with exactly one charge and one email.',
        'done=1 charges=1 mails=1 crashes>=2',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
