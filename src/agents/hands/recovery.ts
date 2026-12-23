import { hands, lab, type Page } from '../../read/model.ts'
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
      'Still not sure',
      'Two tries, two lost answers. The customer has only paid once, but you haven’t heard about it yet.',
      lab('Lose two answers in two tries with a key, and stay unsure.'),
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
      'One second in between',
      'Two requests never arrive. The third one works. The pauses in between give the service some air.',
      lab('Lose two requests before the payment, and be done in five seconds.'),
    ),
  ],
  925: [
    hands(
      'Give it more and more time',
      'This program really tries three times in vain. With a factor of 2, every pause is twice as long as the one before.',
      js(
        `const factor = 1 // try 2
let failures = 3 // the service is down three times
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

async function call() {
  if (failures-- > 0) throw new Error('no answer')
  return 'receipt'
}

let pause = 50, total = 0
for (let n = 1; n <= 5; n++) {
  try {
    console.log('try', n, '->', await call())
    break // done, so no more tries
  } catch (error) {
    console.log('try', n, '->', error.message + ', wait', pause)
    await wait(pause)
    total += pause
    pause *= factor
  }
}
console.log('waited', total, 'ms')`,
        'Double the pauses: `factor = 2`.',
        'factor = 1 ~> factor = 2',
        'waited 350 ms',
      ),
    ),
    hands(
      'Longer pauses, one payment',
      'The pauses protect the service. The key protects the customer. You need both of them.',
      lab('Lose two answers, double the pauses, and still charge only once.'),
    ),
  ],
  926: [
    hands(
      'Four tries doesn’t mean four times',
      'Four tries were planned in advance. The first one works. Now somebody has to tell the other three that they aren’t needed.',
      python(
        `look_first = False  # try True
planned = ["try 1", "try 2", "try 3", "try 4"]
state, sent = "open", 0

for attempt in planned:
    # Has it been finished in the meantime?
    if look_first and state == "done":
        print(attempt, "- not needed anymore")
        continue
    sent += 1
    state = "done"  # the service answers right away
    print(attempt, "- sent, and it worked")

print("sent:", sent, "of", len(planned), "allowed")`,
        'Look before every try: set `look_first` to `True`.',
        'look_first = False ~> look_first = True',
        'sent: 1',
      ),
    ),
    hands(
      'The first one works',
      'You have four tries, but you don’t have to use them. A clear answer ends it.',
      lab('Allow four tries and stop after the first clean answer.'),
    ),
  ],
  927: [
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
    hands(
      'Just in time',
      'Three answers get lost after the payment. The customer waits for seven seconds and not a second longer.',
      lab('Get the receipt at the fourth try, within seven seconds.'),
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
      'Everything together',
      'Tries, key and longer pauses. With all three, even a bad connection does no harm.',
      lab('Lose three answers, double the pauses, and get one receipt for one payment.'),
    ),
  ],
} as Record<number, [Page, Page]>
