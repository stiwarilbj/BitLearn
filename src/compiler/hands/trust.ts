import { hands, sim, type Page } from '../../read/model.ts'
import { js, minnow, python } from '../../run/model.ts'

export default {
  1800: [
    hands(
      'Let the dice do it',
      'In Minnow’s improvements, there are three mistakes that nobody has noticed. The dice write programs, and each one runs twice: as it is, and improved. Decide what may be in the programs, and roll.',
      sim(
        'dicehunt',
        {},
        'Find *all three* mistakes with no more than *2,000* programs.',
        'found=3 rolled<=2000',
      ),
    ),
    hands(
      'Two ways, one answer',
      'Both functions are supposed to halve a number. The dice throw 200 numbers at them, and the program reports the first one where they disagree.',
      python(
        `import random
random.seed(4)

def careful(n):
    return int(n / 2)
def quick(n):
    return n >> 1

lowest = 0           # try -50
for turn in range(1, 201):
    n = random.randint(lowest, 50)
    if careful(n) != quick(n):
        print("turn", turn, "- different for", n)
        print("careful:", careful(n), " quick:", quick(n))
        break
else:
    print("200 turns, and no difference")`,
        'So far, only positive numbers come. Let the dice start at -50.',
        'lowest = 0           # try -50 ~> lowest = -50',
        'different for -',
      ),
    ),
  ],
  1801: [
    hands(
      'Prune it',
      'These two results should be the same. The program has 12 lines, and most of them are innocent. Take some out and see whether it’s still wrong. If it is, they stay out.',
      sim(
        'smallcase',
        {},
        'Get down to *5* lines, with no more than *6* attempts.',
        'lines<=5 tries<=6',
      ),
    ),
    hands(
      'A program that shortens programs',
      'It knows nothing about the language. It takes out a piece, asks “still wrong?”, and puts it back if not. Then the pieces get smaller.',
      js(
        `let text = 'let a=7; let b=0-3; let c=a*2; show(b/2)'
let size = 1              // try 16: start with large pieces
let tries = 0
function stillWrong(shorter) {
  tries++
  return /0-3.*\\/2/.test(shorter)
}

for (; size >= 1; size = size / 2)
  for (let at = 0; at < text.length; ) {
    const shorter = text.slice(0, at) + text.slice(at + size)
    if (stillWrong(shorter)) text = shorter
    else at = at + size
  }
console.log(text)
console.log('tries:', tries)`,
        'Start with pieces of 16 letters. Is it done sooner?',
        'let size = 1              // try 16: start with large pieces ~> let size = 16',
        'tries: 28',
      ),
      'Here, “still wrong” only looks for the guilty part of the text. The real thing would compile it, and that takes a while. So each attempt counts.',
    ),
  ],
  1802: [
    hands(
      'Who has to do it again?',
      'Nine steps lead from the files to the finished, tested program. You change something. Decide how the build finds out what has to be done again, and how many helpers it has.',
      sim(
        'rebuildit',
        {},
        'A comment in *sizes*: *3* seconds. Something inside *lamp*: *21*. Everything new: *35*.',
        'comment<=3 inside<=21 full<=35',
      ),
    ),
    hands(
      'The same thing came out',
      'The file has a new date, and its text is different, too. But what counts for all the others is what comes *out* of it.',
      python(
        `def translate(lines):
    # comments leave no trace
    return [line.split("#")[0].strip() for line in lines]

before = ["light = 5   # beats", "dark = 2"]
after = ["light = 5   # beats of light", "dark = 2"]

print("other text?  ", before != after)
print("other result?", translate(before) != translate(after))
if translate(before) == translate(after):
    print("Nobody else has to do anything.")
else:
    print("Do it again: plan, main, link, tests")
# Try it: change the 5 in the line "after".`,
        'Now change something that really matters: let the light be on for 6 beats.',
        'after = ["light = 5 ~> after = ["light = 6',
        'Do it again',
      ),
    ),
  ],
  1803: [
    hands(
      'Minnow in your browser',
      'Your text is translated into real WebAssembly while you type. Below, you can see every single byte. Tap a line to see where it comes from.',
      sim(
        'bornagain',
        {},
        'Write a program with a *loop* that takes no more than *110* bytes.',
        'loop=1 size<=110',
      ),
    ),
    hands(
      'Forty-two bytes',
      'A whole program, written by hand, byte by byte. Your browser turns it into machine code and calls it. There’s one byte for the plus.',
      js(
        `const sign = 0x6a            // plus. Try 0x6c: times
const bytes = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0,          // I'm WebAssembly
  1, 7, 1, 96, 2, 127, 127, 1, 127,     // takes 2, gives 1
  3, 2, 1, 0,                           // one such function
  7, 8, 1, 4, 119, 111, 114, 107, 0, 0, // its name: work
  10, 9, 1, 7, 0, 32, 0, 32, 1, sign, 11,
])
const made = new WebAssembly.Module(bytes)
const { exports } = new WebAssembly.Instance(made)
console.log('bytes:', bytes.length)
console.log('work(6, 7) =', exports.work(6, 7))`,
        'Change a single byte, and the plus becomes a times.',
        'const sign = 0x6a            // plus. Try 0x6c: times ~> const sign = 0x6c',
        'work(6, 7) = 42',
      ),
    ),
  ],
  1804: [
    hands(
      'Five suggestions, one signature',
      'You’re the last one to sign. Five improvements for the same function are on the table, and some of them change what it says. Allow the good ones. For the others, find a number that proves it.',
      sim(
        'lastline',
        {},
        'Allow all *three* that are always right. Catch *both* of the others with a number, and leave them out.',
        'good=3 bad=0 caught=2',
      ),
    ),
    hands(
      'The last letter',
      'Three short, three long, three short: that’s the oldest call for help at sea. Below the light, you can see what the last desk has made of your text. One letter is still missing.',
      minnow(
        `fn letter(beats) {
  repeat 3 {
    flash(beats)
    dark(1)
  }
  dark(2)
}

letter(1)
letter(3)
// Try it: add letter(1) here`,
        'Finish the call: add the third letter.',
        '// Try it: add letter(1) here ~> letter(1)',
        '/light 3, dark 1, dark 2, light 1/',
        '@see machine cost',
      ),
      'And if you’d like something else than a call for help: it’s your lighthouse now. Write whatever you like.',
    ),
  ],
} as Record<number, [Page, Page]>
