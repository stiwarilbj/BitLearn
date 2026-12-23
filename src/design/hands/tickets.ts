import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  849: [
    hands(
      'The last seat, twice',
      'Two phones show the same seat as free. The database only gives it away if it’s still free at that very moment.',
      sql(
        `CREATE TABLE seats (seat TEXT, held_by TEXT);
INSERT INTO seats VALUES ('A12', NULL); -- try 'Ben'

-- Look and take, in one single step
UPDATE seats SET held_by = 'Ann'
WHERE seat = 'A12' AND held_by IS NULL;

-- A bit later, and too late:
UPDATE seats SET held_by = 'Cy'
WHERE seat = 'A12' AND held_by IS NULL;

SELECT * FROM seats;`,
        "Let Ben have it already: write `'Ben'` instead of `NULL`.",
        "VALUES ('A12', NULL) ~> VALUES ('A12', 'Ben')",
        'A12 | Ben',
      ),
    ),
    hands(
      'Many hands, one seat',
      'Several people try for each seat. Every attempt is one more write.',
      lab('Find the most attempts per seat with at most 1,200 writes in total.'),
    ),
  ],
  850: [
    hands(
      'A door that lets in a few at a time',
      '100,000 people come at noon. A waiting room gives everyone a number and only lets in as many as the shop can handle.',
      python(
        `per_minute = 200  # let in, try 1000
shop_can = 500  # people at the same time
stay = 1.4  # minutes that each one needs

inside, in_line = [], 2000
history = []
for minute in range(8):
    inside = [end for end in inside if end > minute]
    new = min(per_minute, in_line)
    in_line -= new  # in the order of their numbers
    inside += [minute + stay] * new
    history.append(len(inside))

chart(history, "People in the shop")
print("most at once:", max(history))
print("the shop", "breaks down" if max(history) > shop_can
      else "stays quick")
print("still waiting outside:", in_line)`,
        'Open the door wide: `per_minute = 1000`.',
        'per_minute = 200 ~> per_minute = 1000',
        'breaks down',
      ),
    ),
    hands(
      'How fast may the line move?',
      'Groups are let in one after another. The shop has to be able to take them.',
      lab('Find the most groups with at most 840 new people per minute.'),
    ),
  ],
  851: [
    hands(
      'Held, but only for a while',
      'A seat in a cart is held for a few minutes. After that, it’s free again, even if the cleanup is running late. What counts is the time.',
      python(
        `now = 9  # minutes, try 6
hold = {"seat": "A12", "by": "Ben", "until": 8}
paid = False

def free(hold, now):
    # Don't wait for a cleaner. Just look at the clock.
    return not paid and now >= hold["until"]

if free(hold, now):
    print("Ben's hold has run out")
    hold = {"seat": "A12", "by": "Cy", "until": now + 8}
    print("Cy gets: yes, until minute", hold["until"])
else:
    print("Cy gets: no, please try in",
          hold["until"] - now, "minutes")
print("held by:", hold["by"])`,
        'Look a bit earlier: `now = 6`.',
        'now = 9 ~> now = 6',
        'Cy gets: no',
      ),
    ),
    hands(
      'How long may you think about it?',
      'Everyone who holds a seat blocks it for others. The longer it takes, the more seats are blocked.',
      lab('Find the longest hold with at most 600 blocked seats.'),
    ),
  ],
  852: [
    hands(
      'First reserve the money, then take it',
      'The bank first sets the money aside. Only when the seat is safe do you really take it. If something goes wrong, you let it go again.',
      python(
        `seat_free = True  # try False
bank = {"Ann": 100, "aside": 0}

# 1. Set it aside. Nobody has lost anything yet.
bank["Ann"] -= 60
bank["aside"] += 60
print("set aside:", bank)

# 2. Now try to get the seat.
if seat_free:
    bank["aside"] -= 60  # 3. really take it
    print("the seat is yours, 60 paid")
else:
    bank["Ann"] += 60  # 3. let it go again
    bank["aside"] -= 60
    print("sorry, nothing was paid")

print("Ann has:", bank["Ann"])`,
        'Let the seat be gone: set `seat_free` to `False`.',
        'seat_free = True ~> seat_free = False',
        'Ann has: 100',
      ),
    ),
    hands(
      'Waiting for the bank',
      'Each call to the bank takes a while, and you’re holding the seat in the meantime.',
      lab('Find the most calls with at most 1,300 ms in total.'),
    ),
  ],
  853: [
    hands(
      'Paid, but no mail',
      'The order is stored, and then the server restarts. If the mail was only in its memory, it’s gone. A list in the database survives.',
      python(
        `in_database = False  # try True
database = {"orders": [], "mails": []}
memory = []

database["orders"].append("A12 for Ann")
if in_database:
    database["mails"].append("Your ticket A12")  # same transaction
else:
    memory.append("Your ticket A12")

memory.clear()  # the server restarts, right now

mails = database["mails"] + memory
for mail in mails:
    print("Ann gets the mail:", mail)
if not mails:
    print("no mail, and nobody notices")
print("orders:", len(database["orders"]))`,
        'Keep it in the database: set `in_database` to `True`.',
        'in_database = False ~> in_database = True',
        'Ann gets the mail',
      ),
    ),
    hands(
      'Get the mails out',
      'After a rush, thousands of mails are waiting. Several helpers send them at the same time.',
      lab('Find the fewest helpers that leave at most 500.'),
    ),
  ],
  854: [
    hands(
      'Four seats, or none at all',
      'A family wants four seats together. If one of them is taken, three don’t help. So it’s all or nothing.',
      python(
        `taken = {"A3"}  # try set()
wanted = ["A4", "A2", "A1", "A3"]

got = []
# Everyone goes in the same order, so nobody blocks anybody.
for seat in sorted(wanted):
    if seat in taken:
        print(seat, "is taken, so give back", got)
        got = []
        break
    got.append(seat)
    print("got", seat)

print("family has:", " ".join(got) or "nothing, but also no half")`,
        'Let `A3` be free: `taken = set()`.',
        'taken = {"A3"} ~> taken = set()',
        'family has: A1 A2 A3 A4',
      ),
    ),
    hands(
      'How many families at once?',
      'Each family checks several seats together. That makes a few more checks each time.',
      lab('Find the most families with at most 24 checks.'),
    ),
  ],
  855: [
    hands(
      'Everyone wants the front row',
      'The venue has 40 parts, but nine out of ten want the same one. On average, everything looks quiet, and still it’s stuck.',
      python(
        `filter_ = False  # stop hopeless tries early? try True
parts = 8
free_seats = 90  # in the front

load = [60] * parts
load[0] = 1800  # everyone wants to sit in the front
if filter_:
    # If it's sold out anyway, you don't have to ask the database.
    load[0] = min(load[0], free_seats)

chart(load, "Tries per second in each part")
print("average:", round(sum(load) / parts))
print("busiest part:", max(load))
# The average would have told you that everything's fine.`,
        'Put a waiting line in front of it: set `filter_` to `True`.',
        'filter_ = False ~> filter_ = True',
        'busiest part: 90',
      ),
    ),
    hands(
      'Stop hopeless tries',
      'Most of the tries for the front row can’t work out. You can turn them away before they reach the database.',
      lab('Find the smallest share with at most 600 writes per second.'),
    ),
  ],
  856: [
    hands(
      'The payment that came too late',
      'Ben’s hold ran out, and Cy has the seat. Now the bank reports that Ben has paid after all. The seat stays with Cy, and Ben gets the money back.',
      python(
        `message_at = 12  # minute, try 7
seat = {"by": "Ben", "until": 8, "paid": False}
refunds = []

if message_at >= seat["until"]:
    seat = {"by": "Cy", "until": 20, "paid": False}
    print("minute 8: the hold has run out, now Cy has it")

print("minute", str(message_at) + ": the bank says Ben has paid")
if seat["by"] == "Ben":
    seat["paid"] = True
    print("Ben has the seat")
else:
    # Never take the seat away again. Give back the money instead.
    refunds.append(("Ben", 60))
    print("Cy keeps the seat, refund:", refunds)`,
        'Let the message come earlier: at minute `7`.',
        'message_at = 12 ~> message_at = 7',
        'Ben has the seat',
      ),
    ),
    hands(
      'Clear up the odd cases',
      'Orders with open questions are checked by helpers. Nobody should have too many of them.',
      lab('Find the fewest helpers with at most 90 orders each.'),
    ),
  ],
} as Record<number, [Page, Page]>
