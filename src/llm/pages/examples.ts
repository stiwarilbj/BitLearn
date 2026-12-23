import { js, python, sql } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

export const examples: Examples = {
  273: [
    between(
      'A list of chances, and one pick',
      `The model hands over a chance for every possible next word. Someone still has to choose. Run it several times and watch the same list lead to different words.`,
      python(
        `
import random
next_word = {"mat": 0.6, "sofa": 0.3, "moon": 0.1}
always_take_best = False  # try True

if always_take_best:
    word = max(next_word, key=next_word.get)
    print("no luck involved")
else:
    word = random.choices(list(next_word), next_word.values())[0]

chart(next_word, "The cat sat on the …")
print("The cat sat on the", word)`,
        'Let it `always_take_best`. Now every run gives the same sentence.',
        'always_take_best = False  # try True ~> always_take_best = True',
        'no luck involved',
      ),
    ),
  ],
  275: [
    between(
      'A language model in twelve lines',
      `It reads a text and writes down which word follows which. Then it writes by looking up the last word and picking one of its followers. That's all it can do.`,
      python(
        `
import random
text = "the cat sees the dog and the dog sees the moon"
# try your own text

words = text.split()
followers = {}
for now, after in zip(words, words[1:]):
    followers.setdefault(now, []).append(after)
print("after 'the':", followers["the"])

word, sentence = "the", ["the"]
for i in range(8):
    if word not in followers:
        break
    word = random.choice(followers[word])
    sentence.append(word)
print(" ".join(sentence))`,
        'Write “the cat” more often in the text. What changes in the list after “the”?',
        '"the cat sees the dog ~> "the cat likes the cat and the cat sees the dog',
        "after 'the': ['cat', 'cat', 'cat'",
      ),
    ),
  ],
  277: [
    between(
      'Small chances, multiplied',
      `Getting every second word right is quite good. Multiply the chances, though, and the whole sentence looks almost impossible. Adding logarithms keeps the numbers readable.`,
      python(
        `
import math
chance_per_word = 0.5
words = 20  # try 2000

product = 1.0
log_sum = 0.0
for i in range(words):
    product *= chance_per_word
    log_sum += math.log(chance_per_word)

print("multiplied:", product)
print("logs added:", round(log_sum, 1))
if product == 0:
    print("The computer ran out of decimals!")`,
        'Try a whole chapter with `2000` words. One of the two numbers breaks.',
        'words = 20  ~> words = 2000  ',
        'The computer ran out of decimals!',
      ),
    ),
  ],
  278: [
    first(
      'Let the loop write until it says “stop” by itself.',
      'The model only ever adds one word. Then the longer text goes back in, and the model reads it again. This tiny model looks at the last word alone, but the loop is the same one that large models use.',
      python(
        `
next_word = {"once": "upon", "upon": "a", "a": "time",
             "time": "there", "there": "was", "was": "stop"}
max_words = 4  # try 20

text = ["once"]
while len(text) < max_words:
    word = next_word[text[-1]]  # the model reads and guesses
    if word == "stop":
        print("(the model is done)")
        break
    text.append(word)           # the guess becomes input
    print(" ".join(text))`,
        'The limit of 4 words cuts it off. Raise `max_words` to `20`.',
        'max_words = 4  ~> max_words = 20  ',
        '(the model is done)',
      ),
      'With enough room, the model reaches its own stop word. Until then, each new word depended on the one before.',
      'Generating text is a loop: guess, append, read again. It ends when the model says stop or when the limit does.',
    ),
  ],
  281: [
    between(
      'Cut words into known pieces',
      `The program knows a short list of pieces. At every position, it takes the longest one that fits. New words are no problem, because single letters are always there.`,
      python(
        `
pieces = ["un", "break", "able", "happi", "ness", "ing"]
word = "unbreakable"  # try "unhappiness"

tokens = []
while word:
    fits = [p for p in pieces if word.startswith(p)]
    longest = max(fits, key=len) if fits else word[0]
    tokens.append(longest)
    word = word[len(longest):]

print(tokens)
print(len(tokens), "tokens")
print("known parts:", [t for t in tokens if len(t) > 1])`,
        'Try `unhappiness`. It shares its first piece with the other word.',
        '"unbreakable"  # try "unhappiness" ~> "unhappiness"',
        "['un', 'happi', 'ness']",
      ),
    ),
  ],
  282: [
    between(
      'How many bytes is a letter?',
      `Text is stored as numbers from 0 to 255. Plain English letters need one of them, but others need more. This is why some languages use up more tokens.`,
      js(
        `
const text = 'hello' // try 'héllo', '你好' or '👋'

const bytes = new TextEncoder().encode(text)

console.log('letters:', [...text].length)
console.log('bytes:  ', bytes.length)
for (const letter of text) {
  const parts = new TextEncoder().encode(letter)
  console.log(letter, '→', [...parts].join(' '))
}`,
        'Try the two Chinese characters `你好`.',
        "'hello' // try 'héllo', '你好' or '👋' ~> '你好'",
        'bytes:   6',
      ),
    ),
  ],
  283: [
    first(
      'Change the text so that “t h” becomes the most common pair.',
      'Before a tokenizer can glue letters together, it has to find out which ones appear side by side most often. The program walks through each word and counts neighbors.',
      python(
        `
text = "low lower lowest slow"  # change me

pairs = {}
for word in text.split():
    for left, right in zip(word, word[1:]):
        pair = left + " " + right
        pairs[pair] = pairs.get(pair, 0) + 1

chart(pairs, "Neighbors")
best = max(pairs, key=pairs.get)
print("merge first:", best)`,
        'Use words such as `the`, `this`, `that` and `with`.',
        '"low lower lowest slow"  # change me ~> "the this that with"',
        'merge first: t h',
      ),
      'All four words contain t and h side by side, so this pair wins. No other pair appears that often.',
      'A tokenizer learns its pieces by counting. What you feed it decides which pieces it knows.',
    ),
  ],
  284: [
    between(
      'Replay the merges in order',
      `Training left behind a list of merges. For a new word, the tokenizer starts with single letters and applies the list from top to bottom.`,
      python(
        `
merges = [("l", "o"), ("lo", "w"), ("e", "r")]
# try moving ("lo", "w") to the front
tokens = list("slower")
print(tokens)

for left, right in merges:
    merged, i = [], 0
    while i < len(tokens):
        if tokens[i:i + 2] == [left, right]:
            merged.append(left + right)
            i += 2
        else:
            merged.append(tokens[i])
            i += 1
    tokens = merged
    print("merge", left, "+", right, "→", tokens)`,
        'Put `lo + w` first. At that moment there’s no “lo” yet, so the merge finds nothing.',
        '[("l", "o"), ("lo", "w"), ("e", "r")] ~> [("lo", "w"), ("l", "o"), ("e", "r")]',
        "['s', 'lo', 'w', 'er']",
      ),
    ),
  ],
  286: [
    between(
      'Glue the messages together',
      `The app shows bubbles, but the model gets a single string with markers inside. The last marker is open, and that tells the model whose turn it is.`,
      js(
        `
const chat = [
  { role: 'system', text: 'Be brief.' },
  { role: 'user', text: 'What is 2 + 2?' },
]
const leaveOpen = false // try true

let prompt = ''
for (const { role, text } of chat)
  prompt += '<' + role + '>' + text + '<end>\\n'
if (leaveOpen) prompt += '<assistant>'

console.log(prompt)
console.log(leaveOpen
  ? 'the model continues with its answer'
  : 'the model might write another question')`,
        'Open the marker for the assistant with `leaveOpen = true`.',
        'leaveOpen = false // try true ~> leaveOpen = true',
        'continues with its answer',
      ),
    ),
  ],
  288: [
    between(
      'Drop the oldest messages first',
      `The window is full, so something has to go. This program keeps the instructions, saves room for the reply and then fills the rest from the newest message backward.`,
      python(
        `
window = 100
reply_room = 30  # try 60
instructions = 10
messages = [("hi, I'm Zoe", 8), ("plan my trip", 25),
            ("by train, please", 15), ("and a hotel", 20)]

left = window - reply_room - instructions
kept = []
for text, tokens in reversed(messages):
    if tokens > left:
        print("forgotten from here on:", text)
        break
    left -= tokens
    kept.append(text)
print("the model sees:", kept[::-1])
print("tokens to spare:", left)`,
        'Ask for a longer reply with `60` tokens. What does the model forget now?',
        'reply_room = 30  ~> reply_room = 60  ',
        "the model sees: ['and a hotel']",
      ),
    ),
  ],
  289: [
    between(
      'An ID is just a row number',
      `The numbers in the text carry no meaning. They only say which row to read. Swap two rows and their IDs together, and nothing changes.`,
      python(
        `
ids = {"cat": 0, "dog": 1, "tax": 2}  # try swapping 0 and 2
table = [
    [0.9, 0.1],   # row 0
    [0.8, 0.2],   # row 1
    [0.0, 0.7],   # row 2
]

for word in ["cat", "dog"]:
    row = ids[word]
    print(word, "→ ID", row, "→", table[row])

print("cat got the numbers of", table[ids["cat"]])`,
        'Give `cat` the ID 2 and `tax` the ID 0 without touching the table. Now cat has the wrong meaning.',
        '"cat": 0, "dog": 1, "tax": 2 ~> "cat": 2, "dog": 1, "tax": 0',
        'cat → ID 2 → [0.0, 0.7]',
      ),
    ),
  ],
  291: [
    first(
      'Change what Ann likes so that the comedy gets the higher score.',
      'Each list has one number per topic. Multiply the numbers that belong together and add the results. A high total means that the two lists agree.',
      python(
        `
#        action, jokes, romance
ann =    [3,     1,     0]  # change me
movies = {"thriller": [3, 0, 1], "comedy": [0, 3, 1]}

def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        total += x * y
    return total

scores = {name: dot(ann, movie) for name, movie in movies.items()}
chart(scores, "How well it fits Ann")
print("watch the", max(scores, key=scores.get))`,
        'The second number stands for jokes. Raise it above the first one.',
        '[3,     1,     0]  # change me ~> [1,     3,     0]',
        'watch the comedy',
      ),
      'Jokes now count 3 times 3, while action counts only 1 times 0 for the comedy. The total follows the largest matches.',
      'A dot product measures agreement. Attention uses exactly this number to decide which words matter to each other.',
    ),
  ],
  292: [
    between(
      'Same direction, different volume',
      `One review is short, and the other says the same thing with five times as many words. The dot product is impressed by length. Cosine similarity only looks at the direction.`,
      python(
        `
import math
review = [1, 2]
other  = [5, 10]  # the same mix, but longer, try [2, -1]

dot = sum(x * y for x, y in zip(review, other))
length_1 = math.sqrt(sum(x * x for x in review))
length_2 = math.sqrt(sum(x * x for x in other))
cosine = dot / (length_1 * length_2)

print("dot product:", dot)
print("cosine:     ", round(cosine, 2))`,
        'Try `[2, -1]`. It points in a completely different direction.',
        '[5, 10]  # the same mix, but longer, try [2, -1] ~> [2, -1]',
        'cosine:      0.0',
      ),
    ),
  ],
  293: [
    between(
      'Who lives next door?',
      `Every word is a point. The program measures the distance to all others and sorts them. Move a word on the map and its neighbors change with it.`,
      python(
        `
import math
places = {"cat": (1, 1), "dog": (2, 1), "car": (8, 7),
          "bus": (9, 7), "pet": (1, 2)}
word = "cat"  # try "car"

def distance(a, b):
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)

def distance_to(other):
    return distance(places[word], places[other])

others = [w for w in places if w != word]
for other in sorted(others, key=distance_to):
    print(other, round(distance_to(other), 1))
print("closest to", word, "is", min(others, key=distance_to))`,
        'Look up `car` instead.',
        'word = "cat"  ~> word = "car"  ',
        'closest to car is bus',
      ),
    ),
  ],
  294: [
    between(
      'Every output asks its own question',
      `A matrix is a stack of questions. Each row multiplies the input with its own weights and adds up. Two numbers in, three numbers out.`,
      python(
        `
word = [4, 1]  # how warm, how loud

matrix = [
    [1, 0],    # copies "warm"
    [0, 1],    # copies "loud"
    [1, -1],   # warm minus loud, try [0, 0]
]

output = []
for row in matrix:
    total = sum(w * x for w, x in zip(row, word))
    print(row, "·", word, "=", total)
    output.append(total)
print("output:", output)`,
        'Fill the last row with zeros. That output no longer hears anything, whatever the word is.',
        '[1, -1],   # warm minus loud, try [0, 0] ~> [0, 0],',
        'output: [4, 1, 0]',
      ),
    ),
  ],
  297: [
    between(
      'A bag can’t tell who bites whom',
      `Count the words and forget their order, and two very different stories become the same. The model needs to know where each word stands.`,
      python(
        `
a = "dog bites man".split()
b = "man bites dog".split()
use_positions = False  # try True

def describe(words):
    if use_positions:
        words = [w + str(i) for i, w in enumerate(words)]
    return sorted(words)

print(describe(a))
print(describe(b))
print("same to the model?", describe(a) == describe(b))`,
        'Turn on `use_positions`, and every word brings its place along.',
        'use_positions = False  # try True ~> use_positions = True',
        'same to the model? False',
      ),
    ),
  ],
  299: [
    between(
      'Fast hands and slow hands',
      `One wave repeats too soon, so two positions would look the same. A slow wave tells them apart, but hardly moves between neighbors. Together they do both.`,
      python(
        `
import math
def hand(position, speed):
    return round(math.sin(position / speed), 2)

speeds = [1]  # try [1, 10]
def tag(position):
    return [hand(position, s) for s in speeds]

print("position 1: ", tag(1))
print("position 45:", tag(45))
same = max(abs(a - b) for a, b in zip(tag(1), tag(45))) < 0.05
print("easy to confuse" if same else "clearly different")
chart([math.sin(p / speeds[-1]) for p in range(60)],
      "The slowest hand")`,
        'Add a slow hand: `[1, 10]`.',
        'speeds = [1]  ~> speeds = [1, 10]  ',
        'clearly different',
      ),
    ),
  ],
  301: [
    between(
      'Only the gap matters',
      `Each word gets turned by an angle that depends on its position. When two words are compared, only the difference between their turns is left over.`,
      python(
        `
import math
turn_per_step = 0.3

def turned(vector, position):
    a = turn_per_step * position
    x, y = vector
    return (x * math.cos(a) - y * math.sin(a),
            x * math.sin(a) + y * math.cos(a))

first, second = 2, 5  # positions, try 102, 105
q = turned((1, 0), first)
k = turned((1, 0), second)

print("the vectors:", round(q[0], 2), round(k[0], 2))
print("score:", round(q[0] * k[0] + q[1] * k[1], 3))
print("gap:", second - first, "at position", first)`,
        'Move both words 100 places to the right: `102, 105`. The vectors change, but does the score?',
        'first, second = 2, 5  ~> first, second = 102, 105  ',
        'gap: 3 at position 102',
      ),
    ),
  ],
  302: [
    between(
      'Draw the mask yourself',
      `Row by row, the grid shows which words each position may look at. A 1 means "visible". One comparison in the code makes the whole triangle.`,
      python(
        `
words = ["The", "cat", "sat", "down"]

def visible(reader, other):
    return other <= reader  # try True

leaks = 0
for reader in range(4):
    row = []
    for other in range(4):
        row.append(1 if visible(reader, other) else 0)
        if row[-1] and other > reader:
            leaks += 1
    print(row, words[reader])

print("words that see the future:", leaks)`,
        'Let everyone see everything: return `True`. That’s fine for reading, but a writing model could cheat.',
        'return other <= reader  # try True ~> return True',
        'words that see the future: 6',
      ),
    ),
  ],
  303: [
    between(
      'How far does a clue travel?',
      `Each layer lets a word look a few steps back. What it saw there had looked back before, too. So the reach grows with every layer.`,
      python(
        `
window = 2  # steps back per layer
layers = 3  # try 5
clue_at, word_at = 0, 10

reach = 0
for layer in range(1, layers + 1):
    reach += window
    print("layer", layer, "reaches back", reach, "words")

if word_at - reach <= clue_at:
    print("The clue arrives.")
else:
    print("Too short by", word_at - reach - clue_at, "words.")`,
        'The clue is 10 words away. Stack `5` layers.',
        'layers = 3  ~> layers = 5  ',
        'The clue arrives.',
      ),
    ),
  ],
  308: [
    between(
      'Long lists shout',
      `The more numbers you add up, the larger the scores get. Softmax then gives almost everything to one word. Dividing by the square root of the length calms them down.`,
      python(
        `
import math, random
size = 256        # numbers per word
divide = False    # try True

def score():
    q = [random.choice([-1, 1]) for i in range(size)]
    k = [random.choice([-1, 1]) for i in range(size)]
    total = sum(a * b for a, b in zip(q, k))
    return total / math.sqrt(size) if divide else total

sizes = [abs(score()) for i in range(300)]
typical = sum(sizes) / len(sizes)
print("typical score:", round(typical, 1))
print("softmax can work" if typical < 2 else "way too loud")`,
        'Turn on `divide`.',
        'divide = False    # try True ~> divide = True',
        'softmax can work',
      ),
    ),
  ],
  310: [
    first(
      'Make the softmax survive scores around 1000.',
      'Softmax raises e to the power of each score. For a score of 1000, the result is too large for a computer. But only the gaps between scores matter, so you may subtract the same number from all of them.',
      js(
        `
const scores = [1000, 1001, 999]
const subtractMax = false // try true

const highest = subtractMax ? Math.max(...scores) : 0
const grown = scores.map((s) => Math.exp(s - highest))
console.log('grown:', grown)

const total = grown.reduce((a, b) => a + b, 0)
const shares = grown.map((g) => +(g / total).toFixed(3))
console.log('shares:', shares)
if (shares.some(Number.isNaN)) console.log('broken!')`,
        'Subtract the highest score first. The largest one becomes 0, and e to the power of 0 is just 1.',
        'subtractMax = false // try true ~> subtractMax = true',
        '[ 0.245, 0.665, 0.09 ]',
      ),
      'After subtracting 1001, the scores are -1, 0 and -2. The gaps are the same, so the shares are, too.',
      'Softmax only cares about differences. Shifting all scores changes nothing except whether the computer can handle them.',
    ),
  ],
  312: [
    between(
      'One attention head, from start to finish',
      `Compare, turn the scores into shares, blend. The word "it" asks its question, both other words answer, and the result is a mix of what they carry.`,
      python(
        `
import math
question = [2, 0]             # "it" looks for an animal
labels = {"cat": [2, 0], "mat": [0, 2]}   # try cat [0, 2]
carries = {"cat": 10, "mat": -10}

scores = {w: sum(q * k for q, k in zip(question, label))
          for w, label in labels.items()}
grown = {w: math.exp(s) for w, s in scores.items()}
total = sum(grown.values())
shares = {w: g / total for w, g in grown.items()}

chart(shares, "Where 'it' looks")
blend = sum(shares[w] * carries[w] for w in shares)
print("'it' now carries", round(blend, 1))`,
        'Give the cat the same label as the mat: `[0, 2]`. The head can’t tell them apart and takes half of each.',
        '"cat": [2, 0], ~> "cat": [0, 2],',
        "'it' now carries 0.0",
      ),
    ),
  ],
  315: [
    between(
      'Add to it, don’t replace it',
      `Every layer here is a bit clumsy and keeps only 80% of what it gets. With the shortcut, the original travels along and each layer adds its small edit.`,
      python(
        `
layers = 20
shortcut = False  # try True

signal = 1.0
history = [signal]
for layer in range(layers):
    layer_output = 0.8 * signal if not shortcut else 0.05 * signal
    signal = signal + layer_output if shortcut else layer_output
    history.append(signal)

chart(history, "Strength of the signal, layer by layer")
print("after", layers, "layers:", round(signal, 3))
print("still there" if signal > 0.5 else "almost gone")`,
        'Turn on the `shortcut`.',
        'shortcut = False  # try True ~> shortcut = True',
        'still there',
      ),
    ),
  ],
  316: [
    between(
      'Bring the numbers back to normal size',
      `Subtract the average and divide by the spread. Afterward every token has numbers of a similar size, however wild they were before.`,
      python(
        `
import math
token = [2, 4, 6, 8]  # try [200, 400, 600, 800]

average = sum(token) / len(token)
spread = math.sqrt(sum((x - average) ** 2 for x in token)
                   / len(token))

normal = [round((x - average) / spread, 2) for x in token]
print("average:", average, "| spread:", round(spread, 2))
print("normalized:", normal)`,
        'Make every number a hundred times larger. Compare the last line.',
        '[2, 4, 6, 8]  # try [200, 400, 600, 800] ~> [200, 400, 600, 800]',
        'average: 500.0',
      ),
    ),
  ],
  321: [
    between(
      'From a direction back to a word',
      `The last layer leaves behind one vector. Compare it with every word in the table, and the best match wins. The model never sees letters, only these scores.`,
      python(
        `
table = {"warm": [1, 0], "cold": [-1, 0], "loud": [0, 1]}
state = [0.9, 0.2]  # try [-0.5, 0.4]

scores = {}
for word, vector in table.items():
    scores[word] = sum(s * v for s, v in zip(state, vector))
    print(word, round(scores[word], 2))

print("next word:", max(scores, key=scores.get))`,
        'Point the state somewhere else: `[-0.5, 0.4]`. It’s between two words, and the closer one wins.',
        '[0.9, 0.2]  # try [-0.5, 0.4] ~> [-0.5, 0.4]',
        'next word: cold',
      ),
    ),
  ],
  323: [
    first(
      'Set the temperature so that the best word gets almost all the chance.',
      'The scores stay the same. The temperature divides them before softmax, so a low one stretches the gaps and a high one flattens them. Run it, then turn the dial in both directions.',
      python(
        `
import math
scores = {"tea": 3.0, "coffee": 2.0, "soup": 1.0, "sand": -1.0}
temperature = 1.0  # try 0.2 and 5

grown = {w: math.exp(s / temperature) for w, s in scores.items()}
total = sum(grown.values())
shares = {w: 100 * g / total for w, g in grown.items()}

chart(shares, "Chance in percent")
if shares["tea"] > 95:
    print("Tea, every single time.")
if shares["sand"] > 10:
    print("Would you like a cup of sand?")`,
        'Go below 0.35, for example to `0.2`.',
        'temperature = 1.0  ~> temperature = 0.2  ',
        'Tea, every single time.',
      ),
      'Dividing by 0.2 makes every gap five times as large, so tea wins by far.',
      'Temperature doesn’t add knowledge. It only decides how much weight the favorites get.',
    ),
  ],
  324: [
    between(
      'The same seed, the same luck',
      `Computers roll dice with arithmetic. Start from the same number, the seed, and the same "random" words come out in the same order. That's how you repeat an experiment.`,
      python(
        `
import random
seed = 7  # try 8

def write(seed):
    random.seed(seed)
    words = ["sun", "rain", "wind", "snow"]
    return [random.choice(words) for i in range(6)]

first = write(7)
second = write(seed)
print(first)
print(second)
print("identical" if first == second else "different luck")`,
        'Use another seed for the second text, for example `8`.',
        'seed = 7  ~> seed = 8  ',
        'different luck',
      ),
    ),
  ],
  326: [
    first(
      'Lower the limit until the strange word “zebra” has no chance anymore.',
      'Sort the words by chance and keep them until their sum reaches the limit. The word that crosses the line still counts. Everything after it is out, and the rest shares 100% again.',
      python(
        `
chances = {"blue": 0.5, "gray": 0.3, "red": 0.15, "zebra": 0.05}
limit = 1.0  # try 0.9

kept, total = {}, 0
for word in sorted(chances, key=chances.get, reverse=True):
    if total >= limit:
        print("cut off:", word)
        continue
    kept[word] = chances[word]
    total += chances[word]

shares = {w: 100 * c / total for w, c in kept.items()}
chart(shares, "New chances in percent")
print("words left:", len(kept))`,
        'Blue, gray and red add up to 0.95, so any limit up to that works. Try `0.9`.',
        'limit = 1.0  ~> limit = 0.9  ',
        'cut off: zebra',
      ),
      'Blue and gray reach 0.8. Red crosses the line at 0.9 and stays, and zebra never gets its turn.',
      'Nucleus sampling keeps as many words as it takes to reach the limit. A sure model keeps few, an unsure one keeps many.',
    ),
  ],
  327: [
    between(
      'The best first step isn’t always the best trip',
      `Taking the likeliest word each time looks safe. But a slightly worse start can lead to a much better sentence. The program compares both.`,
      python(
        `
first = {"The": 0.6, "A": 0.4}
second = {"The": {"nice": 0.4, "big": 0.3, "old": 0.3},
          "A": {"dog": 0.9, "cat": 0.1}}
beams = 1  # try 2

starts = sorted(first, key=first.get, reverse=True)[:beams]
paths = {}
for start in starts:
    for word, chance in second[start].items():
        paths[start + " " + word] = first[start] * chance

best = max(paths, key=paths.get)
print("compared", len(paths), "sentences")
print("best:", best, round(paths[best], 2))`,
        'Keep `2` starts in play instead of one.',
        'beams = 1  ~> beams = 2  ',
        'best: A dog 0.36',
      ),
    ),
  ],
  331: [
    between(
      'Between how many doors did it choose?',
      `Average the surprise over all words and turn it back with e. The result, the perplexity, reads like this: "as unsure as if it had to guess between so many doors".`,
      python(
        `
import math
chances = [0.5, 0.25, 0.5, 0.25]  # for the right words
# try 0.9 for all four

surprise = [-math.log(c) for c in chances]
mean = sum(surprise) / len(surprise)
doors = math.exp(mean)

chart({"word " + str(i + 1): s for i, s in enumerate(surprise)},
      "Surprise per word")
print("mean loss:", round(mean, 2))
print("perplexity:", round(doors, 2), "doors")`,
        'A model that’s sure of itself gives the right word `0.9` every time.',
        '[0.5, 0.25, 0.5, 0.25] ~> [0.9, 0.9, 0.9, 0.9]',
        'perplexity: 1.11 doors',
      ),
    ),
  ],
  332: [
    between(
      'Everyone else pays a little',
      `The push on each score is easy to compute: the wish minus the chance. The right word goes up, all others go down, and together the pushes cancel out.`,
      python(
        `
chances = {"mat": 0.2, "sofa": 0.5, "moon": 0.3}
# try mat 0.9, sofa 0.08, moon 0.02
right_word = "mat"

pushes = {}
for word, chance in chances.items():
    wish = 1 if word == right_word else 0
    pushes[word] = wish - chance

chart(pushes, "Push on each score")
print("push on mat:", round(pushes["mat"], 2))
print("all together:", round(abs(sum(pushes.values())), 2))`,
        'Give a model that nearly has it right: `0.9`, `0.08` and `0.02`.',
        '{"mat": 0.2, "sofa": 0.5, "moon": 0.3} ~> {"mat": 0.9, "sofa": 0.08, "moon": 0.02}',
        'push on mat: 0.1',
      ),
    ),
  ],
  334: [
    between(
      'Train a model with three scores',
      `Real training, very small. The model has one score per word and sees "blue" more often than the others. Each step nudges the scores, and the loss goes down.`,
      python(
        `
import math
seen = ["blue", "blue", "blue", "gray"]
scores = {"blue": 0.0, "gray": 0.0, "pink": 0.0}
steps = 1  # try 50

losses = []
for step in range(steps):
    for word in seen:
        grown = {w: math.exp(s) for w, s in scores.items()}
        total = sum(grown.values())
        chance = {w: g / total for w, g in grown.items()}
        losses.append(-math.log(chance[word]))
        for w in scores:
            wish = 1 if w == word else 0
            scores[w] += 0.1 * (wish - chance[w])

chart({w: 100 * c for w, c in chance.items()}, "Chance in %")
if chance["blue"] > 0.6:
    print("It learned what the sky usually looks like.")`,
        'One round is too little. Train for `50`.',
        'steps = 1  ~> steps = 50  ',
        'It learned what the sky',
      ),
    ),
  ],
  338: [
    between(
      'Find copies with one query',
      `Some pages appear thousands of times on the web. Group equal texts together, and the copies stand out right away.`,
      sql(
        `
SELECT text, COUNT(*) AS copies
FROM pages
GROUP BY text   -- try lower(trim(text))
HAVING COUNT(*) > 1
ORDER BY copies DESC;`,
        'Two texts differ only in capital letters. Group by `lower(trim(text))` to catch them.',
        'GROUP BY text   -- try lower(trim(text)) ~> GROUP BY lower(trim(text))',
        '| 4',
        `pages(id, text): 1, Accept all cookies; 2, How bees see; 3, accept all cookies; 4, Accept all cookies; 5, A soup recipe; 6, ACCEPT ALL COOKIES`,
      ),
    ),
  ],
  339: [
    between(
      'Count the empty seats',
      `Every row in a batch has to be equally long, so short texts get filled up with nothing. Put several short ones into one row and less of the work is wasted.`,
      python(
        `
texts = [90, 20, 30, 60, 10, 40, 50]  # tokens
row = 100
pack = False  # try True

rows = []
for tokens in sorted(texts, reverse=True):
    fits = [r for r in rows if sum(r) + tokens <= row]
    if pack and fits:
        fits[0].append(tokens)
    else:
        rows.append([tokens])

for r in rows:
    print(r, "+", row - sum(r), "empty")
empty = len(rows) * row - sum(texts)
print("wasted:", round(100 * empty / (len(rows) * row)), "%")`,
        'Turn on `pack`.',
        'pack = False  # try True ~> pack = True',
        'wasted: 0 %',
      ),
    ),
  ],
  342: [
    between(
      'What does a training run cost?',
      `A rough rule: six calculations per weight and token. Divide by what the chips manage, and you get days and dollars before you've spent any.`,
      python(
        `
weights = 7e9        # 7 billion
tokens = 1e12        # 1 trillion
chips = 256          # try 1024
per_chip = 4e14      # useful calculations per second
dollars_per_hour = 2.5

work = 6 * weights * tokens
seconds = work / (chips * per_chip)
days = seconds / 86400
cost = chips * dollars_per_hour * days * 24

print("days:", round(days, 1))
print("cost:", round(cost), "dollars")`,
        'Rent four times as many chips: `1024`. Which of the two numbers changes?',
        'chips = 256          # try ~> chips = 1024         # try',
        'days: 1.2',
      ),
    ),
  ],
  346: [
    between(
      'Mask the question in code',
      `Each token has a loss, but only some of them count. The mask is a list of zeros and ones. Multiply with it, and the question disappears from the grade.`,
      python(
        `
tokens = ["What", "is", "2+2", "?", "It's", "4", "<end>"]
loss   = [5.0,    1.0,  6.0,   0.5, 0.8,    0.4, 0.3]
mask   = [1,      1,    1,     1,   1,      1,   1]
# try zeros for the first four

graded = [l * m for l, m in zip(loss, mask)]
chart({t: g for t, g in zip(tokens, graded)}, "What counts")
print("loss:", round(sum(graded) / sum(mask), 2))`,
        'Set the mask to 0 for the question, which is the first four tokens.',
        '[1,      1,    1,     1,   1,      1,   1] ~> [0,      0,    0,     0,   1,      1,   1]',
        'loss: 0.5',
      ),
    ),
  ],
  349: [
    between(
      'Two thin tables instead of a thick one',
      `The change to a big table gets split into a tall, thin one and a wide, flat one. The program compares how many numbers you have to train.`,
      python(
        `
size = 4096   # the table is size x size
rank = 8      # how thin the two tables are, try 64

full = size * size
adapter = size * rank + rank * size

print("full table:", full)
print("adapter:   ", adapter)
print("you train", round(100 * adapter / full, 2), "% of it")`,
        'Allow a richer change with a rank of `64`.',
        'rank = 8      ~> rank = 64     ',
        'you train 3.12 % of it',
      ),
    ),
  ],
  354: [
    between(
      'From a gap in points to a chance',
      `Two answers have scores. The larger the gap, the likelier people prefer the first one. After each vote, both scores move, and a surprise moves them more.`,
      python(
        `
import math
score = {"answer A": 1.0, "answer B": 0.0}
winner, loser = "answer A", "answer B"  # try the other way

def chance_to_win(a, b):
    return 1 / (1 + math.exp(score[b] - score[a]))

expected = chance_to_win(winner, loser)
print("expected:", round(100 * expected), "%")

push = 0.5 * (1 - expected)
score[winner] += push
score[loser] -= push
print("both move by", round(push, 2))
print({name: round(s, 2) for name, s in score.items()})`,
        'Let the underdog win. How much further do the scores move?',
        '"answer A", "answer B"  # try the other way ~> "answer B", "answer A"',
        'both move by 0.37',
      ),
    ),
  ],
  355: [
    between(
      'A judge that loves long answers',
      `This scorer has seen many good answers, and they happened to be long. So it gives points for length. Padding beats being right.`,
      python(
        `
answers = {
    "right": "Paris.",
    "wrong": "What a great question! There are many "
             "wonderful cities to think about, such as Rome.",
}
points_per_word = 0.5  # try 0

def reward(answer):
    correct = 3 if "Paris" in answer else 0
    return correct + points_per_word * len(answer.split())

scores = {name: reward(text) for name, text in answers.items()}
chart(scores, "Reward")
print("the winner is", max(scores, key=scores.get))`,
        'Take away the points for length with `0`.',
        'points_per_word = 0.5  ~> points_per_word = 0  ',
        'the winner is right',
      ),
    ),
  ],
  362: [
    between(
      'Keep the notes instead of rereading',
      `Without a cache, the model processes the whole text again for every new word. With it, only the newest word is work. Count both.`,
      python(
        `
prompt = 100   # tokens
reply = 50     # try 500
cache = {}

without_cache = 0
with_cache = 0
for step in range(reply):
    length = prompt + step
    without_cache += length          # read everything
    for position in range(length):
        if position not in cache:    # only what's new
            cache[position] = "notes"
            with_cache += 1

print("without the cache:", without_cache)
print("with the cache:   ", with_cache)
print("saves a factor of", round(without_cache / with_cache))`,
        'Ask for a reply of `500` tokens. The longer it gets, the more the notes are worth.',
        'reply = 50     ~> reply = 500    ',
        'saves a factor of 292',
      ),
    ),
  ],
  363: [
    between(
      'How much memory does a chat need?',
      `Two vectors per head, per layer and per token, all of them kept until the chat ends. It adds up faster than people expect.`,
      python(
        `
layers = 32
heads = 32        # sets of notes, try 8
numbers = 128     # per head
bytes_each = 2
tokens = 8000     # a long chat

per_token = 2 * layers * heads * numbers * bytes_each
total = per_token * tokens

print("per token:", per_token // 1024, "KB")
print("the whole chat:", round(total / 1024 ** 3, 1), "GB")`,
        'Let four heads share one set of notes, so only `8` sets are left.',
        'heads = 32        # sets of notes, try 8 ~> heads = 8',
        'the whole chat: 1.0 GB',
      ),
    ),
  ],
  366: [
    first(
      'Use fewer bits until a weight gets rounded all the way to 0.',
      'Store a rough mark instead of the exact number. Eight bits give you a fine ruler with 255 marks. With fewer bits, the marks move apart and small weights lose their detail.',
      python(
        `
weights = [0.82, -0.41, 0.05, -0.97]
bits = 8  # try 4 and 2

marks = 2 ** (bits - 1) - 1        # on each side of 0
step = max(abs(w) for w in weights) / marks

stored = [round(w / step) for w in weights]
back = [round(s * step, 3) for s in stored]

print("marks on each side:", marks)
print("stored:", stored)
print("back:  ", back)
if 0 in stored:
    print("One weight is gone.")`,
        'With `4` bits there are only 7 marks on each side.',
        'bits = 8  ~> bits = 4  ',
        'One weight is gone.',
      ),
      'With 4 bits, one step is about 0.14. The weight 0.05 is closer to 0 than to the first mark.',
      'Quantizing saves memory by rounding. The step size decides how small a weight can be before it disappears.',
    ),
  ],
  371: [
    between(
      'Fix the earlier shares when a new favorite appears',
      `The scores arrive one after another, and nobody knows the highest in advance. When a new one shows up, a single multiplication corrects everything from before.`,
      python(
        `
import math
scores = [1.0, 3.0, 2.0, 5.0]  # try [5.0, 3.0, 2.0, 1.0]

highest, total, fixes = -99, 0.0, 0
for s in scores:
    if s > highest:
        total *= math.exp(highest - s)  # shrink the old sum
        highest = s
        fixes += 1
    total += math.exp(s - highest)

all_at_once = sum(math.exp(s - max(scores)) for s in scores)
print("online:     ", round(total, 6))
print("all at once:", round(all_at_once, 6))
print("new favorites:", fixes)`,
        'Send the highest score first. The result is the same, with less to fix.',
        '[1.0, 3.0, 2.0, 5.0]  # try [5.0, 3.0, 2.0, 1.0] ~> [5.0, 3.0, 2.0, 1.0]',
        'new favorites: 1',
      ),
    ),
  ],
  373: [
    between(
      'Send each token to its two best experts',
      `The router gives every expert a score, and only the top two do any work. The others stay in memory, but they cost no time.`,
      python(
        `
scores = {
    "def":   {"code": 5, "math": 2, "poetry": 0, "chat": 1},
    "moon":  {"code": 0, "math": 1, "poetry": 6, "chat": 3},
    "seven": {"code": 2, "math": 7, "poetry": 1, "chat": 2.5},
}
active = 2  # try 4

calls = 0
for token, expert in scores.items():
    best = sorted(expert, key=expert.get, reverse=True)[:active]
    calls += len(best)
    print(token, "→", best)

print("experts that worked:", calls, "of", 3 * 4)`,
        'Let all `4` experts work on every token. That’s an ordinary, dense model again.',
        'active = 2  ~> active = 4  ',
        'experts that worked: 12 of 12',
      ),
    ),
  ],
  375: [
    between(
      'Keep the draft up to the first mistake',
      `A small model writes four words ahead. The large one checks them all in one go and keeps them until something doesn't fit. Then it writes its own word there.`,
      python(
        `
large_model = ["the", "cat", "sat", "on", "the", "mat"]
draft = ["the", "cat", "lay", "on"]  # try "sat" for "lay"

accepted = 0
for mine, right in zip(draft, large_model):
    if mine != right:
        print("✗", mine, "→ write", right, "instead")
        break
    accepted += 1
    print("✓", mine)

words = accepted + 1  # one word from the large model
print("words from one check:", words)`,
        'Let the small model guess `sat`. How many words does one check bring now?',
        '"cat", "lay", ~> "cat", "sat",',
        'words from one check: 5',
      ),
    ),
  ],
  378: [
    between(
      'Move the cut and search again',
      `The library gets cut into pieces before the search. A fact that sits right on the edge ends up in two halves, and neither of them answers the question.`,
      python(
        `
text = ("The pool opens at nine. "
        "Dogs may swim only on Sunday. "
        "Bring a towel.").split()
size = 8
overlap = 0  # try 4

pieces = []
start = 0
while start < len(text):
    pieces.append(" ".join(text[start:start + size]))
    start += size - overlap

for piece in pieces:
    print("|", piece)
found = [p for p in pieces if "Dogs" in p and "Sunday" in p]
print("piece with the whole rule:", found or "none")`,
        'Let the pieces overlap by `4` words.',
        'overlap = 0  ~> overlap = 4  ',
        "whole rule: ['nine.",
      ),
    ),
  ],
  379: [
    between(
      'Search without a shared word',
      `Each text has a direction. The question gets one, too, and the closest text wins, even if it doesn't share a single word with the question.`,
      python(
        `
import math
#             animals, money, health
library = {
    "How to feed a kitten":  [0.9, 0.1, 0.3],
    "Open a savings account": [0.0, 1.0, 0.0],
    "When to see a dentist": [0.0, 0.2, 0.9],
}
question = [0.8, 0.0, 0.2]  # "my cat is hungry"
# try [0.0, 0.3, 0.9] for "my tooth hurts"

def length(v):
    return math.sqrt(sum(x * x for x in v))
def closeness(title):
    text = library[title]
    dot = sum(x * y for x, y in zip(question, text))
    return dot / (length(question) * length(text))

for title in library:
    print(round(closeness(title), 2), title)
print("best:", max(library, key=closeness))`,
        'Ask about a toothache instead: `[0.0, 0.3, 0.9]`.',
        '[0.8, 0.0, 0.2]  # "my cat is hungry" ~> [0.0, 0.3, 0.9]',
        'best: When to see a dentist',
      ),
    ),
  ],
  380: [
    between(
      'Two rankings, one list',
      `Word search and meaning search give scores that you can't compare. Their places in the ranking you can. Each list gives points for its top spots, and the points add up.`,
      python(
        `
by_words   = ["error E42", "error list", "coffee"]
by_meaning = ["printer broken", "error E42", "error list"]
use_both = False  # try True

lists = [by_words, by_meaning] if use_both else [by_meaning]
points = {}
for ranking in lists:
    for place, title in enumerate(ranking):
        points[title] = points.get(title, 0) + 1 / (1 + place)

chart(points, "Points")
print("first result:", max(points, key=points.get))`,
        'The user typed “E42”. Turn on `use_both` so that exact words count as well.',
        'use_both = False  # try True ~> use_both = True',
        'first result: error E42',
      ),
    ),
  ],
  383: [
    first(
      'The model wants to refund 900 dollars. Make the program refuse that and ask a person.',
      'A tool call is only text that the model wrote. Your code reads it, checks it and decides. If nobody checks, the model’s mistakes become real.',
      js(
        `
// this is what the model wrote
const reply = '{"tool": "refund", "order": 7, "amount": 900}'

const limit = 1000 // try 100

const call = JSON.parse(reply)
const allowed = ['refund', 'look_up']

if (!allowed.includes(call.tool)) {
  console.log('unknown tool:', call.tool)
} else if (call.amount > limit) {
  console.log('Too much. A person has to approve this.')
} else {
  console.log('refunding', call.amount, 'dollars …')
}`,
        'Lower the `limit` to `100`.',
        'limit = 1000 // try 100 ~> limit = 100',
        'A person has to approve this.',
      ),
      'The model’s text didn’t change. Only your rule did, and it stands between the text and the money.',
      'The model proposes and your code decides. Limits belong in the code, not in the prompt.',
    ),
  ],
  385: [
    between(
      'Did the test leak into the training text?',
      `Compare every run of five words. If a test question shares one with the training text, the model may have seen the answer already.`,
      python(
        `
training = "a train leaves the station at noon and drives north"
question = "when does the train leave the station"
# try "a train leaves the station at noon, how far is it"
run = 5

def runs(text):
    words = text.replace(",", "").split()
    return {" ".join(words[i:i + run])
            for i in range(len(words) - run + 1)}

shared = runs(training) & runs(question)
print("shared runs:", len(shared))
for s in sorted(shared):
    print("  ", s)
print("throw it out" if shared else "looks clean")`,
        'Use the question from the comment. It’s copied, with a new ending.',
        '"when does the train leave the station" ~> "a train leaves the station at noon, how far is it"',
        'throw it out',
      ),
    ),
  ],
  386: [
    between(
      'Loosen the comparison step by step',
      `The answer is right, but the program says it's wrong, because of a capital letter and a period. Clean both sides before you compare them.`,
      js(
        `
const expected = 'paris'
const answers = ['Paris', 'paris.', 'PARIS', 'It’s Paris', 'Rome']

// try s.toLowerCase().replace(/[^a-z]/g, '')
const clean = (s) => s

let right = 0
for (const answer of answers) {
  const ok = clean(answer) === expected
  if (ok) right += 1
  console.log(ok ? '✓' : '✗', JSON.stringify(answer))
}
console.log('score:', right, 'of', answers.length)`,
        'Use the cleaning step from the comment. One right answer still fails. Would you loosen it further?',
        "=> s ~> => s.toLowerCase().replace(/[^a-z]/g, '')",
        'score: 3 of 5',
      ),
    ),
  ],
  387: [
    between(
      'Check the confidence, bucket by bucket',
      `Put all answers with the same confidence into one bucket and see how many were right. A calibrated model gets about 9 of 10 right in its 90% bucket.`,
      sql(
        `
SELECT confidence,
       COUNT(*) AS answers,
       100 * SUM(correct) / COUNT(*) AS percent_right
FROM results
GROUP BY confidence
HAVING confidence >= 90;  -- try 0`,
        'Look at all buckets with `0`. In which one does the model exaggerate the most?',
        'confidence >= 90;  -- try 0 ~> confidence >= 0;',
        '60 | 5 | 60',
        `results(id, confidence, correct): 1, 90, 1; 2, 90, 0; 3, 90, 1; 4, 90, 0; 5, 60, 1; 6, 60, 0; 7, 60, 1; 8, 60, 1; 9, 60, 0; 10, 30, 0; 11, 30, 1; 12, 30, 0`,
      ),
    ),
  ],
  391: [
    between(
      'Ask five times and count the votes',
      `One answer is right 60% of the time. If the wrong answers don't agree with each other, the most common answer is right more often than any single one.`,
      python(
        `
import random
tries = 1  # try 15

def ask():
    if random.random() < 0.6:
        return "42"
    return random.choice(["41", "24", "7"])  # some mistake

right = 0
rounds = 1000
for r in range(rounds):
    answers = [ask() for t in range(tries)]
    favorite = max(set(answers), key=answers.count)
    right += favorite == "42"

share = right / rounds
print("right:", round(100 * share), "%")
print("voting helps" if share > 0.85 else "one try, one chance")`,
        'Take `15` tries and let them vote.',
        'tries = 1  ~> tries = 15  ',
        'voting helps',
      ),
    ),
  ],
  392: [
    between(
      'Is one point more than luck?',
      `Both models here are exactly equally good. The program tests them on the same number of questions and shows how far apart they land anyway.`,
      python(
        `
import random
questions = 100  # try 10000

def test():
    right = sum(random.random() < 0.8 for q in range(questions))
    return 100 * right / questions

gaps = [abs(test() - test()) for i in range(40)]
typical = sum(gaps) / len(gaps)

print("one example:", round(gaps[0], 1), "points apart")
print("typical gap:", round(typical, 1), "points")
if typical < 1:
    print("Now a gap of 2 points would mean something.")`,
        'Use `10000` questions. What happens to the typical gap?',
        'questions = 100  ~> questions = 10000  ',
        'Now a gap of 2 points',
      ),
    ),
  ],
  394: [
    between(
      'A test that needs no right answer',
      `Change a later word and look at the earlier outputs. If they move, the model can see the future. You don't need to know what the outputs should be.`,
      python(
        `
leaky = True  # try False

def model(numbers):
    out = []
    for i in range(len(numbers)):
        seen = numbers if leaky else numbers[:i + 1]
        out.append(sum(seen))
    return out

before = model([1, 2, 3, 4])
after  = model([1, 2, 3, 9])  # only the last one changed
print(before)
print(after)

moved = [i for i in range(3) if before[i] != after[i]]
print("earlier outputs that moved:", moved)
print("LEAK" if moved else "safe")`,
        'Fix the mask: set `leaky` to `False`.',
        'leaky = True  # try False ~> leaky = False',
        'safe',
      ),
    ),
  ],
  397: [
    between(
      'Reuse only the part that matches',
      `The notes from yesterday are fine as long as the text is the same from the start. At the first difference, everything after it has to be done again.`,
      python(
        `
cached = "You are a helpful guide . Today is Monday . Hi".split()
new    = "Today is Tuesday . You are a helpful guide . Hi".split()
# try the new prompt in the order of the cached one

same = 0
while same < len(new) and same < len(cached) \\
        and new[same] == cached[same]:
    same += 1

print("reused:", same, "words")
print("again: ", len(new) - same, "words")`,
        'Put the date behind the fixed instructions, as in the first line. Most of the work can be reused.',
        '"Today is Tuesday . You are a helpful guide . Hi" ~> "You are a helpful guide . Today is Tuesday . Hi"',
        'reused: 8 words',
      ),
    ),
  ],
}
