import { hands, sim, type Page } from '../../read/model.ts'
import { html, js, python } from '../../run/model.ts'

export default {
  3115: [
    hands(
      'May this tab read the bank?',
      'The bank is open in one tab. Change the address of the other one, piece by piece, and see what the browser allows.',
      sim('cyTabs', {}, 'Find a *different* page that may read the bank’s page.', 'other>=1'),
      'Three things have to be the same: how it begins, the name, and the port. Everything else doesn’t count. Even the bank’s own `www` is a stranger.',
    ),
    hands(
      'Your browser says no',
      'This isn’t a model. The small bank below is a page of its own inside this one, and your real browser keeps the two apart. First, the outer page tries to read it.',
      html(
        `<h3>Free games</h3>
<iframe id="bank" srcdoc="Balance: 4,711 euros
  <script>
    onmessage = (note) => note.source.postMessage('Hi! No numbers.', '*')
  </script>"></iframe>

<script>
  const how = 'read' // try 'ask'

  onmessage = (note) => console.log('The bank answers:', note.data)
  bank.onload = () => {
    const page = bank.contentWindow
    if (how === 'ask') return page.postMessage('Hi', '*')
    try {
      console.log('I can read:', page.document.body.innerText)
    } catch (error) {
      console.log('The browser says no:', error.name)
    }
  }
</script>`,
        'Don’t read. *Ask* the bank, and let it decide what to say.',
        `'read' // try 'ask' ~> 'ask'`,
        'The bank answers: Hi! No numbers.',
      ),
      'You can see the balance, but the page around it can’t. If two pages want to talk, one of them sends a note, and the other one has to listen. A real bank would also check who’s asking.',
    ),
  ],
  3116: [
    hands(
      'One text in four places',
      'The guest from room 12 writes four little entries. Your page puts each of them in four places. Choose what happens to the words at each place.',
      sim('cyPlaces', {}, 'Make all *sixteen* fields harmless.', 'runs<=0'),
      'There isn’t one way to clean a text. What matters is *where* it goes. Good libraries know the place and do the right thing on their own, as long as you don’t go around them.',
    ),
    hands(
      'The entry that changes your page',
      'Two entries in the guest book, and below them, the account for deposits. The second entry brings a broken picture. Your browser really runs what comes with it.',
      html(
        `<h3>Guest book</h3>
<div id="book"></div>
<p>Deposits to: <b id="account">MARABOU 4711</b></p>

<script>
  const entries = [
    'Such a lovely lake!',
    \`Hi! <img src="data:," onerror="account.textContent = 'ROOM 12'">\`,
  ]
  const clean = (text) => text // try text.replaceAll('<', '&lt;')

  for (const entry of entries)
    book.innerHTML += '<p>' + clean(entry) + '</p>'

  const check = () => console.log('Deposits go to', account.textContent)
  setTimeout(check, 300)
</script>`,
        'Turn each `<` into `&lt;`, so that it’s only a sign.',
        `=> text // try text.replaceAll('<', '&lt;') ~> => text.replaceAll('<', '&lt;')`,
        'Deposits go to MARABOU 4711',
      ),
      'Nobody broke into the server. The hotel’s own page delivered the script, so the browser treated it like one of the hotel’s. And it runs for *every* visitor who opens the guest book.',
    ),
  ],
  3117: [
    hands(
      'Write a policy',
      'The page needs its own file, a map, and two lines in the page itself. Room 12 tries three other things. Switch on what you need.',
      sim('cyPolicy', {}, 'Make everything *you* need work, and nothing else.', 'broken<=0 open<=0'),
      'The policy doesn’t repair the hole. It makes sure that a hole isn’t the end. That’s what it’s for: a second net below the first one.',
    ),
    hands(
      'The same hole, with a net',
      'The guest book still has its mistake. This time, the page brings a policy along, and your browser obeys it. At first, it allows too much.',
      html(
        `<meta http-equiv="Content-Security-Policy"
  content="script-src 'unsafe-inline'"><!-- try: 'nonce-r4Nd0m' -->

<p id="book"></p>
<p>Deposits to: <b id="account">MARABOU 4711</b></p>

<script nonce="r4Nd0m">
  addEventListener('securitypolicyviolation', (stop) =>
    console.log('Blocked:', stop.violatedDirective))

  // The mistake is still here:
  book.innerHTML =
    \`<img src="data:," onerror="account.textContent = 'ROOM 12'">\`

  const check = () => console.log('Deposits go to', account.textContent)
  setTimeout(check, 300)
</script>`,
        'Only let scripts through that know the *secret number*.',
        `script-src 'unsafe-inline'"><!-- try: 'nonce-r4Nd0m' --> ~> script-src 'nonce-r4Nd0m'">`,
        'Deposits go to MARABOU 4711',
      ),
      'The number is new each time the page is loaded, so nobody can write it into a guest book in advance. Your own script has it, and the one in the picture doesn’t.',
    ),
  ],
  3118: [
    hands(
      'Kittens with your cookie',
      'You’re logged in at the bank, and then you look at kittens. Two of these requests are really yours. The other three come from the kitten page.',
      sim('cyForge', {}, 'Lose *no* money, and don’t make anybody log in twice.', 'lost<=0 annoyed<=0'),
      'Since 2020, several browsers treat cookies as “Lax” if nobody says otherwise. That has closed most of these holes. But only if opening a link never changes anything.',
    ),
    hands(
      'The form nobody has seen',
      'The program plays the browser. It decides for each request whether the bank’s cookie comes along, and the bank pays if it does.',
      js(
        `const cookie = { name: 'ana', sameSite: 'None' } // try 'Lax'

const requests = [
  { from: 'bank.example', method: 'POST', text: 'Ana pays the rent' },
  { from: 'mail.example', method: 'GET', text: 'Ana opens her account' },
  { from: 'kittens.example', method: 'POST', text: 'hidden form, 500' },
]

for (const { from, method, text } of requests) {
  const ownPage = from === 'bank.example'
  const comesAlong = ownPage || cookie.sameSite === 'None' ||
    (cookie.sameSite === 'Lax' && method === 'GET')
  const answer = comesAlong ? 'done for ' + cookie.name : 'who are you?'
  console.log(from.padEnd(16), text, '->', answer)
}`,
        'Let the cookie stay at home when a *form* comes from another page.',
        `'None' } // try 'Lax' ~> 'Lax' }`,
        'hidden form, 500 -> who are you?',
      ),
      'The bank couldn’t see any difference: the right cookie, the right form, the right customer. Only the browser knows where a request begins. So let it help.',
    ),
  ],
  3119: [
    hands(
      'A button under a button',
      'You run the page with the kitten, and the bank’s page lies on top of it in a frame. Push it into place, and then make it invisible.',
      sim('cyLayers', {}, 'Make a visitor delete the account *without noticing*.', 'gone>=1'),
      'Now switch on the last button and try again. It’s a single line in the bank’s header, and the whole trick is over. No user has to be careful for that.',
    ),
    hands(
      'Am I in somebody else’s page?',
      'Here’s the real thing: a bank in a frame, faint like a ghost, over a harmless button. Click on “Pet the kitten” and read the output. Then protect the bank.',
      html(
        `<style>
  div { position: relative; height: 90px }
  iframe, button { position: absolute; left: 2em; top: 1em; width: 9em }
  iframe { opacity: 0.3; border: 0; height: 50px }
</style>
<div>
  <button>Pet the kitten</button>
  <iframe id="bank"></iframe>
</div>
<script>
  const protect = false // try true
  onmessage = (note) => console.log('Bank:', note.data)
  bank.srcdoc = \`<body style="margin: 0">
    <button style="width: 9em; height: 24px"
      onclick="parent.postMessage('gone!', '*')">Delete</button><script>
      if (\${protect} && self !== top) {
        document.body.textContent = ''
        parent.postMessage('I show nothing in a frame', '*')
      }</\` + 'script>'
</script>`,
        'Let the bank *protect* itself when it’s in a frame.',
        'false // try true ~> true',
        'Bank: I show nothing in a frame',
      ),
      'A real bank does this with a header, `frame-ancestors`, because a script could be stopped. The idea is the same: a page with important buttons decides who may show it.',
    ),
  ],
  3120: [
    hands(
      'How long a wristband lasts',
      'A guest uses the website ten times on one day. At 12:05, somebody copies the wristband. At 15:00, somebody else sits down at a computer that was left open. Set the two limits.',
      sim(
        'cyBand',
        {},
        'The copy works *4 hours* at most, the open computer not at all, and the guest logs in *4 times* or fewer.',
        'thief<=240 sits<=0 logins<=4',
      ),
      'One limit is for people who walk away, and the other one is for thieves who stay. For something like a payment, ask for the password again. Then a copied band isn’t worth much anyway.',
    ),
    hands(
      'The wristband from a stranger',
      'Somebody takes an empty wristband, number 815, and sends Ana a link that has it inside. Ana logs in. Who’s wearing what now?',
      python(
        `import random

bands = {815: None}          # wristband -> who it belongs to

def log_in(band, guest):
    # try: band = random.randint(1000, 9999)
    bands[band] = guest
    return band

ana_wears = log_in(815, "Ana")
print("Ana wears", "815" if ana_wears == 815 else "a new one")

# Meanwhile, the stranger still has number 815.
print("815 belongs to", bands[815])`,
        'Hand out a *new* band at every login.',
        '# try: band = random.randint(1000, 9999) ~> band = random.randint(1000, 9999)',
        '815 belongs to None',
      ),
      'This is called *session fixation*. The thief didn’t steal the band. The thief *brought* it, and waited until it was worth something. A new band for each login, and the old one is just plastic.',
    ),
  ],
  3121: [
    hands(
      'Clean the guest book',
      'Three honest entries and four from room 12. Yara wants bold text, Romy wants a link, and Lorenz wants a heart. Find rules that work for all of them.',
      sim(
        'cyClean',
        {},
        'All *three* honest entries look right, and no nasty one works.',
        'bad<=0 right>=3',
      ),
      'A list of forbidden things is never complete. A list of allowed things is, on the day you write it.',
    ),
    hands(
      'A cleaner for real pages',
      'Your browser takes the entry apart, without showing it, and the program walks through the pieces. First, it only throws out scripts.',
      html(
        `<p id="book"></p>
<p>Deposits to: <b id="account">MARABOU 4711</b></p>
<script>
  const keep = (tag) => tag !== 'SCRIPT' // try ['B', 'I'].includes(tag)

  const entry = \`What a <b>lovely</b> <i>lake</i>!
    <img src="data:," onerror="account.textContent = 'ROOM 12'">\`

  const draft = new DOMParser().parseFromString(entry, 'text/html')
  for (const part of draft.body.querySelectorAll('*')) {
    if (!keep(part.tagName)) part.remove()
  }
  book.append(...draft.body.childNodes)

  const check = () => console.log('Deposits go to', account.textContent)
  setTimeout(check, 300)
</script>`,
        'Keep *only* what you know: bold and italic.',
        `tag !== 'SCRIPT' // try ['B', 'I'].includes(tag) ~> ['B', 'I'].includes(tag)`,
        'Deposits go to MARABOU 4711',
      ),
      'This one still has gaps: a bold word could carry an `onclick`. For real pages, take a library that many people attack every day. Writing your own is a good exercise, and a bad idea.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
