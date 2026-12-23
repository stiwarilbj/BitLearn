import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  625: [
    hands(
      'Guess, and clean up if you’re wrong',
      'At an “if”, the processor doesn’t know yet how it goes on. It guesses and starts anyway. If the guess was wrong, it throws that work away.',
      python(
        `guess = "loop"
really = "loop"  # try "skip"

started = [guess + " 1", guess + " 2"]
print("already started:", started)

# Three ticks later, the answer is here.
if guess == really:
    print("right, just go on, thrown away: 0")
else:
    # None of it counted yet, so nothing is broken.
    print("wrong, thrown away:", len(started))
    print("start again at:", really + " 1")`,
        'Make it wrong: let `really` be `"skip"`.',
        'really = "loop" ~> really = "skip"',
        'thrown away: 2',
      ),
    ),
    hands(
      'Once more through the loop',
      'The jump leads back to the start of the loop. The processor guesses before it knows.',
      lab('Get the start of the loop fetched right away.'),
    ),
  ],
  626: [
    hands(
      'Back to the start, always',
      'The simplest rule: always say “back to the start”. For a loop, that’s right almost every time, except for the last round.',
      python(
        `rounds = 8  # try 2

# Jump back each time, only the last round goes on.
really = ["back"] * (rounds - 1) + ["on"]

right = 0
row = []
for answer in really:
    ok = answer == "back"  # the guess never changes
    right += ok
    row.append("green" if ok else "red")

grid([row], "Green is guessed right")
print("right:", round(100 * right / rounds), "%")`,
        'Make the loop shorter: `2` rounds.',
        'rounds = 8 ~> rounds = 2',
        'right: 50 %',
      ),
    ),
    hands(
      'A rule that always says no',
      'This one always guesses that it goes straight on. You decide how often the branch jumps first.',
      lab('Let it be right exactly three times.'),
    ),
  ],
  627: [
    hands(
      'The same as last time',
      'One bit remembers what happened last. That’s good for long runs, but every exception costs you two mistakes.',
      python(
        `really = "TTTNTTTN"  # T jumps, N goes on, try "TTTTTTTT"
last = "T"

mistakes, marks = 0, ""
for answer in really:
    wrong = answer != last
    mistakes += wrong
    marks += "x" if wrong else "."
    last = answer  # it changes its mind right away

print(really)
print(marks, "<- an x for each mistake")
print("mistakes:", mistakes)`,
        'Let it jump all the time: `"TTTTTTTT"`.',
        'really = "TTTNTTTN" ~> really = "TTTTTTTT"',
        'mistakes: 0',
      ),
    ),
    hands(
      'Fooled right after the exit',
      'The loop ended once, and then it starts over. What does the bit remember now?',
      lab('Find the first wrong guess right after the exit.'),
    ),
  ],
  628: [
    hands(
      'It takes two to change its mind',
      'The counter goes up for a jump and down for no jump. With one bit, a single surprise flips the guess, and that costs two mistakes per loop. A larger counter needs two surprises in a row.',
      python(
        `bits = 1  # try 2

highest = 2 ** bits - 1
counter = highest
loop = "JJJJn"          # jump four times, then leave
history = loop * 6

wrong = 0
for really in history:
    guess = "J" if counter > highest / 2 else "n"
    wrong += guess != really
    if really == "J":
        counter = min(highest, counter + 1)
    else:
        counter = max(0, counter - 1)

print("wrong:", wrong, "of", len(history))
print("one per loop" if wrong == 6 else "two per loop")`,
        'Use `2` bits.',
        'bits = 1  ~> bits = 2',
        'wrong: 6 of 30',
      ),
    ),
    hands(
      'One step to the edge',
      'Start at a strong yes. Every no moves it down by one step.',
      lab('Find the earliest moment at which the next guess is no.'),
    ),
  ],
  629: [
    hands(
      'There’s a rhythm to it',
      'Jump, on, jump, on. “The same as last time” is always wrong here. If you remember what follows what, you’re always right.',
      python(
        `really = "TN" * 8  # try "TTN" * 6

last, last_wrong = "T", 0
memory, history, pattern_wrong = {}, "TT", 0
for answer in really:
    last_wrong += answer != last
    last = answer
    # What came the last time after these two?
    guess = memory.get(history, "T")
    pattern_wrong += answer != guess
    memory[history] = answer
    history = history[1] + answer

print("like last time:", last_wrong, "wrong of", len(really))
print("pattern:", pattern_wrong, "wrong")`,
        'Try a longer rhythm: `"TTN" * 6`.',
        'really = "TN" * 8 ~> really = "TTN" * 6',
        'pattern: 1 wrong',
      ),
    ),
    hands(
      'Three rules, one branch',
      'All three watch the same branch. Compare how often each of them is right.',
      lab('Choose the rule that’s right exactly three times.'),
    ),
  ],
  630: [
    hands(
      'And where to?',
      '“It jumps” is only half of the guess. To go on right away, the processor also has to know where. So it remembers the last target.',
      python(
        `targets = [200, 200, 200, 200]  # try [200, 200, 340, 200]
notebook = {}
branch = 40  # the address of the jump

wrong = 0
for target in targets:
    guess = notebook.get(branch, "no idea")
    if guess != target:
        wrong += 1
    print("guess:", guess, " really:", target)
    notebook[branch] = target  # for the next time

# The first time, nobody can know.
print("wrong:", wrong)`,
        'Let the target change: `[200, 200, 340, 200]`.',
        'targets = [200, 200, 200, 200] ~> targets = [200, 200, 340, 200]',
        'wrong: 3',
      ),
    ),
    hands(
      'Look it up in the notebook',
      'The notebook has an entry for a few of the jumps. Each one has its own target.',
      lab('Find the jump that leads to address 3.'),
    ),
  ],
  631: [
    hands(
      'Cross out the wrong way',
      'The branch is decided, and the guess was wrong. Whatever came after it has to go. Whatever was before it stays.',
      python(
        `line = ["add", "if", "mul", "load", "sub"]
branch = 1  # position of the "if", try 4

stays = line[:branch + 1]
goes = line[branch + 1:]  # everything younger

grid([line, ["green"] * len(stays) + ["red"] * len(goes)],
     "Red has to go")
# Older ones have nothing to do with the mistake.
print("stay:", stays)
print("cross out:", len(goes), goes)`,
        'Put the branch at the end: `branch = 4`.',
        'branch = 1 ~> branch = 4',
        'cross out: 0',
      ),
    ),
    hands(
      'Nothing was final',
      'The wrong way has already calculated something. But as long as it’s only in the waiting list, the real registers don’t notice.',
      js(
        `const waitForBranch = true // try false
const registers = { a: 5 }
const waiting = []

// The guessed way already sets a to 99.
if (waitForBranch) waiting.push(['a', 99])
else registers.a = 99

const guessWasRight = false
if (guessWasRight) waiting.forEach(([name, n]) => (registers[name] = n))
else waiting.length = 0 // thrown away, and nobody saw it

const ok = registers.a === 5
console.log('a =', registers.a + (ok ? ', all good' : ", that's wrong"))`,
        'Write it down too early: set `waitForBranch` to `false`.',
        'const waitForBranch = true ~> const waitForBranch = false',
        "a = 99, that's wrong",
      ),
    ),
  ],
  632: [
    hands(
      'What does a wrong guess cost?',
      'Each wrong guess empties the assembly line. You can calculate what that means for the whole program.',
      python(
        `wrong = 10  # percent of the branches, try 2
instructions = 1_000_000
branches = instructions // 5
penalty = 15  # ticks to fill the line again

lost = branches * wrong // 100 * penalty
print("branches:", branches)
print("ticks lost:", lost)
# A few percent sound harmless, but they add up.
print("lost:", round(100 * lost / instructions), "% on top")`,
        'Guess wrong only `2` percent of the time.',
        'wrong = 10 ~> wrong = 2',
        'lost: 6 %',
      ),
    ),
    hands(
      'A budget of 120',
      'Without any mistakes, it takes a hundred ticks. Every wrong guess adds a few.',
      lab('Allow as many wrong guesses as fit into 120 ticks.'),
    ),
  ],
} as Record<number, [Page, Page]>
