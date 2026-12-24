import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  937: [
    hands(
      'Nicely said, but wrong',
      'The second case ends with a friendly message, and it should have stayed open. You only notice that if you check what really happened.',
      python(
        `check = "message"  # try "state"
runs = [  # message, what happened, what should have happened
    ("All solved!", "closed", "closed"),
    ("Happy to help!", "closed", "open"),
    ("I passed it on.", "open", "open"),
]

points = 0
for message, state, should_be in runs:
    if check == "message":
        ok = message.endswith("!")  # sounds cheerful
    else:
        ok = state == should_be
    points += ok
    print("ok  " if ok else "FAIL", "-", message)

# Both ways give two points, but not for the same cases.
print(points, "of", len(runs))`,
        'Check what happened: `check = "state"`.',
        'check = "message" ~> check = "state"',
        'FAIL - Happy to help!',
      ),
    ),
    hands(
      'Close a lot, accept mistakes',
      'If the threshold is low, you’ll catch every case that can be closed. And a few that can’t.',
      lab('Close every suitable routine case, with exactly two mistakes.'),
    ),
  ],
  938: [
    hands(
      'Often right, or often useful?',
      'If the agent is careful, it’s nearly always right, but it does little. If it’s brave, it does a lot and makes mistakes. Two numbers show both sides.',
      python(
        `sure_enough = 50  # try 80
# (how sure it is, 1 = may be closed)
cases = [(95, 1), (90, 1), (85, 1), (70, 0), (65, 1), (60, 0),
         (55, 1), (40, 1), (30, 0), (10, 0)]

closed = [fine for sure, fine in cases if sure >= sure_enough]
right = sum(closed)
possible = sum(fine for _, fine in cases)

print("closed:", len(closed), "- right:", right)
# Precision: how often is it right when it does something?
print("right when it closes:", round(100 * right / len(closed)), "%")
# Recall: how much of what's possible does it do?
print("done of all possible:", round(100 * right / possible), "%")`,
        'Be more careful: `sure_enough = 80`.',
        'sure_enough = 50 ~> sure_enough = 80',
        'right when it closes: 100 %',
      ),
    ),
    hands(
      'Four right, one wrong',
      'Find the point where the agent closes four cases correctly and makes a single mistake.',
      lab('Close four suitable routine cases with one mistake, and no extra checks.'),
    ),
  ],
  939: [
    hands(
      'Some things are never up to the model',
      'The agent is very sure about the refund. But that’s for a person to decide, always. A simple rule comes before the number.',
      python(
        `rule = False  # try True
cases = [("forgot the password", 88), ("refund over the limit", 93),
         ("new address", 76), ("angry letter", 35)]

for text, sure in cases:
    # First the rule, and only then how sure it is
    if rule and "refund" in text:
        print(text, "-> person, that's the rule")
    elif sure >= 70:
        print(text, "-> closed")
    else:
        print(text, "-> person, not sure enough")`,
        'Switch the rule on: set `rule` to `True`.',
        'rule = False ~> rule = True',
        'refund over the limit -> person',
      ),
    ),
    hands(
      'No mistakes, please',
      'The rule catches one special case. For the others, you still need the right threshold.',
      lab('Close at least four routine cases without a single mistake or extra checks.'),
    ),
  ],
  940: [
    hands(
      'New customers, new words',
      'The agent learned from old mails. In the new region, people say the same things in other words, and suddenly it doesn’t recognize them.',
      python(
        `region = "old"  # try "new"
learned = ["password", "address", "invoice"]
mails = {
    "old": ["reset my password", "new address", "invoice please"],
    "new": ["reset my PIN", "we have moved", "invoice please"],
}

count = 0
for mail in mails[region]:
    known = any(word in learned for word in mail.split())
    count += known
    print("ok  " if known else "??  ", mail)

# The agent is the same. Only the world has changed.
print("recognized:", round(100 * count / len(mails[region])), "%")`,
        'Try it in the `"new"` region.',
        'region = "old" ~> region = "new"',
        'recognized: 33 %',
      ),
    ),
    hands(
      'The same setting, other cases',
      'It worked well for the routine cases. The shifted ones come from new customers, with other words.',
      lab('With the shifted cases, the rule and a threshold of 60, see one mistake.'),
    ),
  ],
  941: [
    hands(
      'What does a mistake cost?',
      'Every case that a person checks costs four minutes. Every mistake costs far more. The best threshold depends on both of them.',
      python(
        `mistake = 30  # minutes to fix it, try 5
by_hand = 4  # minutes for a person to check a case
cases = [(95, 1), (90, 1), (85, 1), (70, 0), (65, 1), (60, 0),
         (55, 1), (40, 1), (30, 0), (10, 0)]

cost = {}
for limit in (20, 50, 65, 80, 100):
    checked = sum(sure < limit for sure, _ in cases)
    wrong = sum(sure >= limit and not fine for sure, fine in cases)
    cost[str(limit)] = checked * by_hand + wrong * mistake

chart(cost, "Minutes for each threshold")
best = min(cost, key=cost.get)
print("best threshold:", best, "with", cost[best], "minutes")`,
        'Let a mistake cost only `5` minutes.',
        'mistake = 30 ~> mistake = 5',
        'best threshold: 20',
      ),
    ),
    hands(
      'Only the certain ones',
      'With the shifted cases, you’d rather close too few than too many. A second check takes care of the rest.',
      lab('Close two shifted cases without a mistake, with the second check on.'),
    ),
  ],
  942: [
    hands(
      'It worked when I tried it',
      'Every case gets five tries. Working at least once is easy. Working every single time is something else.',
      python(
        `import random
random.seed(3)
chance = 0.7  # that one try works, try 0.95
cases, tries = 200, 5

once = always = 0
for case in range(cases):
    results = [random.random() < chance for _ in range(tries)]
    once += any(results)
    always += all(results)

once, always = 100 * once / cases, 100 * always / cases
chart({"at least once": once, "every time": always}, "Percent")

# Customers only try it once, so the second number counts.
print("at least once:", round(once), "%")
print("every time:", round(always), "%")`,
        'Make the agent better: `chance = 0.95`.',
        'chance = 0.7 ~> chance = 0.95',
        '/every time: [678]\\d %/',
      ),
    ),
    hands(
      'Eight times in a row',
      'Each group of dots is one task, tried eight times. At a success rate of 70%, hardly any of them are green all the way. How good does a single try have to be?',
      sim(
        'trials',
        { k: 8, rate: 70 },
        'Bring at least 60% of the tasks through all eight tries.',
        'k=8 all>=60',
      ),
    ),
  ],
  943: [
    hands(
      'Which part was it?',
      'Since the update, the agent closes a case that belongs to a person. Replay the same case and put back one old part at a time.',
      python(
        `put_back = None  # one old part, try "score" or "search"
old = {"search": lambda case: "rule 2, ask a person",
       "score": lambda text: 30 if "person" in text else 90}
new = {"search": lambda case: "rule 1, close it",
       "score": lambda text: 35 if "person" in text else 88}

def replay(case):
    parts = dict(new)
    if put_back:
        parts[put_back] = old[put_back]
    text = parts["search"](case)
    score = parts["score"](text)
    print("it finds:", text)
    print("how sure:", score)
    return "closed" if score >= 60 else "to a person"

print("result:", replay("refund for case 7"))`,
        'Put back the old search: `put_back = "search"`.',
        'put_back = None ~> put_back = "search"',
        'result: to a person',
      ),
    ),
    hands(
      'Fooled by chance',
      'Before you look for a culprit, make sure that there is one. Here, the new version really is better: 76% against 70%. With only twenty tasks per test, the old one still wins now and then.',
      sim(
        'trials',
        { rates: [70, 76], n: 20 },
        'Run the test until the worse version looks at least as good.',
        'wrong>=1',
      ),
    ),
  ],
  944: [
    hands(
      'Zero mistakes in ten cases',
      'That sounds perfect. But with so few cases, you may just have been lucky. A simple rule shows how bad it could still be.',
      python(
        `tested = 10  # cases without a single mistake, try 1000
per_day = 5000

# After n cases without a mistake, up to 3 / n is still possible.
worst = min(1, 3 / tested)
print("mistakes so far: 0 of", tested)
print("still possible:", round(100 * worst, 1), "%")
print("that's up to", round(per_day * worst), "mistakes a day")

if worst <= 0.01:
    print("start with a few customers and keep watching")
else:
    print("let it run along, but don't let it decide yet")`,
        'Test `1000` cases.',
        'tested = 10 ~> tested = 1000',
        'start with a few customers',
      ),
    ),
    hands(
      'Better, or just lucky?',
      '71% against 76%, measured with twenty cases. You’d like to say in the meeting that the new version is better. How many cases do you need before you can?',
      sim(
        'trials',
        { rates: [71, 76], n: 20 },
        'Get a result in which the new version is clearly better.',
        'sure=1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
