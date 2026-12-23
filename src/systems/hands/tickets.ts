import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  177: [
    hands(
      'A promise for every screen',
      'Not every screen needs the truth right now. The program gives each one a limit and tells you which of them can use a copy.',
      python(
        `# How old may the data be, in seconds?
max_age = {"concert photos": 86400, "seat map": 0,  # try 5
           "buy button": 0, "my tickets": 0}
copy_is_behind = 2

for screen, limit in max_age.items():
    if limit >= copy_is_behind:
        print(screen + ":", "a copy is fine")
    else:
        # Only the owner of the data knows what's true right now.
        print(screen + ":", "ask the owner")`,
        'Relax the seat map: set it to `5` seconds.',
        '"seat map": 0, ~> "seat map": 5,',
        'seat map: a copy is fine',
      ),
    ),
    hands(
      'Promises you can test',
      'A promise is only useful if you can check it. Here are two, written as code: one ticket per seat, and a buyer never sees their order go backward.',
      js(
        `const tickets = [
  { buyer: 'Ann', seat: 'K9' },
  { buyer: 'Bo', seat: 'K10' }, // try 'K9'
]
const annSaw = [7, 7, 8] // versions of the order page

const seats = new Set(tickets.map((t) => t.seat))
const onePerSeat = seats.size === tickets.length
// Each version must be at least as new as the one before.
const forward = annSaw.every((v, i) => i === 0 || v >= annSaw[i - 1])

console.log('one ticket per seat:', onePerSeat ? 'kept' : 'BROKEN')
console.log('never backward:', forward ? 'kept' : 'BROKEN')`,
        "Sell K9 twice: change Bo’s seat to `'K9'`.",
        "{ buyer: 'Bo', seat: 'K10' } ~> { buyer: 'Bo', seat: 'K9' }",
        'one ticket per seat: BROKEN',
      ),
    ),
  ],
  178: [
    hands(
      'Do rivals meet?',
      'Two buyers want the same seat. One shard can only judge if both requests end up there. That depends on what goes into the key.',
      python(
        `use_buyer = False  # try True

def shard(show, seat, buyer):
    key = show + seat[0]  # the show and the row
    if use_buyer:
        key = buyer
    return sum(ord(letter) for letter in key) % 8

ann = shard("Hamlet", "K9", "Ann")
bo = shard("Hamlet", "K9", "Bo")
print("Ann goes to shard", ann, "and Bo to shard", bo)
print("one judge" if ann == bo else "two judges, two winners")`,
        'Put the buyer into the key: set `use_buyer` to `True`.',
        'use_buyer = False ~> use_buyer = True',
        'two judges',
      ),
    ),
    hands(
      '“Sold” only when it’s safe',
      'The shard has three copies. It says “sold” once a majority has the ticket on disk. Then one machine may die without losing the sale.',
      python(
        `needed = 2  # copies before we say "sold", try 1
copies = {"A": None, "B": None, "C": None}

for number, name in enumerate(copies, start=1):
    copies[name] = "K9 belongs to Ann"
    if number == needed:
        print("Ann sees: sold! Stored on", number)
        break

del copies["A"]  # machine A burns down
left = [c for c in copies.values() if c]
print("after the crash:", left[0] if left else "seat K9 is free")`,
        'Answer too early: set `needed` to `1`.',
        'needed = 2 ~> needed = 1',
        'after the crash: seat K9 is free',
      ),
    ),
  ],
  179: [
    hands(
      'Ana taps twice',
      'The receipt never arrived, so Ana taps again. If the app keeps the ID, the server finds the old ticket.',
      python(
        `keep_id = True  # try False
orders, owner = {}, {}

def buy(request, seat):
    if request in orders:
        return "here is your ticket again: " + orders[request]
    if seat in owner:
        return seat + " is already sold (to Ana, but who knows?)"
    owner[seat] = request
    orders[request] = seat
    return "sold: " + seat

print("(lost)", buy("Q81", "K9"))
print("Ana sees:", buy("Q81" if keep_id else "Q82", "K9"))`,
        'Make the app forget: set `keep_id` to `False`.',
        'keep_id = True ~> keep_id = False',
        'K9 is already sold',
      ),
    ),
    hands(
      'The answer is already in the table',
      'Before doing anything, the server looks up the request. If there’s a row, the row is the answer. There’s nothing left to decide.',
      sql(
        `-- One row with an answer, no matter if the order exists.
SELECT COALESCE(
  (SELECT 'known: send ticket ' || ticket
   FROM orders
   WHERE request = 'Q81'), -- try Q99
  'new: go and sell it'
) AS what_to_do;`,
        'Ask for a request that’s new: change `Q81` to `Q99`.',
        "'Q81' ~> 'Q99'",
        'new: go and sell it',
        'orders(request, seat, ticket): Q80, B2, T-551; Q81, K9, T-552',
      ),
    ),
  ],
  180: [
    hands(
      'The phone knows more than the airport',
      'Ana buys at home and opens the ticket at the airport, in another region. The phone carries a number, and the airport copy has to keep up with it.',
      python(
        `phone_has_seen = 47  # the version of the purchase
home = 48
airport = 45  # try 48

if airport >= phone_has_seen:
    print("ticket from the airport copy, 5 ms")
else:
    print("airport is", phone_has_seen - airport, "behind")
    # Slower, but it has what Ana needs.
    print("ask home instead, 120 ms")`,
        'Let the copy catch up: set `airport` to `48`.',
        'airport = 45 ~> airport = 48',
        'ticket from the airport copy',
      ),
    ),
    hands(
      'Keep the page from going back',
      'The phone remembers the newest version it has seen, across every read. Send each one to the fastest place that’s allowed.',
      lab('Route the buyer’s reads without ever going backward.'),
    ),
  ],
  181: [
    hands(
      'The cable breaks',
      'Five copies in two regions, and the cable between them is cut. Someone in each region wants the last seat. One side can still decide.',
      python(
        `copies = {"East": 3, "West": 2}  # try 2 and 3
total = sum(copies.values())

for region, count in copies.items():
    if count > total / 2:
        print(region + ": sold, stored on", count, "of", total)
    else:
        # Saying "please wait" is the honest answer here.
        print(region + ": please wait, only", count, "of", total)`,
        'Move a copy to the West: use `{"East": 2, "West": 3}`.',
        '{"East": 3, "West": 2} ~> {"East": 2, "West": 3}',
        'West: sold',
      ),
    ),
    hands(
      'Can this side elect a leader?',
      'A side needs three healthy voters. Who’s on it, who’s awake, and does it add up to a majority? Play with the list.',
      js(
        `const servers = {
  A: { side: 'East', awake: true },
  B: { side: 'East', awake: true },
  C: { side: 'West', awake: true },
  D: { side: 'East', awake: false }, // try true
  E: { side: 'West', awake: true },
}
const all = Object.entries(servers)

for (const side of ['East', 'West']) {
  const voters = all.filter(([, s]) => s.side === side && s.awake)
  const names = voters.map(([name]) => name).join('')
  // Sleeping servers still count in the total.
  const can = voters.length > all.length / 2
  console.log(side, can ? 'can sell' : 'has to wait', '- voters', names)
}`,
        'Wake up D: change its `awake` to `true`.',
        "D: { side: 'East', awake: false } ~> D: { side: 'East', awake: true }",
        'East can sell',
      ),
    ),
  ],
  182: [
    hands(
      'Crash between two steps',
      'The sale is saved, and then the server wants to send the email. If it dies in between, nobody ever hears about the ticket.',
      python(
        `use_outbox = False  # try True
database = {"sales": [], "outbox": []}

database["sales"].append("K9")
if use_outbox:
    # Same transaction: both are saved or neither is.
    database["outbox"].append("K9 is yours")
print("saved. Now the server crashes.")

# After the restart, the mail carrier looks into the outbox.
for letter in database["outbox"]:
    print("email:", letter)
print("letters found:", len(database["outbox"]))`,
        'Put both in one drawer: set `use_outbox` to `True`.',
        'use_outbox = False ~> use_outbox = True',
        'email: K9 is yours',
      ),
    ),
    hands(
      'The mail carrier starts again',
      'It sends a letter and dies before crossing it off. After the restart, it sends the letter again. The receiver checks the ID, so nobody minds.',
      js(
        `const outbox = [{ id: 'm1', text: 'K9 is yours', sent: false }]
const seen = new Set()
let inbox = 0

function receive(id) {
  if (seen.has(id)) return // an old one
  seen.add(id)
  inbox++
}
for (const run of [1, 2]) {
  for (const letter of outbox.filter((l) => !l.sent)) {
    console.log('run', run, 'sends', letter.id)
    receive(letter.id)
    if (run === 1) break // crash before crossing it off
    letter.sent = true
  }
}
console.log('emails in the inbox:', inbox)`,
        'Let the receiver forget: remove the line with `if (seen.has(id)) return`.',
        'if (seen.has(id)) return // an old one ~> // an old one',
        'emails in the inbox: 2',
      ),
    ),
  ],
  183: [
    hands(
      'A letter from a newer term',
      'The old leader wakes up and still thinks it’s in charge. Then a message with a higher term arrives, and it steps down at once.',
      python(
        `me = {"role": "leader", "term": 11, "version": 45}
message_term = 12  # try 10

if message_term > me["term"]:
    me["term"] = message_term
    me["role"] = "follower"  # someone else was elected
    print("stepping down, now in term", me["term"])
else:
    print("an old message, still", me["role"])

# Being back isn't the same as being up to date.
print("may answer reads at v48:", me["version"] >= 48)`,
        'Send an old message instead: set `message_term` to `10`.',
        'message_term = 12 ~> message_term = 10',
        'still leader',
      ),
    ),
    hands(
      'Read while it catches up',
      'The old leader is back, but it’s behind. Your floor is 48, and every answer can raise it.',
      lab('Send each read to a copy that has what you need.'),
    ),
  ],
  184: [
    hands(
      'What to say when you don’t know',
      'You can’t reach a fresh copy of Ana’s tickets. The program picks a message that’s true and still helps.',
      python(
        `fresh_copy = None
old_copy = "K9, as of 9:52"  # try None

if fresh_copy:
    print("Your tickets:", fresh_copy)
elif old_copy:
    # Old is fine if you say so.
    print("Your tickets:", old_copy, "- we're checking again")
else:
    print("We can't load them now, but your purchase is safe.")`,
        'Lose the old copy, too: set `old_copy` to `None`. What’s left to say?',
        'old_copy = "K9, as of 9:52" ~> old_copy = None',
        'your purchase is safe',
      ),
    ),
    hands(
      'Ten o’clock',
      'Doors are open. Reads are coming from everywhere, and in the middle of them, a seat changes hands. Everything you’ve learned comes together here.',
      lab('Bring all four reads to the right copy, as fast as the promise allows.'),
    ),
  ],
} as Record<number, [Page, Page]>
