import { hands, sim, type Page } from '../../read/model.ts'
import { hall, js, python } from '../../run/model.ts'

export default {
  3094: [
    hands(
      'Three orders from the kitchen',
      'Breakfast orders go through the hallway, past room 12. Run it, and then let the guest in there do something worse than listening.',
      hall(
        `guest_in_12 = "listens"  # try: "changes", then "swallows"

orders = ["214: coffee at 6", "305: tea at 7", "118: eggs at 8"]
arrived = []
for order in orders:
    arrived.append(send("Desk", "Kitchen", order))

if None in arrived:
    say("Next morning", "- Room 305 waits, and nothing comes.")
elif arrived != orders:
    say("Next morning", "- Tea at 4, and room 305 is angry.")
else:
    say("Next morning", "+ All three are happy.")`,
        'Let the guest in room 12 *swallow* a message.',
        '"listens"  # try: "changes", then "swallows" ~> "swallows"',
        'Room 305 waits, and nothing comes',
        `def in_the_hallway(who, to, message):
    mood = globals()["guest_in_12"]
    if mood == "changes":
        return message.replace("305: tea at 7", "305: tea at 4")
    if mood == "swallows" and "305" in message:
        return False
listener.hand = in_the_hallway`,
      ),
      'Listening breaks “secret,” changing breaks “correct,” and swallowing breaks “there.” The second and the third one cause trouble the next morning. The first one never does, so nobody finds out.',
    ),
    hands(
      'Keep all three promises',
      'Here’s the guest list. Each measure makes one of the bars shorter. Watch what it does to the other two.',
      sim('cyPromises', {}, 'Bring *all three* dangers down to 1% or less.', 'worst<=1'),
      'Copies save a lost list and give it away more often. A lock keeps secrets and can lock you out. So you never turn just one knob.',
    ),
  ],
  3095: [
    hands(
      'Who gets in where?',
      'Five visitors, and five defenses that cost coins. Say what you’re guarding first. The ones in gray don’t care about it.',
      sim(
        'cyVisitors',
        {},
        'Protect the *guest list* so that nobody gets in, for *7 coins* or less.',
        'list=1 inside<=0 spent<=7',
      ),
      'You left something open, and that’s fine, because nobody who wants the list would come that way. With the minister’s talk, it’s different: one visitor always gets in.',
    ),
    hands(
      'Three people at the code lock',
      'The same lock, and three people who try to open it in their own way. Change the code, and see who’s still inside.',
      python(
        `door_code = "1987"  # try four digits of your own

birthdays = [str(year) for year in range(1940, 2027)]
visitors = [
    ("Bored kid", ["1234", "0000", "1111"] + birthdays),
    ("Former cook", ["2580", "1987", "1988"]),
    ("A machine", ["%04d" % n for n in range(10000)]),
]

for name, tries in visitors:
    if door_code in tries:
        print(name, "is in after try", tries.index(door_code) + 1)
    else:
        print(name, "gives up after", len(tries), "tries")`,
        'Find a code that only the machine can open.',
        '"1987"  # try four digits of your own ~> "7391"',
        '/kid gives up[^]*cook gives up/',
      ),
      'The kid tries what people like, and the cook tries what used to be right. Only the machine doesn’t care. Against that one, you need something else: a lock that stops after five tries.',
    ),
  ],
  3096: [
    hands(
      'A thief does the math',
      'A million letters go out: “Your account is blocked, please log in here.” Turn the screws until nobody can live off it anymore.',
      sim('cyWorth', {}, 'Turn it into a *bad* business: the thief has to lose money.', 'profit<=-1'),
      'You didn’t stop every letter, and you didn’t teach everybody to be careful. It simply isn’t worth it anymore. One single measure is rarely enough for that.',
    ),
    hands(
      'Is the fence worth it?',
      'The program compares what each measure costs in a year with the damage it prevents. Prices change, and so does the answer.',
      js(
        `const plans = [
  // what, cost per year, damage, chance before, chance after
  ['Lock for the bicycles', 20, 300, 0.2, 0.05],
  ['Camera in the yard', 900, 300, 0.05, 0.01], // try: 9
  ['Lessons about fake emails', 700, 80000, 0.03, 0.01],
]

for (const [name, cost, damage, before, after] of plans) {
  const saves = Math.round(damage * (before - after))
  const verdict = saves > cost ? 'yes' : 'no, it costs ' + cost
  console.log(name + ': saves €' + saves + ' a year. ' + verdict)
}`,
        'How cheap does the camera have to be before it’s worth it?',
        '900, 300, 0.05, 0.01], // try: 9 ~> 9, 300, 0.05, 0.01],',
        'Camera in the yard: saves €12 a year. yes',
      ),
      'A camera for twelve euros a year doesn’t exist. But if expensive cars stood in the yard, the same camera would be a bargain. Try that, too: it’s the third number.',
    ),
  ],
  3097: [
    hands(
      'The guest in room 12 finds the manual',
      'Both plans are in the manual, line by line. With the first one, the plan *is* the secret. Send the message, and see what the manual is good for.',
      hall(
        `def secret_plan(text):
    # Write it backward. "Nobody will ever think of that!"
    return "".join(reversed(text))

key = new_key()
def public_plan(text):
    # A public cipher. Only the key is secret.
    return lock(text, key)

note = secret_plan("The minister is in 214")  # try: public_plan
send("Desk", "Kitchen", note)
find_manual()`,
        'Use the *public* plan for the note.',
        'note = secret_plan("The minister is in 214")  # try: public_plan ~> note = public_plan("The minister is in 214")',
        'The manual explains everything, except the key',
        `def find_manual():
    letter = listener.heard[-1]
    if isinstance(letter, str):
        found = "".join(reversed(letter))
        listener.says("The manual says: read it backward. " + show(found))
        listener.learns(show(found))
    else:
        listener.says("The manual explains everything, except the key. Without it, nothing comes out.", True)`,
      ),
      'Both notes look odd in the hallway. But only one of them still looks odd to somebody who knows *exactly* how it was made.',
    ),
    hands(
      'Somebody always talks',
      'One year at the hotel. Every now and then, one of the people who know the secret lets it slip. How long do the doors stay open?',
      sim(
        'cyPlan',
        {},
        'With 30 people or more, keep the doors with the *key* open for at most 10 days.',
        'key<=10 people>=30',
      ),
      'You can’t stop people from talking. But you can decide *what* they give away: something that takes three months to replace, or something you swap by tomorrow.',
    ),
  ],
  3098: [
    hands(
      'Always work on the red branch',
      'You have eight improvements. Each one makes a single way in €10 more expensive. The thief always takes the cheapest way.',
      sim('cyTree', {}, 'Make even the *cheapest* way cost €35 or more.', 'price>=35'),
      'You didn’t touch the way with the bribe, because it was expensive anyway. Everything you would’ve spent there would’ve been for nothing.',
    ),
    hands(
      'The tree does its own math',
      'Prices at the bottom, and two words in between: `any` takes the cheapest child, and `all` adds them up. The function calls itself for each branch.',
      python(
        `shredder = 0  # try 40

goal = ("any", [
    ("all", [("be alone at the desk", 20), ("password", 5)]),
    ("any", [("pay somebody", 60), ("tell a lie", 10)]),
    ("paper bin", 5 + shredder),
])

def cheapest(branch):
    name, rest = branch
    if name not in ("any", "all"):
        return rest, name
    ways = [cheapest(way) for way in rest]
    if name == "any":
        return min(ways)
    return sum(w[0] for w in ways), " + ".join(w[1] for w in ways)

print("Cheapest way in: %d euros, %s" % cheapest(goal))`,
        'Buy a shredder that makes the paper bin €40 harder.',
        'shredder = 0  # try 40 ~> shredder = 40',
        'Cheapest way in: 10 euros, tell a lie',
      ),
      'The shredder costs 40, and the break-in only got 5 euros more expensive. The next way was already waiting. That’s what you’d never see in a list.',
    ),
  ],
  3099: [
    hands(
      'Stricter, and less safe',
      'Each of the 24 people gives security a few minutes a day. After that, there’s a slip of paper next to the screen.',
      sim(
        'cyAnnoy',
        {},
        'Lock the screens after *3 minutes* or less, and still have at least *22* people without a note.',
        'safe>=22 lock<=3',
      ),
      'With a long password, every setting hurts somewhere. The card changes the whole question: when the safe way takes one second, you can ask for it a hundred times a day.',
    ),
    hands(
      'A strict rule, and a good one',
      'The first rule is the one from many websites. Look at what it lets through, and at what it turns away.',
      js(
        `const strict = (word) =>
  word.length >= 8 && /[A-Z]/.test(word) && /[0-9]/.test(word)
const friendly = (word) =>
  word.length >= 15 && !tooCommon.includes(word.toLowerCase())

const rule = strict // try: friendly

for (const word of ['Password1', 'Marabou2026', 'qwertyuiop123456',
  'four storks walk home']) {
  const place = tooCommon.indexOf(word.toLowerCase()) + 1
  const risk = place ? 'number ' + place + ' on every thief’s list' : ''
  console.log(rule(word) ? 'yes' : 'no ', word, risk)
}`,
        'Switch to the friendly rule.',
        'const rule = strict // try: friendly ~> const rule = friendly',
        '/no  Password1[^]*yes four storks/',
        `const tooCommon = ['123456', 'password', 'password1', 'qwerty', 'qwertyuiop123456', 'letmein', 'welcome1', 'marabou2026']`,
      ),
      '“Password1” follows all the rules, and everybody tries it first. Length, and a look at the list of common ones, do more than any special sign.',
    ),
  ],
  3100: [
    hands(
      'Seven coins for one night',
      'Press a measure to buy it, and press it again to give it back. Some of them help in two places, and some only look impressive.',
      sim(
        'cySummit',
        {},
        'Spend your coins so that as little danger as possible is left: *20* or less.',
        'left<=20',
      ),
      'The steel door and the generator are the two most expensive things on the list, and neither made it. That’s easy to defend now, because you can show the numbers.',
    ),
    hands(
      'Try every plan',
      'With seven measures, there are only 128 plans. A computer can look at all of them, so nobody has to rely on a feeling.',
      python(
        `BUDGET = 3  # try 7

best = None
for plan in every_plan(measures):
    price = sum(m["price"] for m in plan)
    if price > BUDGET:
        continue
    danger = danger_left(plan)
    if best is None or danger < best[0]:
        best = danger, price, plan

danger, price, plan = best
print("before:", round(danger_left([])), " after:", round(danger))
for m in plan:
    print("-", m["name"], "for", m["price"])`,
        'The director adds four coins. What changes?',
        'BUDGET = 3  # try 7 ~> BUDGET = 7',
        'before: 83  after: 20',
        `dangers = [(90, 0.3), (60, 0.25), (40, 0.15), (50, 0.4), (30, 0.5)]
def m(name, price, **helps):
    return {"name": name, "price": price, "helps": helps}
measures = [
    m("Talk only in room 3", 2, d0=0.2, d3=0.6), m("Call every supplier back", 1, d1=0.2),
    m("Generator", 4, d2=0.1), m("Own Wi-Fi", 2, d3=0.25, d0=0.8), m("Badges with photos", 2, d4=0.3, d1=0.7),
    m("Second guard", 3, d1=0.5, d4=0.6), m("Steel door", 5, d1=0.9)]
def every_plan(all):
    for n in range(2 ** len(all)):
        yield [x for i, x in enumerate(all) if n >> i & 1]
def danger_left(plan):
    total = 0
    for i, (damage, chance) in enumerate(dangers):
        for x in plan:
            chance *= x["helps"].get("d%d" % i, 1)
        total += damage * chance
    return total`,
      ),
      'With three coins, you get more than half of it. The next four coins do much less. Security gets more expensive toward the end, so it’s good to know where you’d stop.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
