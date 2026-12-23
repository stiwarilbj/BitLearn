import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  345: [
    hands(
      'It carries on with what it knows',
      'Before any lessons in answering, a question is just the beginning of a text. What usually follows a question on the web? More questions.',
      python(
        `lessons = 0  # examples of question and answer, try 1

web = ["What is the capital of France?",
       "What is the capital of Spain?", "What is the capital of Italy?"]
pairs = [("What is the capital of France?", "The capital is Paris.")]

def go_on(text):
    for question, answer in pairs[:lessons]:
        if question == text:
            return answer
    # It has only seen lists of questions.
    return web[web.index(text) + 1]

print("You:  ", web[0])
print("Model:", go_on(web[0]))`,
        'Show it one pair: set `lessons` to `1`.',
        'lessons = 0 ~> lessons = 1',
        'The capital is Paris.',
      ),
    ),
    hands(
      'Which page teaches it to answer?',
      'Three pages of training text. All of them are good English. Only one shows what to do when somebody asks.',
      lab('Pick the page that teaches it to answer and then stop.'),
    ),
  ],
  346: [
    hands(
      'Grade only the reply',
      'The question is in the text, too, but nobody wants the model to practice asking. A row of zeros and ones says which words count.',
      python(
        `words = ["what", "is", "2+2", "four", "<end>"]
losses = [5.0, 2.0, 4.0, 1.0, 1.0]
count = [0, 0, 0, 1, 1]  # try 1 everywhere

for word, loss, c in zip(words, losses, count):
    print(word, loss if c else "not graded")

# Only the graded words go into the average.
total = sum(l * c for l, c in zip(losses, count))
print("average:", total / sum(count))`,
        'Grade everything: fill the first three with `1`.',
        'count = [0, 0, 0, 1, 1] ~> count = [1, 1, 1, 1, 1]',
        'average: 2.6',
      ),
    ),
    hands(
      'It has to practice stopping',
      'The last word to grade is the end marker. Without it, the model never practices stopping.',
      js(
        `const words = ['2+2?', '<bot>', 'four', '<end>']
const count = [0, 0, 1, 0] // try 1 at the end

// It only gets good at what was graded.
const learned = words.filter((_, i) => count[i])
let said = 0
while (said < 6) {
  said++
  console.log('says: four')
  if (learned.includes('<end>')) break // it knows when to stop
}
if (said > 1) console.log('cut off after', said, 'words')
else console.log('it stopped after 1 word')`,
        'Grade the end marker: change the last `0` to `1`.',
        'const count = [0, 0, 1, 0] ~> const count = [0, 0, 1, 1]',
        'it stopped after 1 word',
      ),
    ),
  ],
  347: [
    hands(
      'It finds the rule by itself',
      'Nobody explains anything here. The program looks for a rule that fits all the examples, and then it uses it.',
      python(
        `examples = [("cat", "CAT"), ("dog", "DOG")]
# try [("cat", "tac"), ("dog", "god")]

rules = {
    "shout": lambda w: w.upper(),
    "backward": lambda w: "".join(reversed(w)),
    "add an s": lambda w: w + "s",
}
for name, rule in rules.items():
    # A rule has to fit every single example.
    if all(rule(a) == b for a, b in examples):
        print("the rule:", name)
        print("sun ->", rule("sun"))`,
        'Show other examples: `[("cat", "tac"), ("dog", "god")]`.',
        '[("cat", "CAT"), ("dog", "DOG")] ~> [("cat", "tac"), ("dog", "god")]',
        'nus',
      ),
    ),
    hands(
      'How many examples fit?',
      'Each example takes eight tokens. The task and the answer need their places, too.',
      lab('Fit in as many examples as you can.'),
    ),
  ],
  348: [
    hands(
      'Four numbers for every weight',
      'Training a weight needs more than the weight. There’s its gradient and two running averages, and all of them stay in memory.',
      python(
        `weights = 1.0  # billions
trained = 1.0  # which part of them, try 0.1
size = 4  # bytes for one number

memory = {
    "the weights": weights * size,
    "gradients": weights * trained * size,
    # The optimizer keeps two averages for each one.
    "averages": weights * trained * 2 * size,
}
chart(memory, "Gigabytes")
print("total:", round(sum(memory.values()), 1), "GB")`,
        'Train only a tenth: set `trained` to `0.1`.',
        'trained = 1.0 ~> trained = 0.1',
        'total: 5.2 GB',
      ),
    ),
    hands(
      'Freeze the lower blocks',
      'Frozen blocks still take up space, but they don’t need the extras. Train a few blocks and see what fits.',
      lab('Train as many blocks as possible and stay below 90 units.'),
    ),
  ],
  349: [
    hands(
      'Two thin tables',
      'The change to a big table is written as two thin ones, multiplied. They hold far fewer numbers than the big one.',
      python(
        `width = 8  # try 4096
rank = 1

big = width * width
thin = 2 * width * rank  # one tall table, one flat table
print("the full table:", big)
print("two thin ones: ", thin)

# The larger the model, the more you save.
print("part to train:", round(100 * thin / big, 3), "%")`,
        'Use a larger model: set `width` to `4096`.',
        'width = 8 ~> width = 4096',
        'part to train: 0.049 %',
      ),
    ),
    hands(
      'When thin isn’t thin anymore',
      'Raise the rank, and the two tables get thicker. At some point they hold as many numbers as the table they replace.',
      lab('Find the largest rank that still saves something.'),
    ),
  ],
  350: [
    hands(
      'The road and the side road',
      'The frozen table does its work as before. Next to it runs a small branch, and both results are added at the end.',
      python(
        `word = [2, 1]
frozen = [[1, 0], [0, 1]]
down = [1, 0]  # squeezes the word into one number
up = [1, 0]    # and spreads it out again
strength = 1  # try 3

base = [sum(f * w for f, w in zip(row, word)) for row in frozen]
small = down[0] * word[0] + down[1] * word[1]
branch = [strength * small * u for u in up]

print("frozen:  ", base)
print("branch:  ", branch)
# Turn the branch off, and you have the old model again.
print("together:", [b + s for b, s in zip(base, branch)])`,
        'Turn the branch up: set `strength` to `3`.',
        'strength = 1 ~> strength = 3',
        'together: [8, 1]',
      ),
    ),
    hands(
      'Turn it up',
      'The base result stays at the same place. The strength of the branch moves the final one along a line.',
      lab('Move the result to [3, 0].'),
    ),
  ],
  351: [
    hands(
      'Practice one thing, lose another',
      'Two skills use the same weight. Practicing code moves it to where code likes it, and that isn’t where writing likes it.',
      python(
        `code_share = 1.0  # the rest of the practice is writing, try 0.6
weight = 0.0
code_wants, writing_wants = 10.0, 0.0  # they pull in two directions

for step in range(60):
    pull = (code_share * (code_wants - weight)
            + (1 - code_share) * (writing_wants - weight))
    weight += 0.2 * pull

def skill(wanted):
    return round(100 - (wanted - weight) ** 2 / 2)

chart({"code": skill(code_wants), "writing": skill(writing_wants)})
print("code:", skill(code_wants), "writing:", skill(writing_wants))`,
        'Mix in writing: set `code_share` to `0.6`.',
        'code_share = 1.0 ~> code_share = 0.6',
        'writing: 82',
      ),
    ),
    hands(
      'A little of the old',
      'Mix some general examples into the training. The first few help a lot. Too many, and the new skill suffers.',
      lab('Find the smallest share that saves the writing and keeps code at 85% or more.'),
    ),
  ],
  352: [
    hands(
      'Try the lightest tool first',
      'Better instructions cost minutes. Training costs weeks. The program walks up the ladder and stops at the first step that works.',
      python(
        `problem = "format"  # try "facts", then "style"

ladder = [  # from cheap to expensive
    ("better prompt", ["unclear"]),
    ("a few examples", ["unclear", "format"]),
    ("look it up", ["facts"]),
    ("small adapter", ["format", "style"]),
    ("full training", ["format", "style", "language"]),
]
for tool, solves in ladder:
    works = problem in solves
    print("try", tool, "->", "works" if works else "no")
    if works:
        print("use:", tool)
        break  # no need to climb any higher`,
        'The facts are missing now: set `problem` to `"facts"`.',
        'problem = "format" ~> problem = "facts"',
        'use: look it up',
      ),
    ),
    hands(
      'Did it really help?',
      'Compare the old and the new model on examples that neither has practiced with. Otherwise, you only measure memory.',
      js(
        `const newCases = false // try true
const practiced = ['order 1', 'order 2', 'order 3', 'order 4']
const fresh = Array.from({ length: 10 }, (_, i) => 'order ' + (50 + i))

const old = (text) => /[02468]$/.test(text)
// The new one knows its homework, and has also learned something.
const tuned = (text) => practiced.includes(text) || !/[258]$/.test(text)

const test = newCases ? fresh : practiced
const score = (model) =>
  Math.round((100 * test.filter(model).length) / test.length) + '%'
console.log('test cases:', test.length)
console.log('old model:', score(old))
console.log('new model:', score(tuned))`,
        'Test on new cases: set `newCases` to `true`.',
        'const newCases = false ~> const newCases = true',
        'new model: 70%',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
