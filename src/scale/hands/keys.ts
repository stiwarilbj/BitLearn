import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1456: [
    hands(
      'Hide the picture',
      'The left picture is yours, and the right one is what a thief sees. Every square is really scrambled.',
      sim(
        'penguin',
        {},
        'Send two pictures with the same key, without anyone recognizing either of them.',
        'two=1 seen=0',
      ),
      'The key and the method stayed the same all the time. Only the counting made the difference.',
    ),
    hands(
      'Look for what repeats',
      'This program scrambles a message in blocks of four letters. You don’t have to read it to notice something.',
      python(
        `from hashlib import sha256

def scramble(block, count, key="secret"):
    text = key + block             # add + str(count)
    return sha256(text.encode()).digest().hex()[:6]

message = "yes no  yes yes no  yes "
blocks = [message[i:i + 4] for i in range(0, len(message), 4)]

out = [scramble(b, i) for i, b in enumerate(blocks)]
print(out)
print("different blocks:", len(set(out)), "of", len(out))`,
        'Mix the counter in: change the line to `key + block + str(count)`.',
        'text = key + block             # add + str(count) ~> text = key + block + str(count)',
        'different blocks: 6 of 6',
      ),
      'Two kinds of answers, four yes and two no. Whoever sees that has read your vote without the key.',
    ),
  ],
  1457: [
    hands(
      'Be Kim',
      'You’re sending $40 to Kim, and Kim holds the message in between. Kim can’t read it, but Kim can change it.',
      sim(
        'sealed',
        {},
        'Let Kim change the message and send it twice, without Kim getting a single dollar too many.',
        'edited=1 twice=1 paid<=0 boxed=1',
      ),
      'Scrambling, sealing and numbering: three separate jobs. Turn one off, and see what comes back.',
    ),
    hands(
      'Make a seal and check it',
      'The seal is a fingerprint of the key and the message. Kim changes the amount on the way.',
      python(
        `import hmac
from hashlib import sha256

def seal(message, key):
    return hmac.new(key, message, sha256).digest().hex()[:12]

key = b"only you and the bank"
message = b"PAY 0040 TO KIM"
mark = seal(message, key)

message = b"PAY 9040 TO KIM"      # Kim was here
# mark = seal(message, b"kim's guess")

print("seal:", mark)
print("paid" if seal(message, key) == mark else "refused")`,
        'What if nobody had changed anything? Put a 0 back in place of the 9.',
        'message = b"PAY 9040 TO KIM"      # Kim was here ~> message = b"PAY 0040 TO KIM"',
        '/^paid$/',
      ),
      'Let Kim try to make a new seal, too: remove the `#`. Without the right key, it doesn’t fit.',
    ),
  ],
  1458: [
    hands(
      'Find a place for the key',
      'Four things can be stolen. Move the key, and see how much each thief can read.',
      sim(
        'vault',
        {},
        'With at least 40 TB of data, let no theft open everything, and be able to change the key within an hour.',
        'open<=0 hours<=1 tb>=40',
      ),
      'The scrambling was the same all the time. It was always about where the key was.',
    ),
    hands(
      'Lock the small keys',
      'Every customer has a small key, locked with the big one. The big one lives in the vault and never leaves it.',
      js(
        `const locked = { ana: vault.lock('k-ana'), ben: vault.lock('k-ben') }
const data = { ana: mix('3 Lake Road', 'k-ana'),
               ben: mix('19 Elm Street', 'k-ben') }

const read = name => {
  const small = vault.open(locked[name])   // written down
  return mix(data[name], small)
}

console.log('stored:', JSON.stringify(data.ana))
console.log('ana:', read('ana'))
// locked.ben = null             // Ben wants to be forgotten
console.log('ben:', locked.ben ? read('ben') : 'only noise left')
console.log('vault was asked', vault.asked, 'times')`,
        'Forget Ben: throw away the small key by removing the two slashes in front of `locked.ben`.',
        '// locked.ben = null ~> locked.ben = null',
        '/ben: only noise left\\nvault was asked 1 times/',
        `const mix = (t, k) => [...t].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ (k.charCodeAt(i % k.length) & 15))).join('')
const vault = { asked: 0, lock: k => mix(k, 'BIG'), open(k) { this.asked++; return mix(k, 'BIG') } }`,
      ),
      'Ben’s data is still there, in every backup. Without the key, nobody will ever read it again.',
    ),
  ],
  1459: [
    hands(
      'Take it back',
      'Someone saved a key with the second version. Move the time forward, and try to get it out of the world.',
      sim(
        'leaked',
        {},
        'Make sure that the key is of no use to anyone, ten minutes or more after it was published.',
        'works=0 minutes>=10',
      ),
      'Three of the four measures only made you feel better. One of them would have been enough on its own.',
    ),
    hands(
      'Search the project',
      'Four files, and one of them holds something that doesn’t belong there. Search for lines that look like a key.',
      shell(
        `# Which files are there?
ls

# Search all of them for the word "logo"
grep -n "logo" *
# Now search for "live_" instead`,
        'Real keys often start the same way. Search for `live_` in place of `logo`.',
        'grep -n "logo" * ~> grep -n "live_" *',
        '/pay\\.js:2:.*live_9f2c71/',
        `shop.js=show("logo.svg")\\nlist(shows)
pay.js=// TODO: remove later\\nkey = "live_9f2c71"\\ncharge(order, key)
style.css=.logo { width: 80px }
notes.txt=Ask Kim about the logo`,
      ),
      'Such a search takes a fraction of a second. Let it run before every save, and it stops you in time.',
    ),
  ],
  1460: [
    hands(
      'Thin out the strangers',
      'Six features, each from strangers or from you. Tap the first column to write one yourself.',
      sim(
        'supply',
        {},
        'Get down to 50 strangers or fewer within 45 days, leave encryption and the database to others, and pin the versions.',
        'people<=50 days<=45 risky<=0 pin=1',
      ),
      'What you write yourself, you also have to look after. That’s why the hard parts stay with those who do nothing else.',
    ),
    hands(
      'Is it in there somewhere?',
      'A gap has been found in the package “logger”. Your list only shows what you chose. This program looks deeper.',
      python(
        `uses = {
    "shop": ["mail", "search", "charts"],
    "mail": ["templates"],
    "search": ["index", "words"],
    "charts": ["colors"],
    "index": ["logger"],
    "templates": [], "words": [], "colors": [], "logger": [],
}

def find(package, wanted, path=()):
    path = path + (package,)
    if package == wanted:
        print(" -> ".join(path))
    for part in uses[package]:
        find(part, wanted, path)

find("shop", "colors")      # look for "logger"`,
        'Look for `logger`. By which way does it get into your shop?',
        'find("shop", "colors")      # look for "logger" ~> find("shop", "logger")',
        'shop -> search -> index -> logger',
      ),
      'You never chose it. It came along with the search. With a list like this, the question takes a second and not a week.',
    ),
  ],
  1461: [
    hands(
      'Guard the factory',
      'Four intruders, and each one gets in somewhere else. Try each one, then choose your guards.',
      sim('factory', {}, 'Catch all four, with no more than three measures.', 'caught>=4 used<=3'),
      'The virus scanner would have been the first thing on most lists. It didn’t catch any of them.',
    ),
    hands(
      'Compare two kitchens',
      'Two machines build the same program from the same code. One of them has a guest.',
      python(
        `from hashlib import sha256

code = ["open the shop", "sell tickets", "close the shop"]

def build(code, guest=None):
    lines = list(code)
    if guest:
        lines.insert(1, guest)     # not in the code!
    program = "\\n".join(lines)
    return sha256(program.encode()).digest().hex()[:10]

machine_a = build(code, guest="copy all orders")
machine_b = build(code)

print("A:", machine_a)
print("B:", machine_b)
print("same" if machine_a == machine_b else "SOMETHING IS WRONG")`,
        'Send the guest home: build on machine A without `guest`.',
        'machine_a = build(code, guest="copy all orders") ~> machine_a = build(code)',
        '/^same$/',
      ),
      'Neither of the two files looks suspicious. Only side by side do they tell you that something’s wrong.',
    ),
  ],
  1462: [
    hands(
      'Choose ten out of 400',
      'Every square is a gap in your system. Red ones will be used against you. In real life, they aren’t red.',
      sim('patchday', {}, 'Repair all six that matter, with time for just ten.', 'missed<=0 room<=10'),
      'Adding a third question made the list worse again. What’s important isn’t the same as what’s in danger.',
    ),
    hands(
      'Sort the list',
      'The list of gaps is a table. At the moment, it’s sorted by how terrible each one sounds.',
      sql(
        `SELECT program, score, attacked, outside
FROM gaps
ORDER BY score DESC      -- try attacked + outside DESC
LIMIT 3`,
        'Sort by what matters: `attacked + outside DESC, score DESC`.',
        'ORDER BY score DESC      -- try attacked + outside DESC ~> ORDER BY attacked + outside DESC, score DESC',
        '/outside\\nweb server[^\\n]*\\nmail gateway/',
        'gaps(program, score, attacked, outside): printer tool, 9.9, 0, 0; old test server, 9.8, 0, 0; report maker, 9.6, 0, 1; web server, 7.5, 1, 1; mail gateway, 6.8, 1, 1; chart library, 8.1, 0, 0; phone system, 7.9, 1, 0',
      ),
      'The two most urgent gaps weren’t even among the top three. Their scores looked harmless.',
    ),
  ],
  1463: [
    hands(
      'Put the evening in order',
      'Six tasks, and the thief is working while you are. Move them up and down.',
      sim(
        'leaknight',
        {},
        'Get the thief’s key canceled within 10 minutes, without a minute of downtime, and pay less than $200.',
        'bill<=200 down<=0 data<=10',
      ),
      'Nobody worked any faster. The same six tasks, in a different order, cost a fraction.',
    ),
    hands(
      'What did the thief do?',
      'The log knows everything the key was used for. Your shop only uses it from one address.',
      sql(
        `SELECT time, address, action
FROM log
WHERE key = 'live_9f'
-- AND address <> '10.0.0.5'
ORDER BY time`,
        'Leave out your own shop: remove the two dashes in front of `AND`.',
        "-- AND address <> '10.0.0.5' ~> AND address <> '10.0.0.5'",
        '/action(?![^]*charge)[^]*backup-service/',
        `log(time, key, address, action): 13:41, live_9f, 10.0.0.5, charge; 13:52, live_9f, 10.0.0.5, charge; 13:57, live_9f, 203.0.113.9, list rights; 13:58, live_9f, 10.0.0.5, charge; 13:59, live_9f, 203.0.113.9, create user backup-service; 14:00, live_9f, 203.0.113.9, start 40 servers; 14:01, other, 10.0.0.8, read shows; 14:03, live_9f, 203.0.113.9, open orders`,
      ),
      'Two servers more or less, you’d have found. The new user at 13:59, probably not. And someone has opened the orders.',
    ),
  ],
} as Record<number, [Page, Page]>
