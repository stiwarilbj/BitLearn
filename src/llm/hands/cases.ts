import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  393: [
    hands(
      'Print what really goes in',
      'The model suddenly answers worse. Before you suspect the model, print the text it receives. Something may have slipped in.',
      python(
        `headers = 2  # a bug added one, try 1

expected = ["<user>", "What", "time", "is it?", "<end>"]
actual = ["<user>"] * headers + ["What", "time", "is it?", "<end>"]

for i in range(max(len(expected), len(actual))):
    a = actual[i] if i < len(actual) else "-"
    b = expected[i] if i < len(expected) else "-"
    # The first difference is the one to look at.
    print(a, "" if a == b else " <- expected " + b)

print("same as in training" if actual == expected else "different")`,
        'Repair the template: change `2` to `1`.',
        'headers = 2 ~> headers = 1',
        'same as in training',
      ),
    ),
    hands(
      'Three ways to feed it',
      'One of these is what the model saw in training. The other two look harmless and change the numbers.',
      lab('Get six IDs with one header and one end marker.'),
    ),
  ],
  394: [
    hands(
      'Change the end, watch the beginning',
      'Change only the last word. Nothing before it may move, because those words can’t know about it yet. If they do move, there’s a leak.',
      python(
        `leaky = 2  # the layer with the bug, try 99

def run(words):
    history = []
    for layer in range(4):
        # A correct layer only looks to the left.
        end = len(words) if layer == leaky else 1
        first = words[0] + sum(words[1:end]) * 0.1
        words = [first] + words[1:]
        history.append(round(first, 2))
    return history

one, two = run([1, 2, 3]), run([1, 2, 9])  # only the end differs
for layer, (a, b) in enumerate(zip(one, two)):
    print("layer", layer, a, b, "" if a == b else "<- leak")
print("no leak" if one == two else "fix the first one")`,
        'Repair the third layer: change `2` to `99`.',
        'leaky = 2 ~> leaky = 99',
        'no leak',
      ),
    ),
    hands(
      'Go up layer by layer',
      'The bars show how much the beginning moved when only the end was changed. Later layers inherit the mistake.',
      lab('Find the first layer that isn’t clean anymore.'),
    ),
  ],
  395: [
    hands(
      'What came after it last time?',
      'The model looks for an earlier place with the same word and copies what followed. That works even for words nobody has ever seen.',
      python(
        `text = ["the", "red", "door", "is", "red"]  # try "zib" twice

now = text[-1]
guess = None
for i in range(len(text) - 2, -1, -1):
    if text[i] == now:  # seen it before
        guess = text[i + 1]  # step one word ahead
        break

if guess:
    print("after", now, "came", guess)
else:
    print("never seen", now, "before")`,
        'Invent a name: use `"zib"` in both places.',
        '["the", "red", "door", "is", "red"] ~> ["the", "zib", "door", "is", "zib"]',
        'after zib came door',
      ),
    ),
    hands(
      'Where should it look?',
      'At the same word, at the word after it, or at the nearest one? Only one of these patterns brings back the right word.',
      lab('Pick the pattern that copies what came after *red*.'),
    ),
  ],
  396: [
    hands(
      'Take it out and look',
      'You think one part is responsible. Switch it off and see what happens to the answer. That’s much stronger than looking at a map.',
      python(
        `off = None  # try "A", "B" or "C"
adds = {"A": 5, "B": 60, "C": 3}  # each part's share of the answer

total = 20  # what's there without any of them
for part, points in adds.items():
    if part == off:
        print(part, "is switched off")
        continue
    total += points  # everyone else keeps working
print("right answer:", total, "%")`,
        'Switch off part `"B"`.',
        'off = None ~> off = "B"',
        'right answer: 28 %',
      ),
    ),
    hands(
      'Which part carries the answer?',
      'Three parts, and each can be removed. Two of them hardly matter.',
      lab('Find the one whose removal costs more than 50 points.'),
    ),
  ],
  397: [
    hands(
      'Notes from yesterday',
      'The notes of an old prompt can be used again, but only up to the first difference. Everything after it was read with other words in front.',
      python(
        `tokens = {"rules": 900, "help": 90, "Mon": 5, "Tue": 5}
# Try the rules first, in both of them.
old = ["Mon", "rules", "help"]; new = ["Tue", "rules", "help"]

saved = 0
for a, b in zip(old, new):
    if a != b:
        print("first difference:", a, "/", b)
        break  # from here on, the old notes are wrong
    saved += tokens[a]

print("saved:", saved)
print("to read:", sum(tokens[t] for t in new) - saved)`,
        'Put the date at the end: swap the first two parts in both prompts.',
        'old = ["Mon", "rules", "help"]; new = ["Tue", "rules", "help"] ~> old = ["rules", "Mon", "help"]; new = ["rules", "Tue", "help"]',
        'saved: 900',
      ),
    ),
    hands(
      'How far do they match?',
      'Two prompts, one above the other. The notes are safe as long as every word so far is the same.',
      lab('Keep as many notes as you safely can.'),
    ),
  ],
  398: [
    hands(
      'It was found, and then it was gone',
      'The right page was in the search results. On its way into the prompt, it fell off, because the history took all the space.',
      python(
        `space = 1000
reserved = 0  # kept free for the best page, try 300
history = 950
notice = 280

# The chat takes what it's allowed to take.
used = min(history, space - reserved)
left = space - used
print("history gets", used, "of", history)
print("left for pages:", left)
print("notice:", "in the prompt" if notice <= left else "dropped")`,
        'Reserve a place for it: set `reserved` to `300`.',
        'reserved = 0 ~> reserved = 300',
        'notice: in the prompt',
      ),
    ),
    hands(
      'Follow the notice',
      'Look at three stages, one after the other. At one of them, the notice is suddenly missing.',
      lab('Find the first stage where the notice is gone.'),
    ),
  ],
  399: [
    hands(
      'Surer, but not righter',
      'The wrong city is ahead. Turning the temperature down makes the model more certain of it. Evidence is what changes the order.',
      python(
        `from math import exp
temperature = 1.0  # try 0.2 as well
evidence = 0  # points from a page about it, try 3
scores = {"Sydney": 4, "Canberra": 3}
scores["Canberra"] += evidence

total = sum(exp(s / temperature) for s in scores.values())
shares = {}
for city, s in scores.items():
    shares[city] = round(100 * exp(s / temperature) / total)
chart(shares, "Capital of Australia?")

# Temperature never changes who's first.
print("says:", max(shares, key=shares.get))`,
        'Add evidence: set `evidence` to `3`.',
        'evidence = 0 ~> evidence = 3',
        'says: Canberra',
      ),
    ),
    hands(
      'Four knobs, one that helps',
      'Three of them make the bars steeper or flatter. Only one changes which bar is the tallest.',
      lab('Find the setting where the right answer comes first.'),
    ),
  ],
  400: [
    hands(
      'Which step broke it?',
      'Six steps from the question to the answer. Test the output of each one, from the front, and stop at the first bad one.',
      python(
        `broken = "packing"  # try "template", then "nothing"
steps = ["search", "packing", "template", "tokens", "model", "check"]

ok = True
for step in steps:
    if step == broken:
        ok = False
    print(step, "fine" if ok else "bad")
    if not ok:
        # Later steps look bad as well, but it started here.
        print("look at:", step)
        break
if ok:
    print("all six are fine")`,
        'Break another step: set `broken` to `"template"`.',
        'broken = "packing" ~> broken = "template"',
        'look at: template',
      ),
    ),
    hands(
      'Look in the middle first',
      'With many steps, don’t start at the front. Look in the middle first. If it’s fine there, the mistake is in the second half.',
      js(
        `const steps = 16
const broken = 3 // try 11

let low = 0
let high = steps - 1
let looks = 0
while (low < high) {
  const middle = Math.floor((low + high) / 2)
  looks++
  const fine = middle < broken // everything up to here is good
  console.log('step', middle, fine ? 'fine' : 'bad')
  if (fine) low = middle + 1
  else high = middle
}
console.log('the mistake is in step', low, 'after', looks, 'looks')`,
        'Move the mistake: set `broken` to `11`.',
        'const broken = 3 ~> const broken = 11',
        'the mistake is in step 11',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
