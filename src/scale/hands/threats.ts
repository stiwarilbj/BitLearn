import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1432: [
    hands(
      'Be the burglar',
      'Six ways in, and the burglar takes the cheapest one. The line shows what the data is worth.',
      sim(
        'burglar',
        {},
        'Make it not worth the trouble for data worth at least $8,000, and spend at most $1,400.',
        'loot>=8000 comes<=0 spent<=1400',
      ),
      'Codes by text message help a little. A security key closes two ways at once. Encryption never was the problem.',
    ),
    hands(
      'Find the cheapest way',
      'Here’s the tree as a program. Each way in has a price, and the program finds the lowest.',
      python(
        `ways = {
    "forgotten backup": 20,       # try 20000
    "leaked password": 4000,
    "clever mail": 12000,
    "bribe": 9000,
}
loot = 3000        # what the data brings

way = min(ways, key=ways.get)
print("cheapest way:", way, "for", ways[way])

if ways[way] < loot:
    print("They'll come this way.")
else:
    print("Not worth it.")`,
        'Lock the backup folder, so that it costs `20000`.',
        '"forgotten backup": 20,       # ~> "forgotten backup": 20000,    #',
        'Not worth it.',
      ),
      'Raise the bribe to a million, and nothing happens. Only the lowest number counts.',
    ),
  ],
  1433: [
    hands(
      'Walk around the house',
      'Eight doors, all open to the whole internet. For each one, decide who really needs it.',
      sim(
        'openings',
        {},
        'Bring the chance of a break-in to 10% a year or less, without locking out anyone who works there.',
        'year<=10 broken<=0',
      ),
      'Two doors had to stay open. The rest had been open for no reason at all.',
    ),
    hands(
      'Who’s listening here?',
      'This server shows which programs wait for visitors. An address of 0.0.0.0 means: from anywhere.',
      shell(
        `# Every program that is waiting at a door
cat doors.txt
# try: grep 0.0.0.0 doors.txt`,
        'Show only the doors that anybody can knock on. Use `grep 0.0.0.0 doors.txt`.',
        'cat doors.txt ~> grep 0.0.0.0 doors.txt',
        '/^(?![^]*127)[^]*postgres/',
        'doors.txt=0.0.0.0:443     shop\\n127.0.0.1:6379  cache\\n0.0.0.0:5432    postgres\\n127.0.0.1:9000  admin\\n0.0.0.0:8080    camera',
      ),
      'The database and the camera don’t belong on this list. On a real server, `ss -tln` shows it.',
    ),
  ],
  1434: [
    hands(
      'Write your own message',
      'First, use the form as intended. Then skip it, and see what the server believes.',
      sim(
        'border',
        {},
        'Send a message by hand with a price of $1 and fewer than one ticket, to a server that doesn’t fall for it.',
        'hand>=1 price<=1 amount<=0 wrong<=0',
      ),
      'Try the code as well. A form can’t know that somebody has used it before, but the server can.',
    ),
    hands(
      'The server knows better',
      'Three messages arrive. The first is honest. See what the program makes of the others.',
      js(
        `const prices = { Hamlet: 40, 'Swan Lake': 60 }
const trustPrice = true     // try false

function total({ show, tickets, price }) {
  if (!(show in prices)) return 'no such show'
  const each = trustPrice ? price : prices[show]
  return '$' + tickets * each
}
const messages = [
  { show: 'Hamlet', tickets: 2, price: 40 },
  { show: 'Hamlet', tickets: 2, price: 1 },
  { show: 'Macbeth', tickets: 1, price: 0 },
]
for (const m of messages) console.log(m.show, '->', total(m))`,
        'Stop trusting the price in the message.',
        'trustPrice = true ~> trustPrice = false',
        '/\\$80\\nHamlet -> \\$80/',
      ),
      'Now change `tickets` in the first message to -3. One check is still missing. Can you add it?',
    ),
  ],
  1435: [
    hands(
      'Clean up the key ring',
      'Everybody has every key. The numbers show when each one was last used. Take away what nobody needs.',
      sim(
        'keyring',
        {},
        'Get to 3 rooms per key ring on average, without locking anybody out, not even once a year.',
        'mean<=3 blocked<=0',
      ),
      'With 30 days, it looks even tidier. But somebody would be standing in front of a locked door in January.',
    ),
    hands(
      'One key per program',
      'The mail sender was broken into. The thief tries every room with its key.',
      python(
        `rooms = ["shows", "orders", "customers", "payments"]
keys = {
    "shop program": ["shows", "orders", "payments"],
    "mail sender": rooms,       # try ["customers"]
}
stolen = "mail sender"

for room in rooms:
    if room in keys[stolen]:
        print(room, "-> open")
    else:
        print(room, "-> locked")
print("rooms lost:", len(keys[stolen]))`,
        'Give the mail sender only the key for `customers`.',
        '"mail sender": rooms,       # ~> "mail sender": ["customers"],  #',
        'rooms lost: 1',
      ),
      'The break-in is the same in both cases. What it costs you was decided long before.',
    ),
  ],
  1436: [
    hands(
      'Stack the cheese',
      'Forty attempts come from the left, and every wall has holes. Red lines get through.',
      sim(
        'moat',
        {},
        'With at most three walls, let no more than 5 of 1,000 attempts through.',
        'walls<=3 through<=5',
      ),
      'Turn the shared password on again. Five walls are suddenly not much better than one.',
    ),
    hands(
      'Do the holes line up?',
      'The program sends 10,000 attempts at three walls that each stop 80%. First, all have the same weak spot.',
      python(
        `import random
random.seed(7)
same_password = True      # try False
through = 0

for attempt in range(10000):
    luck = random.random()
    walls = 0
    for wall in range(3):
        if not same_password:
            luck = random.random()     # a new try at each wall
        if luck < 0.20:
            walls += 1                 # found a hole
    if walls == 3:
        through += 1

print("got through:", through, "of 10000")`,
        'Give each wall its own password.',
        'same_password = True ~> same_password = False',
        '/got through: \\d\\d of/',
      ),
      'From 2,000 down to about 80, without making a single wall any stronger.',
    ),
  ],
  1437: [
    hands(
      'Pull the plug',
      'Decide for each thing if it falls open or shut. Then set the limit for orders, and pull the plug.',
      sim(
        'failsafe',
        {},
        'Pull the plug without any harm to people or the vault, and keep the cost of the hour at $6,400 or less.',
        'cut>=1 danger<=0 cost<=6400',
      ),
      'The best limit is neither zero nor everything. That’s true for a lot of checks.',
    ),
    hands(
      'Which way does this one fall?',
      'The server that knows everybody’s rights is down. Watch who becomes an administrator.',
      js(
        `const ifInDoubt = true      // try false

function rightsServer(name) {
  throw new Error('no answer')
}
function isAdmin(name) {
  let admin = ifInDoubt
  try {
    admin = rightsServer(name)
  } catch (problem) {
    console.log('rights server:', problem.message)
  }
  return admin
}
for (const name of ['Ana', 'a stranger']) {
  console.log(name, isAdmin(name) ? 'is let in' : 'must wait')
}`,
        'If in doubt, say no.',
        'ifInDoubt = true ~> ifInDoubt = false',
        'a stranger must wait',
      ),
      'One word decides it. Look for it in every place where your program asks somebody for permission.',
    ),
  ],
  1438: [
    hands(
      'Go through the drawing',
      'Five boxes and six questions. Choose a box, ask, and note the gaps. There are seven.',
      sim('stride', {}, 'Find at least five of the seven gaps.', 'gaps>=5'),
      'With practice, you’ll ask the right question first. Until then, just ask all six.',
    ),
    hands(
      'Let the list do the asking',
      'Forgetting a question is easy. A program that prints them all doesn’t forget any.',
      python(
        `questions = ["pretend", "change", "deny",
             "read along", "block", "climb"]
fine = {
    "sign-in": ["change", "deny", "read along", "climb"],
    "mail": ["change", "read along"],   # try adding "block"
}
open_questions = 0

for part, answered in fine.items():
    for question in questions:
        if question not in answered:
            print(part, "- can somebody", question + "?")
            open_questions += 1

print("still open:", open_questions)`,
        'You’ve checked that nobody can block the mail. Add `"block"` to its list.',
        '"mail": ["change", "read along"],   # ~> "mail": ["change", "read along", "block"],  #',
        'still open: 5',
      ),
      'The list isn’t clever, and that’s its strength. It asks the boring questions, too.',
    ),
  ],
  1439: [
    hands(
      'Protect the practice',
      'Each bar shows what a danger costs in an average year. Choose what the practice should do.',
      sim(
        'dentist',
        {},
        'Bring the expected damage below $5,000 a year, and spend at most $2,000.',
        'left<=5000 price<=2000',
      ),
      'The two most expensive offers bring the least here. For a bank, that would look different.',
    ),
    hands(
      'What comes first?',
      'How often, times how bad. The database puts the dangers in order.',
      sql(
        `-- What does each danger cost in an average year?
SELECT danger,
       damage AS per_year      -- try: damage / every_years
FROM dangers
ORDER BY per_year DESC;`,
        'Divide by how many years pass between two such days: `damage / every_years`.',
        'damage AS per_year ~> damage / every_years AS per_year',
        '/per_year\\nfiles locked[^]*password[^]*server/',
        'dangers(danger, damage, every_years): fire in the server room, 90000, 300; password given away, 27000, 3; files locked for ransom, 60000, 5; laptop on the train, 20000, 5; break-in at the server, 60000, 10',
      ),
      'The fire looked like the worst one, and it’s last now. It’s bad, but it’s rare.',
    ),
  ],
} as Record<number, [Page, Page]>
