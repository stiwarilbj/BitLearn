import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  273: [
    hands(
      'Every word gets a score',
      'The network hands out scores, and a high score isn’t a chance yet. The line with `exp` turns them into shares that add up to 100%.',
      python(
        `from math import exp
scores = {"blue": 4, "gray": 3, "green": 1}  # try 6 for green

total = sum(exp(s) for s in scores.values())
# Every score becomes a share of the whole.
shares = {word: round(100 * exp(s) / total)
          for word, s in scores.items()}

chart(shares, "The sky is ... (percent)")
print("most likely:", max(shares, key=shares.get))`,
        'Make green the favorite: raise its score to `6`.',
        '"green": 1} ~> "green": 6}',
        'most likely: green',
      ),
    ),
    hands(
      'Say more, and the sky turns gray',
      'The words you write are all the model has to go on. Pick another beginning and watch the chances move.',
      lab('Pick the beginning that gives gray more than 70%.'),
    ),
  ],
  274: [
    hands(
      'One sentence, many small lessons',
      'Nobody writes the answers for this kind of training. Each word is the answer to everything before it, so a sentence teaches itself.',
      python(
        `text = "A fox jumps high"  # try your own sentence
words = text.split()

for i in range(1, len(words)):
    before = " ".join(words[:i])
    # The next word is the answer the model has to find.
    print(before, "->", words[i])

print("lessons:", len(words) - 1)`,
        'Make the sentence longer: add `over the wall`.',
        '"A fox jumps high" ~> "A fox jumps high over the wall"',
        'lessons: 6',
      ),
    ),
    hands(
      'Cover the rest of the sentence',
      'Move the cover along the sentence. What’s in front of it is the question, and the first hidden word is the answer.',
      lab('Stop as early as you can, but so that the hidden word is “high”.'),
    ),
  ],
  275: [
    hands(
      'Count what comes next',
      'A table with pairs of neighbors is already a small language model. Ask it which words followed “rain”, and how often.',
      sql(
        `SELECT next,
       COUNT(*) AS times,
       -- the share of all the words that came after it
       100 * COUNT(*) / SUM(COUNT(*)) OVER () AS percent
FROM pairs
WHERE word = 'rain' -- try 'the'
GROUP BY next
ORDER BY times DESC;`,
        'Ask about `the` instead.',
        "WHERE word = 'rain' ~> WHERE word = 'the'",
        'sky',
        'pairs(word, next): rain, falls; rain, falls; the, sky; rain, stops; the, rain; rain, falls; the, sky; rain, falls; the, sun; rain, again',
      ),
    ),
    hands(
      'Teach it with more examples',
      'The model only knows what it has counted. Feed it more sentences with “rain falls” and see how far the chance goes up.',
      lab('Use as few new examples as possible to get to 80%.'),
    ),
  ],
  276: [
    hands(
      'One word settles it',
      '“Bank” can be two things. Each clue in the sentence adds points to one of them, and most words add nothing.',
      js(
        `const clues = {
  loan: { money: 3 },
  account: { money: 3 },
  boat: { river: 3 },
  mud: { river: 2 },
}
const prompt = 'the boat reached the bank' // try the loan

const points = { money: 1, river: 1 }
for (const word of prompt.split(' ')) {
  // Most words aren't a clue at all.
  for (const [meaning, p] of Object.entries(clues[word] ?? {})) {
    points[meaning] += p
    console.log(word, 'points to', meaning)
  }
}
chart(points, 'What does bank mean here?')
console.log('bank means', points.money > points.river ? 'money' : 'river')`,
        'Write `the loan from the bank` instead.',
        "'the boat reached the bank' ~> 'the loan from the bank'",
        'bank means money',
      ),
    ),
    hands(
      'The clue is too far away',
      'A model with a short view has lost the beginning of the sentence by the time it gets to “bank”. A longer view brings it back.',
      python(
        `text = "she got a loan and after a long walk she left the bank"
view = 3  # how many words it can look back, try 12

words = text.split()
seen = words[max(0, len(words) - 1 - view):-1]
print("it can see:", *seen)

# Without the clue, it has to guess.
print("bank means", "money" if "loan" in seen else "... no idea")`,
        'Let it look further back: set `view` to `12`.',
        'view = 3 ~> view = 12',
        'bank means money',
      ),
    ),
  ],
  277: [
    hands(
      'Ten good guesses in a row',
      'Getting one word right is easy enough. A sentence needs all of them right, so the chances are multiplied, one after another.',
      python(
        `chance = 0.5  # for each single word, try 0.9

path = []
total = 1
for word in range(10):
    total = total * chance  # this one has to be right as well
    path.append(round(100 * total, 1))

chart(path, "Chance of the exact sentence in percent")
print("after ten words:", path[-1], "%")`,
        'Try a much better model with `0.9`.',
        'chance = 0.5 ~> chance = 0.9',
        'after ten words: 34.9 %',
      ),
    ),
    hands(
      'How long until it’s unlikely?',
      'Every step halves what’s left. It doesn’t take many of them until a perfectly normal sentence looks rare.',
      lab('Find the first length where the chance drops below 10%.'),
    ),
  ],
  278: [
    hands(
      'Write until you say stop',
      'The model only ever adds one word. Then the longer text goes back in, and the model reads it again. This tiny model looks at the last word alone, but the loop is the same one that large models use.',
      python(
        `next_word = {"once": "upon", "upon": "a", "a": "time",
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
        'max_words = 4  ~> max_words = 20',
        '(the model is done)',
      ),
    ),
    hands(
      'It reads everything again',
      'The loop puts the whole text into the model for every new word, including the words it has just written. Look how that adds up.',
      js(
        `const prompt = 20
const reply = 10 // try 100

let read = 0
for (let written = 0; written < reply; written++) {
  // The question, plus everything it wrote so far
  read += prompt + written
}
console.log('words written:', reply)
console.log('words read:', read)`,
        'Ask for a longer reply of `100` words.',
        'const reply = 10 ~> const reply = 100',
        'words read: 6950',
      ),
    ),
  ],
  279: [
    hands(
      'In the head or in the chat?',
      'Some answers come from training. Others only work because you’ve just said them. Close the chat, and the second kind is gone.',
      python(
        `learned = {"capital of France": "Paris"}  # fixed after training
chat = []  # try ["my dog is Rex"]

def answer(topic):
    for line in chat:  # what it can read right now
        if topic in line:
            return line
    return learned.get(topic, "I don't know")

print("capital of France:", answer("capital of France"))
print("my dog:", answer("my dog"))`,
        'Tell it about your dog: put `"my dog is Rex"` into the chat.',
        'chat = [] ~> chat = ["my dog is Rex"]',
        'my dog: my dog is Rex',
      ),
    ),
    hands(
      'Chatting doesn’t change it',
      'Three messages go through the same two weights. Reading them leaves the weights alone. Only training changes them.',
      python(
        `weights = [0.5, -1.0]
training = False  # try True
before = list(weights)

for message in [[1, 2], [3, 1], [2, 2]]:
    answer = weights[0] * message[0] + weights[1] * message[1]
    print(message, "->", round(answer, 1))
    if training:
        weights[0] += 0.1  # a tiny correction that stays

print("before:", before)
print("after: ", [round(w, 1) for w in weights])`,
        'Turn on `training` and compare the last two lines.',
        'training = False ~> training = True',
        'after:  [0.8, -1.0]',
      ),
    ),
  ],
  280: [
    hands(
      'From text to text in four steps',
      'Words become numbers, numbers become scores, and the best score becomes a word again. That’s the whole trip for one word.',
      python(
        `words = ["the", "cat", "sat", "down"]
network = {"the": [0, 3, 1, 0], "cat": [0, 0, 4, 1],
           "sat": [1, 0, 0, 5]}  # a tiny stand-in
text = "the cat"  # try "the cat sat"

ids = [words.index(w) for w in text.split()]
print("1. ids:", ids)
scores = network[words[ids[-1]]]  # one score for each word
print("2. scores:", scores)
best = scores.index(max(scores))
print("3. best id:", best)
print("4. next word:", words[best])`,
        'Send one more word: `"the cat sat"`.',
        'text = "the cat" ~> text = "the cat sat"',
        '4. next word: down',
      ),
    ),
    hands(
      'Number the words differently',
      'The numbers are only names. Give every word another one, and the model’s answer is still the same word.',
      js(
        `const words = ['the', 'cat', 'sat', 'down'] // try another order
const follow = { the: 'cat', cat: 'sat', sat: 'down' }

const text = ['the', 'cat']
const ids = text.map((w) => words.indexOf(w))
const next = words.indexOf(follow[words[ids.at(-1)]])

// The network only ever sees the numbers.
console.log('ids in:', ids.join(' '))
console.log('id out:', next)
console.log('next word:', words[next])`,
        "Turn the list around: `['down', 'sat', 'cat', 'the']`.",
        "['the', 'cat', 'sat', 'down'] ~> ['down', 'sat', 'cat', 'the']",
        'ids in: 3 2',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
