import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, html } from '../../run/model.ts'
import { online } from '../web.ts'

export default {
  1305: [
    hands(
      'Sit at the next table',
      'You’re looking up a blood test. Choose whose eyes to look through, and see what’s readable. Then lock one thing after the other.',
      sim('cafe', {}, 'Keep even the name of the clinic from the café, without a VPN.', 'name=0 vpn=0'),
    ),
    hands(
      'Recognize a page by its weight',
      'The traffic is locked, and the listener can’t read a word of it. They only see how large each answer was. They visited the clinic once themselves and made a list.',
      python(
        `# The listener's own list, in bytes
pages = {
    "opening hours": 12400,
    "test: negative": 31200,
    "test: positive": 48100,
}

seen_on_the_line = [12400, 48100]

def weight(size):
    return size

for size in seen_on_the_line:
    # Which pages would weigh exactly this much?
    fits = [name for name, own in pages.items()
            if weight(own) == weight(size)]
    print(size, "bytes could be:", " or ".join(fits))`,
        'Fill every page up to the same size: let `weight` return `50000`.',
        'return size ~> return 50000',
        'opening hours or test: negative or test: positive',
      ),
    ),
  ],
  1306: [
    hands(
      'Stir a secret in public',
      'Ana and Ben each pick a secret. Everything in the middle is heard by everybody. Watch how both end up with the same color, and then make the numbers longer.',
      sim(
        'mixing',
        {},
        'Make a listener need more than 100 years to find the secret by trying.',
        'years>=100',
      ),
    ),
    hands(
      'The remainder trick',
      'These few lines protect nearly every page you open, only with much longer numbers. `pow(base, secret, prime)` takes a power and keeps the remainder.',
      python(
        `base, prime = 5, 23      # everybody knows these

ana, ben = 6, 15         # nobody else knows these
ana_sends = pow(base, ana, prime)
ben_sends = pow(base, ben, prime)
print("on the line:", ana_sends, "and", ben_sends)

# Each one mixes their own secret into what arrived.
print("Ana has", pow(ben_sends, ana, prime))
print("Ben has", pow(ana_sends, ben, prime))

# A listener has to try them all.
tries = 1
while pow(base, tries, prime) != ana_sends:
    tries += 1
print("found after", tries, "tries")`,
        'Use a longer number, `1000003` instead of 23, and let Ana pick `650000`.',
        'base, prime = 5, 23 ~> base, prime = 5, 1000003\nana, ben = 6, 15 ~> ana, ben = 650000, 15',
        '/found after \\d{5,} tries/',
      ),
    ),
  ],
  1307: [
    hands(
      'Make out a certificate',
      'Four addresses of a shop, and one certificate for all of them. Right now, every browser shows a warning. Read the reasons, and fix them one at a time.',
      sim(
        'cert',
        { paper: { life: 398 } },
        'Open all four without a warning, with at most three names on it.',
        'good=4 names<=3',
      ),
    ),
    hands(
      'Follow the signatures',
      'Your computer only knows a few roots. It climbs from signature to signature until it reaches one of them, or until there’s nobody left to ask.',
      python(
        `trusted = {"Old Root", "Harbor Root"}

# Who signed whose certificate, as sent by the server
signed_by = {
    "shop.example": "Quick CA 7",
    "Quick CA 7": "Old Root",
}

def check(name):
    print(name)
    while name not in trusted:
        if name not in signed_by:
            return "Warning: I don't know " + name
        name = signed_by[name]
        print("  signed by", name)
    return "Fine: I know " + name

print(check("shop.example"))`,
        'Forget to send the one in the middle: delete the line with `"Quick CA 7": "Old Root"`.',
        '    "Quick CA 7": "Old Root",\n ~> ',
        "Warning: I don't know Quick CA 7",
      ),
    ),
  ],
  1308: [
    hands(
      'Walk into the trap',
      'The link in the message led to a copy of your bank. Try four ways of logging in, once with a clear head and once in a hurry.',
      sim(
        'passkey',
        {},
        'Be on the copy and in a hurry, and still leave the thief with nothing.',
        'fake=1 hurry=1 thief=0',
      ),
    ),
    hands(
      'Sign it with the name',
      'The bank sends a random number, and the phone signs it together with the site it sees. The bank does the same math with the name it expects.',
      js(
        `// A signature: easy to make with the key, useless for anything else.
function sign(key, text) {
  let sum = 7
  for (const letter of key + text)
    sum = (sum * 31 + letter.charCodeAt(0)) % 999983
  return sum
}

const key = "only on your phone"
const challenge = "4711"
const siteYouSee = "mybank.example"

const answer = sign(key, challenge + siteYouSee)
const expected = sign(key, challenge + "mybank.example")

console.log("your phone sends", answer)
console.log("the bank expects", expected)
console.log(answer === expected ? "Welcome!" : "Refused")`,
        'Visit the copy: change `siteYouSee` to `"mybank-help.example"`.',
        'siteYouSee = "mybank.example" ~> siteYouSee = "mybank-help.example"',
        'Refused',
      ),
    ),
  ],
  1309: [
    hands(
      'Write the rules on a slip',
      'This cookie works, and it’s careless. Set its rules and see on which of seven occasions your browser shows it.',
      sim(
        'cookies',
        {},
        'Stay logged in after a restart and after a click on a link. Keep the cookie from open lines, strange pages, other machines and scripts.',
        'restart=1 link=1 embed=0 open=0 pay=0 script=0',
      ),
    ),
    hands(
      'Be the browser',
      'The shop greets new visitors with a number. Your little browser has to keep it and show it next time, or the shop meets you for the first time again and again.',
      online(
        `let last = 40
const visits = {}
server('shop.example', 30, (ask) => {
  const number = (ask.headers.cookie ?? '').split('=')[1]
  if (visits[number]) return 'Welcome back! Visit ' + ++visits[number]
  visits[++last] = 1
  return { status: 200, headers: { 'Set-Cookie': 'visitor=' + last }, body: 'Hello, stranger' }
})`,
        `let jar = ""

async function visit() {
  const answer = await fetch("https://shop.example/", {
    headers: jar ? { Cookie: jar } : {},
  })
  const slip = answer.headers.get("Set-Cookie")
  // Keep the slip for next time.
  if (slip) jar = slip
  console.log(await answer.text(), "| jar:", jar || "empty")
}

await visit()
await visit()
await visit()`,
        'Be a browser that forgets: change `jar = slip` to `jar = ""`.',
        'if (slip) jar = slip ~> if (slip) jar = ""',
        '/(Hello, stranger[^\\n]*\\n?){3}/',
      ),
    ),
  ],
  1310: [
    hands(
      'Open the fence a little',
      'Three pages would like to read from an API that knows your account. Choose what the API allows, and check who gets in.',
      sim(
        'origin',
        {},
        'With your login going along, let the shop read and keep the game out.',
        'shop=1 game=0 login=1',
      ),
    ),
    hands(
      'Is it the same place?',
      'Your browser compares the scheme, the host and the port, and nothing else. `new URL(…).origin` gives you just these three.',
      js(
        `const page = "https://shop.example/lamps/moon"

const others = [
  "https://shop.example/cart?step=2",
  "https://api.shop.example/prices",
  "http://shop.example/lamps/moon",
  "https://shop.example:8443/",
]

const mine = new URL(page).origin
console.log("My origin:", mine)

for (const address of others) {
  const theirs = new URL(address).origin
  // Only an exact match counts. "Nearly" is a stranger.
  console.log(mine === theirs ? "same    " : "stranger", address)
}`,
        'Move the page itself to `https://api.shop.example`. Who’s a friend now?',
        'page = "https://shop.example/lamps/moon" ~> page = "https://api.shop.example/lamps/moon"',
        'same     https://api.shop.example/prices',
      ),
    ),
  ],
  1311: [
    hands(
      'Post something nasty',
      'Nothing here can do harm, so be creative. Post a few comments or write your own, and see what the page makes of them. Then try the filter and the disguise.',
      sim(
        'guestbook',
        {},
        'Have a script among the comments, show each one exactly as it was typed, and let nothing run.',
        'code>=1 exact=1 stolen=0 runs=0',
      ),
    ),
    hands(
      'A comment with a button',
      'Somebody left a comment that brings its own button. Run the page and press it. Look at the price.',
      html(
        `<h3>Moon lamp, $<span id="price">39</span></h3>
<p id="entry"></p>
<script>
  // This is what a stranger typed into the form:
  const comment = 'Nice! <button onclick="price.innerText=0">Win</button>'

  // innerHTML reads the text as a part of your page.
  entry.innerHTML = comment

  const found = entry.querySelectorAll('button').length
  console.log('Buttons that came with the comment:', found)
</script>`,
        'Treat it as text: write `textContent` instead of `innerHTML` in the line that fills the entry.',
        'entry.innerHTML ~> entry.textContent',
        'came with the comment: 0',
      ),
    ),
  ],
  1312: [
    hands(
      'Protect computer 4',
      'Six things can go wrong with a login on a shared computer. Each protection stops some of them, and some cost honest people a lot of patience.',
      sim('fort', {}, 'Stop all six with a bother of 2 at most.', 'stopped=6 bother<=2'),
    ),
    hands(
      'The empty chair',
      'The program plays an afternoon at the library. After each click, the clock starts over. If it’s silent for too long, the account closes.',
      python(
        `limit = 30     # minutes of silence before we log out

afternoon = [
    (0, "Mia", "logs in"),
    (4, "Mia", "renews three books"),
    (26, "stranger", "sits down"),
]

last_click = None
for minute, person, action in afternoon:
    silent = 0 if last_click is None else minute - last_click
    if silent > limit:
        print(f"{minute:2} logged out after {silent} silent minutes")
        print(f"{minute:2} {person} finds the login page")
    elif person != "Mia":
        print(f"{minute:2} {person} is in Mia's account!")
    else:
        print(f"{minute:2} {person} {action}")
    last_click = minute`,
        'Shorten the limit to `5` minutes.',
        'limit = 30 ~> limit = 5',
        'stranger finds the login page',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
