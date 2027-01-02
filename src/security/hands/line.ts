import { hands, sim, type Page } from '../../read/model.ts'
import { hall, python, sql } from '../../run/model.ts'

export default {
  3129: [
    hands(
      'An evening through the wall',
      'Somebody in room 7 spends an evening on the phone. Room 12 hears all of it on the radio. Switch on one protection after the other, and read the notes.',
      sim('cyRadio', {}, 'Hide everything except the *film*.', 'known<=1'),
      'Encryption hides what’s in the letter, but not that there is one, when it comes, and how thick it is. In research, people have recognized web pages and even films just by that.',
    ),
    hands(
      'The size of a secret',
      'A clinic sends three different pages, all of them well encrypted. The listener has visited the same website before, and knows how long each page is.',
      hall(
        `pages = {
    "opening hours": "Open from 8 to 12. " * 6,
    "flu shots": "Free for all guests. " * 15,
    "your result": "Please call us today. " * 9,
}

def pack(name):
    page = pages[name] + " " * 0   # try: (400 - len(pages[name]))
    return lock(page, key)

box = send("Clinic", "Ana", pack("your result"))

for name in pages:
    if len(pack(name)) == len(box):
        listener.learns("It could be: " + name)`,
        'Make all pages *equally long* before you lock them.',
        '0   # try: (400 - len(pages[name])) ~> (400 - len(pages[name]))',
        'It could be: opening hours',
        'key = new_key()',
      ),
      'With spaces at the end, all three pages have the same size, and the listener can only say: it’s one of them. That costs data, so people do it where it matters.',
    ),
  ],
  3130: [
    hands(
      'The quickest answer wins',
      'Your computer asks for the address of the bank. Room 12 answers, too, and is always quicker. Put secret numbers into the question, and see how long they hold.',
      sim(
        'cyRace',
        {},
        'With 200 false answers each, ask *1,000 times* without being fooled.',
        'asked>=1000 lied<=0 fakes>=200',
      ),
      'In 2008, it turned out that one secret number of 16 bits is far too little. In a few months, nearly the whole world switched to questions with a second one.',
    ),
    hands(
      'Who said that?',
      'Two answers arrive, and the false one is first. The question had a number in it, and the real server repeats it. Does your computer look at that?',
      python(
        `import random

number = random.randrange(65536)   # goes along with the question
print("Where is bank.example? My number is", number)

answers = [
    ("room 12", random.randrange(65536), "10.0.0.12"),
    ("the server", number, "198.51.100.7"),
]

for who, its_number, address in answers:
    fits = True   # try: its_number == number
    if fits:
        print("I believe", who)
        print("Going to", address)
        break`,
        'Only believe an answer that knows your *number*.',
        'True   # try: its_number == number ~> its_number == number',
        'Going to 198.51.100.7',
      ),
      'The address in an answer proves nothing, because anybody can write it. The number proves one thing: whoever answers has *seen the question*. And room 12 may well have, if it listens.',
    ),
  ],
  3131: [
    hands(
      'Put the rules in order',
      'The Marabou’s network has a doorman with five rules. Each of them makes sense. But the doorman reads from the top, and stops at the first one that fits.',
      sim('cyDoorman', {}, 'All *six* visitors should be treated right.', 'wrong<=0'),
      'Narrow rules go up, and wide ones go down. Somebody who adds a new rule at the end, year after year, will have a long list in which half the rules never get a say.',
    ),
    hands(
      'Which rules are asleep?',
      'This program checks a list of rules for you. It sends every possible visitor through and notes which rule decided. Samir has just added a rule for the card reader.',
      python(
        `rules = [
    ("anyone", "internet", "yes"),
    ("guest", "inside", "no"),
    ("anyone", "anywhere", "no"),
]
place = len(rules)   # try 0
rules.insert(place, ("card reader", "internet", "no"))

def first_that_fits(who, where):
    for i, (w, t, _) in enumerate(rules):
        if w in (who, "anyone") and t in (where, "anywhere"):
            return i

used = {first_that_fits(who, where)
        for who in ("guest", "card reader", "Samir")
        for where in ("internet", "inside")}

for i, rule in enumerate(rules):
    print("works " if i in used else "ASLEEP", *rule)`,
        'Put the new rule at the *top*.',
        'len(rules)   # try 0 ~> 0',
        'works  card reader internet no',
      ),
      'The rule was right, and it was useless. Nobody got an error message. So after each change, try what you wanted to forbid, and don’t trust the list.',
    ),
  ],
  3132: [
    hands(
      'Who knows both?',
      'Your provider sees who you are. The clinic’s server sees what you look at. Choose a way, and see who knows *both*.',
      sim('cyTunnel', {}, 'Nobody should know who you are *and* where you go.', 'both<=0'),
      'The way with three helpers exists. It’s called Tor, it’s free, and thousands of volunteers run it. It’s slow, because each click goes around half the world.',
    ),
    hands(
      'A letter in three envelopes',
      'Ana packs a letter for the clinic. Each helper on the way opens one envelope and finds the next address. With only one helper, that one knows both ends.',
      hall(
        `route = ["Hedda"]   # try ["Hedda", "Jasper", "Yara"]

# Pack it from the inside out.
letter = ["Clinic", "Is my result there?"]
for helper in reversed(route):
    letter = [helper, lock(json.dumps(letter), keys[helper])]

came_from = "Ana"
while letter[0] != "Clinic":
    helper, box = letter[0], send(came_from, letter[0], letter[1])
    letter = json.loads(unlock(box, keys[helper]))
    both = came_from == "Ana" and letter[0] == "Clinic"
    say(helper, "-" if both else "+", "From", came_from, "to", letter[0])
    came_from = helper

send(came_from, "Clinic", letter[1], heard=False)`,
        'Send it through *three* helpers.',
        '["Hedda"]   # try ["Hedda", "Jasper", "Yara"] ~> ["Hedda", "Jasper", "Yara"]',
        'From Hedda to Yara',
        `import json
keys = {name: new_key() for name in ("Hedda", "Jasper", "Yara")}
_lock, _unlock = lock, unlock
def lock(words, key):
    return "".join("%02x" % b for b in _lock(words, key))
def unlock(box, key):
    return _unlock(bytes(int(box[i:i + 2], 16) for i in range(0, len(box), 2)), key)`,
      ),
      'Packed from the inside out, and opened from the outside in, like an onion. Hedda knows Ana, Yara knows the clinic, and nobody knows both.',
    ),
  ],
  3133: [
    hands(
      'Six letters, three of them real',
      'Kaspar has six new letters. Three are real and three are false. You’re in charge of the hotel’s mail. Switch on what you need.',
      sim(
        'cyMail',
        {},
        'All *three* real ones arrive, and no false one looks real.',
        'real>=3 fooled<=0',
      ),
      'The list is called SPF, the seal is DKIM, and the request to others is DMARC. Together, they protect your exact name. Names that only *look* like yours need attentive programs and people.',
    ),
    hands(
      'Read the address from the right',
      'Is this link from the hotel? The program checks if the address ends with the hotel’s name. That sounds right. Look at the third one.',
      python(
        `links = [
    "marabou.example",
    "booking.marabou.example",
    "hotelmarabou.example",
    "marabou.example.win-a-boat.example",
    "rnarabou.example",
]
home = "marabou.example"

def is_ours(name):
    return ("." + name).endswith(home)   # try: "." + home

for name in links:
    print("ours   " if is_ours(name) else "FOREIGN", name)`,
        'Our name has to begin after a *dot*.',
        'endswith(home)   # try: "." + home ~> endswith("." + home)',
        'FOREIGN hotelmarabou.example',
      ),
      'Only the end counts. Whatever’s in front of it can be anything, also the name of your bank. So look at the last two words before the first slash, and start reading there.',
    ),
  ],
  3134: [
    hands(
      'Is that you?',
      'A thief has Ottilie’s password. The only thing missing is a “yes” on the phone. So the thief asks, and asks again, at two in the morning.',
      sim(
        'cyPush',
        {},
        'With *40* questions or more, keep the thief’s chance at 5% or less.',
        'times>=40 chance<=5',
      ),
      'Large companies have been broken into this way. A question that’s always answered with yes is no protection. It has to be one that you *can’t* answer by accident.',
    ),
    hands(
      'What you see is what you sign',
      'Ana’s computer has a visitor. It shows one thing and sends another. Ana’s small bank device isn’t connected to anything, and it makes a code from what it’s told.',
      hall(
        `ana_types = "50 euros to Ben"
computer_sends = "5000 euros to room 12"

order = send("Computer", "Bank", computer_sends, heard=False)

# The bank asks for a code. What does the device show to Ana?
device_shows = "a code, please"   # try: order
say("Device", "I’m asking for:", device_shows)

if "room 12" in device_shows:
    say("Ana", "+ That’s not what I wanted! I won’t press OK.")
else:
    say("Ana", "- All right, OK.")
    code = seal(device_shows, device_key)
    send("Ana", "Bank", code, heard=False)
    say("Bank", "- The code is right. I’ve paid:", order)`,
        'Let the device show what it’s *really* about.',
        '"a code, please"   # try: order ~> order',
        'That’s not what I wanted',
        'device_key = new_key()',
      ),
      'The second way only helps if it carries the *whole* message, and not just a “yes.” That’s why good banking apps show the amount and the account again. Read them.',
    ),
  ],
  3135: [
    hands(
      '48,000 euros, urgent',
      'It’s Friday, and a letter from the director arrives. There are four different ways it could be false. Decide what the office checks, and how often.',
      sim(
        'cyFriday',
        {},
        'Stop all *four*, with at most 40 minutes of work a week.',
        'stopped>=4 minutes<=40',
      ),
      'The protection isn’t in a program. It’s a habit that doesn’t depend on who’s asking. Especially not on that.',
    ),
    hands(
      'Find the odd payment',
      'In the list of payments, most of the large ones are fine. What’s odd about the false one isn’t the amount. Ask the database when each account was added.',
      sql(
        `-- Which payments should somebody look at again?
SELECT p.day, a.name, p.euros, p.day - a.since AS days_known
FROM payments p
JOIN accounts a ON a.id = p.account
WHERE p.euros > 50000;   -- try: p.day - a.since < 7`,
        'Look for accounts that are *younger* than a week.',
        'p.euros > 50000;   -- try: p.day - a.since < 7 ~> p.day - a.since < 7;',
        'Silver Roof Ltd.',
        `accounts(id, name, since): 1, The bakery, 12; 2, Roofs by Anselm, 40; 3, Power company, 3; 4, Silver Roof Ltd., 359; 5, Boat builder, 190
payments(day, account, euros): 350, 1, 840; 352, 5, 61000; 355, 3, 9200; 358, 2, 52000; 360, 4, 48000; 361, 1, 790`,
      ),
      'The amount alone found two honest bills. The age of the account found the false one. Nobody pays a company they’ve worked with for years to an account that’s one day old without asking first.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
