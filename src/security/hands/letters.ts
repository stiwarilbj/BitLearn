import { hands, sim, type Page } from '../../read/model.ts'
import { hall, js, python } from '../../run/model.ts'
import { aes } from './aes.ts'

export default {
  3101: [
    hands(
      'Turn the alphabet back',
      'Somebody moved all letters of a note by the same number. You could try 25 keys. Or you look at the mountains.',
      sim('cyShift', {}, 'Turn the alphabet back until you can *read* the note.', 'right>=1'),
      'You didn’t try 25 keys, did you? The counts showed you where the “e” had gone. They’d even help if the whole alphabet were mixed.',
    ),
    hands(
      'A thief who can only count',
      'The last part of this program has never seen the note. It only looks for the most common letter and bets that it was an “e.”',
      python(
        `note = "the key is under the green tree"  # try a sentence of your own
places = 19

def turn(text, places):
    return "".join(chr((ord(c) - 97 + places) % 26 + 97)
                   if c.isalpha() else c for c in text)

secret = turn(note, places)
print("In the hallway:", secret)

# From here on, the program only knows the secret.
counts = [(secret.count(c), c) for c in set(secret) if c != " "]
many, letter = max(counts)
guess = (ord(letter) - ord("e")) % 26
print(letter, "comes up", many, "times, so the key is", guess)
print("It says:", turn(secret, -guess))
print("Broken" if guess == places else "Fooled")`,
        'Write a note that *fools* the thief. Small letters only.',
        '"the key is under the green tree"  # try a sentence of your own ~> "anna has a banana and a papaya"',
        'Fooled',
      ),
      'Counting needs ordinary language, and enough of it. In 1969, Georges Perec published a novel without a single “e.” It would’ve given this thief a hard time, but only for a few minutes.',
    ),
  ],
  3102: [
    hands(
      'A key for every text',
      'Here’s a secret made with a one-time pad. Type what it *could* say, and the simulator finds the key for it.',
      sim('cyPad', {}, 'Find keys for *three* different texts.', 'fits>=3'),
      'Every guess worked, so none of them is worth anything. The only thing that got out is the length. If that matters, add a few empty characters at the end.',
    ),
    hands(
      'The right answer, and the other one',
      'Samir gets a secret, and can read it with the pad. Room 12 only has the secret, and makes up a pad that fits a guess.',
      hall(
        `answer = "yes, tonight"
pad = new_key(12)          # one random byte for each letter
secret = xor(answer, pad)

arrived = send("Henrike", "Samir", secret)
say("Samir", "+ With my pad, it says", text(xor(arrived, pad)))

# Room 12 has a theory, and makes the pad for it.
guess = "yes, tonight"     # try "no, tomorrow"
invented = xor(secret, guess)
say("Room 12", "With this pad, it says", text(xor(secret, invented)))
say("Room 12", "- And that fits every guess. So I know nothing.")`,
        'Let room 12 “prove” the *opposite*. The guess has to be 12 characters long.',
        '"yes, tonight"     # try "no, tomorrow" ~> "no, tomorrow"',
        'With this pad, it says “no, tomorrow”',
      ),
      'Both pads are just 12 random-looking bytes. Nobody can say which one is real. That’s why this cipher is safe against every computer that will ever be built.',
    ),
  ],
  3103: [
    hands(
      'Two letters, one pad',
      'Two letters were locked with the same pad. Take a word, push it along, and watch what the *other* letter would say there.',
      sim('cyTwice', {}, 'Read at least *30* of the letters.', 'known>=30'),
      'You’ve never touched the key. You only needed a few words that people use all the time. The Venona team did this for decades, with a pencil.',
    ),
    hands(
      'The counter that doesn’t count',
      'Each letter gets a number, so that the same key makes a new pad every time. There’s a tiny mistake in this program. The listener has already found it.',
      hall(
        `letters = [
    "Meet me at the boathouse at nine",
    "The silver is under the third bed",
    "Burn all of this when you are done",
]
key = new_key()
number = 0
for letter in letters:
    nonce = b"%012d" % number   # goes along in the open
    send("Hedda", "Anselm", scramble(letter, key, nonce))
    number += 0                 # try 1`,
        'Make sure that every letter gets its *own* number.',
        '+= 0                 # try 1 ~> += 1',
        'The listener knows: nothing',
      ),
      'One character, and nobody would’ve noticed. Everything worked: the letters arrived, and Anselm could read them. Mistakes like this don’t cause any trouble until somebody looks for them.',
    ),
  ],
  3104: [
    hands(
      'Codes from a clock',
      'The hotel makes its door codes with a formula. It starts with the second in which the computer was switched on. Check in a few times.',
      sim(
        'cyDice',
        {},
        'Get codes until room 12 knows the *next* one. Then change the dice.',
        'sure>=1',
      ),
      'The codes look random to you, and every test would agree. But only 86,400 different rows exist, and two codes are enough to tell which one it is.',
    ),
    hands(
      'All keys on one list',
      'This program makes a key from the number of the running program, as in 2008. Room 12 has made a list of all possible keys beforehand.',
      python(
        `program_number = 7301   # given by the system, at most 32768

chance = str(program_number)  # try: noise()
key = fingerprint(chance)
print("The key of the bakery:", key[:24] + "...")

# Room 12 tries all numbers that a program can have.
found = None
for number in range(1, 32769):
    if fingerprint(str(number)) == key:
        found = number
        break

if found:
    print("In the list! It was program number", found)
else:
    print("Not in the list, after", number, "tries")`,
        'Take the chance from the *system* instead.',
        'str(program_number)  # try: noise() ~> noise()',
        'Not in the list',
        `import hashlib, random
def fingerprint(x):
    return "".join("%02x" % b for b in hashlib.sha256(str(x).encode()).digest())
def noise():
    return random.getrandbits(30) * 2 ** 90 + random.getrandbits(30) * 2 ** 60 + random.getrandbits(30)`,
      ),
      'Both keys look the same: long, wild and impossible to guess. You can’t see bad chance in a key. You can only see it in the line that makes it.',
    ),
  ],
  3105: [
    hands(
      'Ten rounds of AES',
      'This is the real cipher, with two texts that differ in a single bit. Everything that’s different is red. Switch the two moves on, and play the film.',
      sim('cyStir', {}, 'Get *50 or more* different bits at the end.', 'bits>=50'),
      'The bytes alone stay alone, and the columns alone stay in their column. Only together do the moves carry the change everywhere. Each part is simple. What counts is that they work against each other.',
    ),
    hands(
      'How long would it take?',
      'Room 12 knows one text and what became of it, and tries keys until it fits. To keep this short, most of the key is already known.',
      js(
        `const unknownBits = 8 // try 12

const secretNumber = 2 ** unknownBits - 7
const box = lock('tea for room 214', secretNumber)
console.log('In the hallway:', box)

let tries = 0
let guess = 0
while (lock('tea for room 214', guess) !== box) {
  guess++
  tries++
}
console.log(unknownBits + ' unknown bits: found after', tries, 'tries')

// A machine that tries a billion keys per second:
const years = 2 ** 128 / 1e9 / (60 * 60 * 24 * 365)
const billions = Math.round(years / 1e9).toLocaleString()
console.log('128 unknown bits:', billions, 'billion years')`,
        'Make the key *four* bits longer. How much more work is it?',
        '8 // try 12 ~> 12',
        '12 unknown bits: found after 4089 tries',
        aes +
          `
const lock = (text, number) =>
  hex(aes(letters(text), [...letters('henrike').slice(0, 12), 0, 0, (number >> 8) & 255, number & 255]))
`,
      ),
      'Four more bits, and it’s sixteen times the work. For the hotel, they cost nothing at all. That’s the deal that cryptography is built on.',
    ),
  ],
  3106: [
    hands(
      'A bird that won’t go away',
      'Encrypt the picture in two ways. The cipher and the key are the same both times.',
      sim(
        'cyBird',
        {},
        'Encrypt it so that *no* block looks like another one.',
        'encrypted>=1 repeats<=0',
      ),
      'Nobody broke AES here. Somebody used it in the wrong way. That’s how it goes nearly every time when “the encryption was cracked.”',
    ),
    hands(
      'Who earns as much as Hedda?',
      'The salaries are encrypted with AES, and each one is a block of its own. Look at the output, without any key.',
      js(
        `const withNonce = false // try true

const staff = [['Hedda', 3100], ['Anselm', 2800], ['Ottilie', 3100],
  ['Ruben', 4200], ['Yara', 2800], ['Lorenz', 3100]]

const seen = {}
let number = 0
for (const [name, salary] of staff) {
  const box = withNonce ? lockWithNonce(salary, number++) : lock(salary)
  const twin = seen[box]
  console.log(name.padEnd(8), box.slice(0, 16), twin ? '= ' + twin : '')
  seen[box] = name
}
const pairs = staff.length - Object.keys(seen).length
console.log(pairs ? 'Room 12 sees who earns the same' : 'Nothing to see')`,
        'Let every entry get its *own* number.',
        'false // try true ~> true',
        'Nothing to see',
        aes +
          `
const secretKey = letters('the night porter')
const lock = (x) => hex(aes(letters(x), secretKey))
const lockWithNonce = (x, n) => hex(aes(letters('number ' + n), secretKey).map((b, i) => b ^ letters(x)[i]))
`,
      ),
      'Hedda knows her own salary. So she also knew what Ottilie and Lorenz get, and no key was needed for that. Repeated values are an open window.',
    ),
  ],
  3107: [
    hands(
      'Change what you can’t read',
      'An order for the bank is on its way through the hallway, and it’s encrypted. You can’t read it. But you know that the amount is in the bytes 5 to 7.',
      sim('cyFlip', {}, 'Let the bank pay *900 euros or more*. Then add a seal.', 'amount>=900'),
      'You never needed the key. Encryption alone keeps a secret, and that’s all it promises. Now switch the seal on, and see how far you get.',
    ),
    hands(
      'The same trick in the hallway',
      'The guest in room 12 flips one bit of each letter that goes to the bank. First, the letters are only scrambled.',
      hall(
        `close, open_it = scramble, unscramble  # try: lock, unlock

key = new_key()
order = "pay 100 euros to Ana"
arrived = send("Desk", "Bank", close(order, key))
result = open_it(arrived, key)

if result is None:
    say("Bank", "+ The seal is broken. I won’t pay anything.")
elif result == order:
    say("Bank", "+", result)
else:
    say("Bank", "- I’m happy to do that:", result)`,
        'Use the pair with the *seal* instead.',
        'scramble, unscramble  # try: lock, unlock ~> lock, unlock',
        'The seal is broken',
        `def in_the_hallway(who, to, message):
    # the first number of the amount: 12 bytes of nonce, and then "pay "
    return flip(message, 12 + 4, 8)
listener.hand = in_the_hallway`,
      ),
      'Both programs are equally long. The second pair just can’t be used wrong as easily. If a library gives you the choice, take the one with the seal.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
