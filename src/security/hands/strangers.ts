import { hands, sim, type Page } from '../../read/model.ts'
import { hall, python } from '../../run/model.ts'

export default {
  3108: [
    hands(
      'Take a fingerprint',
      'Here’s a letter, and a picture of its fingerprint: 256 bits, calculated with the real SHA-256. Change *one* character, and compare.',
      sim('cyPrint', {}, 'Change one character so that *135 bits or more* are different.', 'bits>=135'),
      'You can’t aim for it. All you can do is try, and see what comes out. That’s exactly why nobody can write a letter for a given fingerprint.',
    ),
    hands(
      'The fingerprint from the same page',
      'Samir downloads an app and compares its fingerprint with the one on the website. But the guest in room 12 sits on the line.',
      hall(
        `app = "hotel app 2.1, clean"

arrived = send("Website", "Samir", app)
on_the_page = send("Website", "Samir", fingerprint(app))
by_phone = send("Hedda", "Samir", fingerprint(app), heard=False)

should_be = on_the_page  # try: by_phone

say("Samir", "I got:", arrived)
if fingerprint(arrived) == should_be:
    say("Samir", "- The fingerprint fits, so I’ll install it.")
else:
    say("Samir", "+ That’s not the file it should be!")`,
        'Compare it with the fingerprint that Hedda reads out on the *phone*.',
        'on_the_page  # try: by_phone ~> by_phone',
        'That’s not the file it should be',
        `def in_the_hallway(who, to, message):
    bad = "hotel app 2.1, with a spy inside"
    return bad if "clean" in message else fingerprint(bad)
listener.hand = in_the_hallway`,
      ),
      'A fingerprint tells you whether two things are the same. It doesn’t tell you who made them. If both come through the same door, somebody can swap both.',
    ),
  ],
  3109: [
    hands(
      'Two with the same birthday',
      'Let the guests come in one by one. The curve shows how likely it is that two of them share a day.',
      sim('cyTwins', {}, 'Find a pair among *65,536* short fingerprints.', 'twins>=1 days>=65536'),
      'You only needed a few hundred guests for more than 65,000 possibilities. It’s the number of *pairs* that counts, and it grows much faster than the number of guests.',
    ),
    hands(
      'How long is long enough?',
      'The program cuts off the fingerprint after a few letters, and takes new texts until two are alike. Each letter makes it 16 times as many possibilities.',
      python(
        `letters = 4  # try 5, then 6

seen = {}
number = 0
while True:
    number += 1
    text = "guest " + str(number)
    short = fingerprint(text)[:letters]
    if short in seen:
        break
    seen[short] = text

print("possible:", 16 ** letters)
print("alike after:", number, "texts")
print(seen[short], "and", text, "->", short)`,
        'Use *six* letters. Is it 256 times as much work?',
        '4  # try 5, then 6 ~> 6',
        'possible: 16777216',
        `import hashlib
def fingerprint(x):
    return "".join("%02x" % b for b in hashlib.sha256(x.encode()).digest()[:8])`,
      ),
      'There are 256 times as many possibilities, but it’s only about 16 times as much work. For a fingerprint with 128 bits, 64 bits of work are enough. That’s why today’s have 256.',
    ),
  ],
  3110: [
    hands(
      'A secret on a clock',
      'Both numbers in red go through the hallway, and everybody hears them. The green ones are never sent. Try different secrets, and then a larger clock.',
      sim('cyClock', {}, 'Make it *more than a million* steps for the listener.', 'tries>=1000000'),
      'Forward, it’s a few dozen multiplications. Backward, it’s millions. This difference is all that protects the secret, and it grows with every digit.',
    ),
    hands(
      'Never send the key',
      'Ana and Ben want to talk in secret, but they’ve never met. In the first plan, Ana sends the key. Guess who’s listening.',
      hall(
        `plan = "send the key"  # try: "agree on a key"

if plan == "send the key":
    ana_key = new_key()
    ben_key = send("Ana", "Ben", ana_key)
else:
    ana_secret, ana_half = pair()
    ben_secret, ben_half = pair()
    ben_key = agree(ben_secret, send("Ana", "Ben", ana_half))
    ana_key = agree(ana_secret, send("Ben", "Ana", ben_half))

box = send("Ana", "Ben", lock("The silver is in the boathouse", ana_key))
say("Ben", "+ I can read it:", unlock(box, ben_key))`,
        'Let them *agree* on a key instead of sending it.',
        '"send the key"  # try: "agree on a key" ~> "agree on a key"',
        'The listener knows: nothing',
      ),
      'The listener got both halves, and they’re useless. `agree` mixes your own secret with the half of the other one. Both get the same key, and it was never in the hallway.',
    ),
  ],
  3111: [
    hands(
      'A lock for the hallway',
      'Ben picks two primes and hangs up their product. Ana locks her message with it. And the listener starts to divide.',
      sim('cyBox', {}, 'Make the listener need *more than 1,000* tries.', 'tries>=1000'),
      'Ana only saw the product, and so did the listener. Only Ben knows the two parts, and only with them can you calculate the key that opens it.',
    ),
    hands(
      'Open it without the key',
      'These are the real formulas of RSA, in five lines. Then the listener splits `n`, and after that, there’s no secret anymore.',
      python(
        `p, q = 1009, 2003  # try 15485863, 32452843

n = p * q                          # hangs in the hallway
e = 17                             # this one, too
d = undo(e, (p - 1) * (q - 1))     # stays with Ben

pin = 4711
box = pow(pin, e, n)
print("Locked:", box, " Ben opens it:", pow(box, d, n))

divisor = 3
while n % divisor and divisor < 200000:
    divisor += 2
if n % divisor:
    print("The listener gives up after", divisor // 2, "tries")
else:
    d2 = undo(e, (divisor - 1) * (n // divisor - 1))
    print("The listener:", divisor, "fits! It says", pow(box, d2, n))`,
        'Take much *larger* primes.',
        '1009, 2003  # try 15485863, 32452843 ~> 15485863, 32452843',
        'The listener gives up',
        `def undo(a, clock):
    r, s, x, y = clock, a % clock, 0, 1
    while s:
        q = r // s
        r, s, x, y = s, r - q * s, y, x - q * y
    return x % clock`,
      ),
      'These primes are still tiny. Real ones have more than 300 digits each, and a real program also stirs in some random bytes. Otherwise, the same PIN would always look the same.',
    ),
  ],
  3112: [
    hands(
      'Forge a signature',
      'Hedda has signed that 10 euros are owed. You want 9,000. You can’t sign for Hedda, but you can play with the end of your text.',
      sim('cySign', {}, 'Find a text that fits Hedda’s signature.', 'forged>=1'),
      'The signature was real, and the math was fine. Only the fingerprint was too short. Something like this has really happened: in 2012, a spy program was found with a forged signature of a large software company. It had used the weakness of an old fingerprint.',
    ),
    hands(
      'An update from whom?',
      'The app gets its updates through the hallway, and the guest swaps them. The public half of the maker’s key has been in the app since the day it was installed.',
      hall(
        `maker_secret, maker_public = signing_pair()

update = "version 2.2: a new breakfast menu"
package = [update, sign(update, maker_secret)]
text_here, signature = send("Maker", "App", package)

check_it = False  # try True

if check_it and not signed_by(text_here, signature, maker_public):
    say("App", "+ The maker never signed this. Away with it!")
else:
    say("App", "- Installing:", text_here)`,
        'Let the app *check* the signature first.',
        'False  # try True ~> True',
        'The maker never signed this',
        `def in_the_hallway(who, to, message):
    return ["version 2.2: and now I can see your photos", message[1]]
listener.hand = in_the_hallway`,
      ),
      'The app doesn’t have to trust the hallway, the website or the Wi-Fi. It only has to know one public half. That’s how your phone updates itself over any network.',
    ),
  ],
  3113: [
    hands(
      'You in the middle',
      'This time, you’re the guest in room 12. Ana and the bank agree on a key, with the small clock from before, and everything goes through your hands.',
      sim('cyMiddle', {}, 'Read the PIN, without anybody noticing.', 'read>=1'),
      'Agreeing in public is safe against listening. It’s *not* safe against somebody who joins in. Now switch on the certificate, and try once more.',
    ),
    hands(
      'A seal from the city hall',
      'The bank’s half comes with a signature from an office that Ana already trusts. The guest can swap the half, but not that signature.',
      hall(
        `bank_secret, bank_half = pair()
certificate = sign("bank " + fingerprint(bank_half), office_secret)
half, paper = send("Bank", "Ana", [bank_half, certificate])

check_it = False  # try True
if check_it and not signed_by("bank " + fingerprint(half),
                              paper, office_public):
    say("Ana", "+ This half doesn’t belong to my bank. Goodbye!")
else:
    ana_secret, ana_half = pair()
    send("Ana", "Bank", ana_half)
    key = agree(ana_secret, half)
    send("Ana", "Bank", lock("My PIN is 4711", key))`,
        'Let Ana *check* the certificate.',
        'False  # try True ~> True',
        'This half doesn’t belong to my bank',
        `office_secret, office_public = signing_pair()
guest_secret, guest_half = pair()
def in_the_hallway(who, to, message):
    if who == "Bank":
        return [guest_half, message[1]]
    if len(message) == 32:
        listener.keys.append(agree(guest_secret, message))
listener.hand = in_the_hallway`,
      ),
      'The lock was perfect in both cases. In the first one, Ana had a perfectly secret talk with the wrong person. A key without a name is worth nothing.',
    ),
  ],
  3114: [
    hands(
      'Record now, read later',
      'The guest in room 12 can’t open anything today, and records it all. Switch on the two bad days in the future.',
      sim(
        'cyYears',
        {},
        'Let *both* bad days come, and keep all six conversations secret.',
        'bad>=2 out<=0',
      ),
      'You can’t prevent both days. But you can decide *today* what they’ll do to the past. Large browsers began to do it the third way in 2024.',
    ),
    hands(
      'Keys that don’t live long',
      'Three days, three conversations. A year later, somebody finds the bank’s long-lived key in an old backup.',
      hall(
        `fresh_each_day = False  # try True

bank_secret, bank_half = pair()      # has been there for years
for day in ["Monday", "Tuesday", "Wednesday"]:
    secret, half = bank_secret, bank_half
    if fresh_each_day:
        secret, half = pair()        # forgotten in the evening
    half = send("Bank", "Ana", half)
    ana_secret, ana_half = pair()
    send("Ana", "Bank", ana_half)
    send("Ana", "Bank", lock(day + ": a loan, please",
                             agree(ana_secret, half)))

a_year_later_somebody_finds(bank_secret)`,
        'Use a *fresh* pair of halves every day.',
        'False  # try True ~> True',
        'The listener knows: nothing',
        `def a_year_later_somebody_finds(secret):
    listener.says("finds the old key, and takes out the recordings")
    halves = [x for x in listener.heard if isinstance(x, bytes) and len(x) == 32]
    keys = [agree(secret, h) for h in halves]
    found = 0
    for x in listener.heard:
        for k in keys:
            words = unlock(x, k) if len(x) > 32 else None
            if words:
                found += 1
                listener.says("reads “" + words + "”")
                listener.learns("“" + words + "”")
    if not found:
        listener.says("can’t open a single one", True)`,
      ),
      'The old key wasn’t used to lock anything the second time. What doesn’t exist anymore can’t be stolen. This is called *forward secrecy*, and it costs next to nothing.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
