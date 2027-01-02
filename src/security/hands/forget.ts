import { hands, sim, type Page } from '../../read/model.ts'
import { hall, js, python } from '../../run/model.ts'

export default {
  3150: [
    hands(
      'A shorter form',
      'This is the form at the front desk, and the Marabou keeps it for ten years. Take out whatever nobody needs. Then decide when it’s thrown away.',
      sim(
        'cyLess',
        {},
        'Everything still *works*, and the damage is at most 2,400 points.',
        'works>=3 loot<=2400',
      ),
      'You didn’t encrypt anything, and you didn’t buy anything. You only asked “What for?” seven times. It’s the cheapest protection there is.',
    ),
    hands(
      'Each field needs a reason',
      'This program builds the form. Next to each field is what it’s used for. For some of them, nobody could say.',
      js(
        `const reasons = {
  name: 'the law wants it',
  email: 'for the confirmation',
  birthday: '',
  passportPhoto: '',
  allergies: 'for breakfast',
  reasonForTrip: '',
}

const keep = (reason) => true      // try: reason !== ''

const form = Object.keys(reasons).filter((field) => keep(reasons[field]))
console.log('We ask for:', form.join(', '))

const guests = 7300                // a year of guests
const stolen = guests * form.length
console.log('A thief gets', stolen.toLocaleString(), 'answers')`,
        'Only ask if there’s a *reason*.',
        "true      // try: reason !== '' ~> reason !== ''",
        'We ask for: name, email, allergies',
      ),
      'Some teams do exactly this. A field without a reason doesn’t get into the form, and the program refuses to start. Then nobody has to argue about it.',
    ),
  ],
  3151: [
    hands(
      'Ask a thousand people who may lie',
      '“Have you ever taken a towel?” Before each answer, a coin decides in secret: tell the truth, or say whatever a second coin says. 30% have really taken one.',
      sim(
        'cyCoin',
        {},
        'Be off by at most *3 points*, and a “yes” from Ben proves at most 60%.',
        'off<=3 sure<=60',
      ),
      'You know how many lies are in there, but not *which* ones. So you can subtract them from the sum, and never from a single person.',
    ),
    hands(
      'Take the coins out again',
      'A thousand guests have answered, and each of them tossed a coin first. Half of them told the truth. So what does the number of yeses really mean?',
      python(
        `import random
random.seed(12)

def answer(took_a_towel):
    if random.random() < 0.5:          # heads: the truth
        return took_a_towel
    return random.random() < 0.5       # tails: a second coin answers

guests = [random.random() < 0.3 for _ in range(1000)]
yes = sum(answer(guest) for guest in guests) / 1000

# A quarter of all answers is "yes" only because of the coins,
# and only half of the people told the truth.
worked_out = yes    # try: (yes - 0.25) / 0.5

print("Said yes:    ", round(100 * yes), "%")
print("Worked out:  ", round(100 * worked_out), "%")
print("The truth is:", round(100 * sum(guests) / 1000), "%")`,
        'Subtract the quarter that comes from the *coins*.',
        'yes    # try: (yes - 0.25) / 0.5 ~> (yes - 0.25) / 0.5',
        '/Worked out: +(2[6-9]|3[0-4]) %/',
      ),
      'If Ben said yes, it might’ve been the coin. Ben can say that in front of any judge, and nobody can prove otherwise, not even the person who wrote the program.',
    ),
  ],
  3152: [
    hands(
      'With Ben, without Ben',
      'A doctor asks the Marabou how many guests are ill. So does a spy, who already knows about eleven of them and only wants to find out about Ben.',
      sim(
        'cyNoise',
        {},
        'Off by at most *3*, and the spy’s right at most 65% of the time, even after ten questions.',
        'guess<=65 off<=3 asked>=10',
      ),
      'The noise has to be as large as what one single person can change. It doesn’t matter how many people are in the house. That’s why it works so well for large crowds.',
    ),
    hands(
      'How much may one person matter?',
      'The same question twice, once with Ben in the list and once without. The noise is a random number. The smaller epsilon is, the larger the noise.',
      python(
        `import random, math
random.seed(5)

epsilon = 50        # try 0.5

def noise():
    u = random.random() - 0.5
    return -math.log(1 - 2 * abs(u)) / epsilon * (1 if u > 0 else -1)

with_ben = [round(12 + noise()) for _ in range(8)]
without_ben = [round(11 + noise()) for _ in range(8)]

print("With Ben:   ", *with_ben)
print("Without Ben:", *without_ben)

overlap = set(with_ben) & set(without_ben)
print("Could be both:", *sorted(overlap) if overlap else ["nothing"])`,
        'Turn epsilon *down*, so that both lists look alike.',
        '50        # try 0.5 ~> 0.5',
        '/Could be both: \\d/',
      ),
      'The program is public, and so is epsilon. Nothing about it has to stay secret. Even somebody who knows everything about the method learns next to nothing about Ben.',
    ),
  ],
  3153: [
    hands(
      'The code in pieces',
      'The code of the safe is between 0 and 99. It’s cut into pieces and handed out. Two pieces have been stolen, and two people are ill. Can you still open it, and can the thieves?',
      sim(
        'cyPieces',
        {},
        'Two are stolen, two are ill, the safe *opens*, and the thieves know nothing.',
        'codes>=100 opens>=1 stolen>=2 ill>=2',
      ),
      'It’s an unusual kind of secret. With two of three pieces, you don’t know two thirds of the code. You know *nothing*. With the third one, you know everything.',
    ),
    hands(
      'A sum that nobody has seen',
      'Ana, Ben and Hedda want to know what they earn together, without telling each other. So each of them cuts their number into three random pieces and hands two of them out.',
      python(
        `import random
random.seed(3)
big = 1000000

def split(secret):
    a, b = random.randrange(big), random.randrange(big)
    return [a, b, (secret - a - b) % big]

wages = {"Ana": 2810, "Ben": 2640, "Hedda": 3890}

hidden = False     # try True
pieces = {name: split(wage) if hidden else [wage, 0, 0]
          for name, wage in wages.items()}

# Each person adds up the pieces that they got, and only says the sum.
sums = [sum(pieces[name][i] for name in wages) % big for i in range(3)]

print("Ana sees from Ben:  ", pieces["Ben"][0])
print("Ana sees from Hedda:", pieces["Hedda"][0])
print("All sums together:  ", sum(sums) % big)`,
        'Cut the numbers into *random* pieces.',
        'False     # try True ~> True',
        '/from Ben: +\\d{5,6}/',
      ),
      'The result is the same, 9,340, and nobody has said their wage out loud. But if Ana and Ben put their heads together, they know Hedda’s. Three people are a small crowd.',
    ),
  ],
  3154: [
    hands(
      'The cave with two ways in',
      'Left and right only meet at a door with a code. Somebody goes in, and you don’t see which way. Then you call out a side, and they have to come out there.',
      sim(
        'cyCave',
        {},
        'Catch *Ruben*, who’s pretending. Then be 99.9% sure about Ottilie.',
        'caught>=1 sure>=99.9',
      ),
      'You’re convinced now. But you can’t convince anybody else. If you’d filmed it, people could say that you’d agreed on the sides beforehand. So not even the proof gives anything away.',
    ),
    hands(
      'The same cave, made of numbers',
      'Ruben has to show a number that fits. If Ruben knows beforehand what’s going to be asked, a false one can be prepared. Ruben always bets on question 0.',
      python(
        `import random
random.seed(4)
p, q, g = 2039, 1019, 4          # small, so that you can read them

secret = 777                     # only Ottilie knows this
public = pow(g, secret, p)       # on Ottilie's door, for everybody

def doorman():
    return 0                     # try: return random.choice([0, 1])

caught = 0
for round_number in range(20):
    # Ruben doesn't know the secret and prepares for question 0.
    answer = random.randrange(q)
    first = pow(g, answer, p)
    question = doorman()
    if pow(g, answer, p) != first * pow(public, question, p) % p:
        caught += 1

print("Ruben was caught", caught, "times in 20 rounds.")`,
        'Ask a *random* question each time.',
        'return 0                     # try: return random.choice([0, 1]) ~> return random.choice([0, 1])',
        '/caught ([5-9]|1[0-5]) times/',
      ),
      'Ottilie, who knows the secret, can answer both questions. Whoever can do that *has* to know it. In real systems, there are so many possible questions that one round is enough.',
    ),
  ],
  3155: [
    hands(
      'The key that heals',
      'Ana and Ben write to each other. In the middle of it, a thief has Ana’s phone for one minute and copies the key. Which messages are lost?',
      sim(
        'cyRatchet',
        {},
        'The thief comes at message *5* or earlier, and can read at most four.',
        'read<=4 at<=5',
      ),
      'This is how the large messengers do it today, with a few more details. You don’t notice anything, and that’s the best part.',
    ),
    hands(
      'Throw the old key away',
      'After each message, the next key is made from the last one. A fingerprint only works in one direction. At message 3, somebody copies the key.',
      hall(
        `letters = ["I can't sleep", "I'm going to quit", "The code is 7734",
           "Breakfast at 9?"]
new_key_each_time = False    # try True

key = new_key()
sent, stolen = [], None
for number, words in enumerate(letters, 1):
    sent.append(send("Ana", "Ben", lock(words, key)))
    if number == 3:
        stolen = key
    if new_key_each_time:
        key = stretch(key, "next", 1)

# The thief goes back to the letters from before.
for number, box in enumerate(sent[:2], 1):
    words = unlock(box, stolen)
    if words:
        listener.says("reads old letter " + str(number) + ": " + words)
    else:
        listener.says("can’t open old letter " + str(number), True)`,
        'Make a *new* key after each message.',
        'False    # try True ~> True',
        'can’t open old letter 1',
      ),
      'The fourth letter would still be lost, because the thief can calculate forward, too. That’s what the fresh secret with each reply is for, the third choice in the simulator.',
    ),
  ],
  3156: [
    hands(
      'The hotel that forgets',
      'Six wishes, and at the moment, the Marabou keeps a full list for each of them. Tap on the right side to try another way.',
      sim(
        'cyForget',
        {},
        'All *six* wishes are granted, and a thief finds at most one point.',
        'works>=6 loot<=1',
      ),
      'You needed everything from this course for that: a signature, a proof, a little noise, a lock between two phones, and a trash can. What’s left is what the law wants.',
    ),
    hands(
      'Delete somebody from a tape in a salt mine',
      'The backup tapes lie far away, and nobody can change single lines on them. But if each guest has a key of their own, there’s a trick.',
      hall(
        `keys = {"Ana": new_key(), "Ben": new_key()}
tape = {name: lock(name + " stayed in room 7", keys[name]) for name in keys}

def forget(name, how="record"):    # try how="key"
    if how == "record":
        records.pop(name)
    else:
        records.pop(name)
        keys.pop(name)

records = dict(tape)
forget("Ana")

# A year later, somebody finds the tape and the keys.
for name in ["Ana", "Ben"]:
    key = keys.get(name)
    if key:
        say("Tape", "- " + unlock(tape[name], key))
    else:
        say("Tape", "+", name, "is only noise:", show(tape[name], 20))`,
        'Don’t delete the record. Throw away the *key*.',
        'how="record"):    # try how="key" ~> how="key"):',
        'Ana is only noise',
      ),
      'Large companies do it this way, because they’ve got copies in so many places that nobody can find them all. One small key is gone, and thousands of copies turn into noise.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
