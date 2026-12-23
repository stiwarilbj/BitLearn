import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  353: [
    hands(
      'Better or worse is easy to say',
      'Three people give points, and each uses their own scale. Ask them only which one is better, and they agree.',
      python(
        `ask = "points"  # try "which is better"
people = {"Kim": (9, 8), "Lee": (5, 3), "Max": (7, 6)}

answers = []
for name, (a, b) in people.items():
    if ask == "points":
        answers.append(name + ": " + str(a))
    else:
        # Strict or generous, the order is the same.
        answers.append(name + ": " + ("A" if a > b else "B"))

print("answer A")
print(" | ".join(answers))`,
        'Ask for a comparison: set `ask` to `"which is better"`.',
        'ask = "points" ~> ask = "which is better"',
        'Kim: A | Lee: A | Max: A',
      ),
    ),
    hands(
      'What one example holds',
      'A question, the better answer and the worse one. A query can check whether all three are there before the training starts.',
      sql(
        `SELECT question, chosen, rejected
FROM pairs
-- Without a second answer, there's nothing to compare.
WHERE rejected IS NULL; -- try chosen = rejected`,
        'Look for pairs without a winner: `chosen = rejected`.',
        'WHERE rejected IS NULL ~> WHERE chosen = rejected',
        'Name a fruit',
        'pairs(question, chosen, rejected): Say hi, Hello!, Go away; What is 2+2?, It is 4, NULL; Name a fruit, Apple, Apple; Tell a joke, Knock knock, No',
      ),
    ),
  ],
  354: [
    hands(
      'From a lead to a chance',
      'The model gives each answer a score. The lead of A over B becomes a chance, on a curve that never quite reaches 100%.',
      python(
        `from math import exp
lead = 0  # points that A is ahead, try 3

def chance(gap):
    # Squash any gap into a number between 0 and 1.
    return 1 / (1 + exp(-gap))

chart([round(100 * chance(g)) for g in range(-5, 6)],
      "Chance of A for a lead from -5 to 5")
print("A wins:", round(100 * chance(lead)), "%")`,
        'Give A a lead of `3`.',
        'lead = 0 ~> lead = 3',
        'A wins: 95 %',
      ),
    ),
    hands(
      'How much of a lead is enough?',
      'B keeps its score. Raise A one point at a time and watch the chance climb.',
      lab('Find the smallest score that gives A at least 85%.'),
    ),
  ],
  355: [
    hands(
      'It learns what you pay for',
      'The reward gives points for every sentence. So the winner is the one that talks the most, even though it says less.',
      python(
        `per_sentence = 2  # try 0
per_fact = 5
replies = [
    "Paris.",
    "Great question. Many people ask. Let me think. It's a city.",
]
def reward(reply):
    facts = 1 if "Paris" in reply else 0
    # Counting dots is easy. Counting meaning isn't.
    return per_fact * facts + per_sentence * reply.count(".")

for reply in replies:
    print(reward(reply), "points:", reply)
print("winner:", max(replies, key=reward))`,
        'Pay for facts instead: set `per_sentence` to `0`.',
        'per_sentence = 2 ~> per_sentence = 0',
        'winner: Paris.',
      ),
    ),
    hands(
      'Talk your way to ten points',
      'The answer has one fact in it. Every extra sentence says nothing new and still earns points.',
      lab('Get exactly ten points without adding a fact.'),
    ),
  ],
  356: [
    hands(
      'How far did it wander?',
      'The old model gives both words the same chance. The more the new one leans to one side, the larger the distance.',
      python(
        `from math import log
old = 0.5
new = 0.6  # chance of the first word now, try 0.99

def distance(p):
    # Zero if nothing changed, and never below zero
    return (p * log(p / old) + (1 - p) * log((1 - p) / old)) / log(2)

chart([round(distance(p / 20), 2) for p in range(1, 20)],
      "Distance for 5%, 10% ... 95%")
print("distance:", round(distance(new), 3))`,
        'Lean all the way: change `0.6` to `0.99`.',
        'new = 0.6 ~> new = 0.99',
        'distance: 0.919',
      ),
    ),
    hands(
      'Back to where it started',
      'Move the chance of the first word. The distance to the old model grows on both sides.',
      lab('Bring the distance down to zero.'),
    ),
  ],
  357: [
    hands(
      'Better than usual',
      'A reply isn’t good or bad on its own. It’s compared with what the model normally gets for this question.',
      python(
        `usual = 5  # the average reward for this question, try 8
replies = {"clear": 9, "short": 7, "vague": 5, "wrong": 1}

for name, reward in replies.items():
    advantage = reward - usual
    if advantage > 0:
        change = "more often"
    elif advantage < 0:
        change = "less often"
    else:
        change = "no change"  # exactly as expected
    print(name + ":", change, advantage)`,
        'Raise the bar: set `usual` to `8`.',
        'usual = 5 ~> usual = 8',
        'short: less often',
      ),
    ),
    hands(
      'How much better?',
      'The usual reward is 5. You decide what this reply gets and see how strongly the model is pushed.',
      lab('Make the reply two points better than usual.'),
    ),
  ],
  358: [
    hands(
      'Pull them apart',
      'No separate judge. The model’s own chances for the two answers are pushed apart, the better one up and the worse one down.',
      python(
        `from math import exp
rounds = 1  # try 20
better, worse = 0.0, 0.0  # change since the old model

for _ in range(rounds):
    margin = better - worse
    # The wider the gap already is, the gentler the push.
    push = 1 / (1 + exp(margin))
    better += 0.5 * push
    worse -= 0.5 * push

print("better:", round(better, 2), " worse:", round(worse, 2))
print("better one wins:", round(100 / (1 + exp(worse - better))), "%")`,
        'Practice longer: set `rounds` to `20`.',
        'rounds = 1 ~> rounds = 20',
        'better one wins: 95 %',
      ),
    ),
    hands(
      'Set the gap',
      'You move the better answer. The worse one stays, and the distance between them is what counts.',
      lab('Widen the gap to exactly 2.'),
    ),
  ],
  359: [
    hands(
      'The second place says a lot',
      'A teacher that only names the winner tells you one thing. A teacher that shows all the shares also tells you what almost fits.',
      python(
        `soft = False  # try True
teacher = {"cat": 0.7, "lynx": 0.25, "truck": 0.05}

if soft:
    lesson = teacher
else:
    # Only the winner gets a one.
    best = max(teacher, key=teacher.get)
    lesson = {w: 1.0 if w == best else 0.0 for w in teacher}

chart(lesson, "What the student learns from this picture")
rest = {w: p for w, p in lesson.items() if w != "cat"}
close = max(rest, key=rest.get) if any(rest.values()) else "nothing"
print("close to a cat:", close)`,
        'Show everything: set `soft` to `True`.',
        'soft = False ~> soft = True',
        'close to a cat: lynx',
      ),
    ),
    hands(
      'Three students',
      'All of them name the same winner. Look further down the list to find the one who really listened.',
      lab('Pick the student who matches the teacher everywhere.'),
    ),
  ],
  360: [
    hands(
      'Does the judge like the first one?',
      'Show the judge two equal answers, then swap them. If the winner changes with the order, it’s not about the answers.',
      python(
        `first_bonus = 1  # a hidden habit of this judge, try 0
quality = {"A": 7, "B": 7.5}

def judge(first, second):
    a = quality[first] + first_bonus
    return first if a > quality[second] else second

one = judge("A", "B")
two = judge("B", "A")  # the same question, swapped
print("A first:", one)
print("B first:", two)
print("same winner both times" if one == two else "it's the order")`,
        'Take away the bonus for the first place: `0`.',
        'first_bonus = 1 ~> first_bonus = 0',
        'same winner both times',
      ),
    ),
    hands(
      'Find the pairs that flip',
      'Every pair was judged twice, once in each order. The query finds those where the winner changed.',
      sql(
        `SELECT topic, a_first, b_first
FROM verdicts
-- Different winners, although only the order changed
WHERE a_first <> b_first; -- try =`,
        'Find the ones you can trust: change `<>` to `=`.',
        'WHERE a_first <> b_first ~> WHERE a_first = b_first',
        'poem',
        'verdicts(topic, a_first, b_first): recipe, A, B; poem, B, B; email, A, A; summary, A, B',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
