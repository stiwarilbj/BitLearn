import { hands, sim, type Page } from '../../read/model.ts'
import { js } from '../../run/model.ts'
import { web } from '../../ux/measure.ts'
import { online } from '../../net/web.ts'

export default {
  1542: [
    hands(
      'A letter, a phone call and a next guest',
      'Ada writes for 18 minutes, makes a phone call and writes on. After the letter, Ada forgets to sign out. Ten minutes later, somebody else sits down at the computer.',
      sim(
        'midletter',
        {},
        'The letter should arrive without Ada having to sign in again, and the next guest shouldn’t be Ada.',
        'lost=0 prompts=0 stranger=0',
      ),
    ),
    hands(
      'Hold on to the letter',
      'The session ran out while Ada was writing. The server answers with 401. At the moment, the program gives up right there.',
      online(
        `let signedIn = false
const signIn = async () => { signedIn = true; console.log("(Ada types the password)") }
server("table.example", 60, (ask) => signedIn ? { status: 201, body: "Letter saved: " + ask.body } : { status: 401, body: "Who are you?" })`,
        `async function send(letter) {
  const answer = await fetch("/letters", { method: "POST", body: letter })

  if (answer.status === 401) {
    await signIn()
    // try: return send(letter)
  }
  return answer.status + " " + await answer.text()
}

console.log(await send("Dear Noor, …"))`,
        'After signing in, send the same letter once more.',
        '// try: return send(letter) ~> return send(letter)',
        '201 Letter saved: Dear Noor',
      ),
      'The letter was in the variable `letter` the whole time. It only had to be sent again.',
    ),
  ],
  1543: [
    hands(
      'Who may order a pie?',
      'Five requests reach your server. Two are yours, three come from the kitten page. Tap one to see what the server gets to see, and change the rules above.',
      sim(
        'kitten',
        {},
        'No order that you didn’t place. Still, your own form has to work, and so does the link from Ben’s mail.',
        'orders=0 works=2',
      ),
    ),
    hands(
      'Where does this order come from?',
      'With each form, the browser says which page it was sent from. A page can’t fake this line. The server gets it and doesn’t look at it.',
      online(
        `const order = async (page) => {
  const answer = await fetch("/order", { method: "POST", headers: { Origin: "https://" + page, Cookie: "session=81f3" }, body: "pie" })
  console.log(page.padEnd(16), answer.status, await answer.text())
}`,
        `server("table.example", 40, (ask) => {
  const { origin, cookie } = ask.headers
  if (cookie !== "session=81f3") return { status: 401 }

  // try: if (origin !== "https://table.example") return { status: 403 }

  return { status: 201, body: "Your pie is coming!" }
})

await order("table.example")     // your own form
await order("kittens.example")   // the hidden one`,
        'Refuse all orders that don’t come from a page of your own.',
        '// try: if (origin !== ~> if (origin !==',
        '/table.example +201 Your pie[^]*kittens.example +403/',
      ),
      'Both had the right cookie. Only the line `Origin` gives the second one away.',
    ),
  ],
  1544: [
    hands(
      'Pack it for the right place',
      'Type a comment or take one of the five. Below, you can see what the page looks like from the inside. For each place, choose how the text is packed.',
      sim(
        'fourplaces',
        {},
        'All five comments should stay plain, readable text in all four places.',
        'bad=0 odd=0',
      ),
    ),
    hands(
      'A tag in the guest book',
      'The comment is a harmless one, with a tag in it. The page takes it for an instruction.',
      web(
        `<p>Kim wrote:</p>
<blockquote id="entry"></blockquote>

<script>
  const comment = "I'll bring pie. <h1>LOTS of pie!</h1>"

  // change innerHTML to textContent
  document.querySelector("#entry").innerHTML = comment
</script>`,
        'Put the comment in as text: `textContent`.',
        '.innerHTML = comment ~> .textContent = comment',
        'New headlines: 0',
        `console.log('New headlines: ' + document.querySelectorAll('#entry h1').length)
console.log('People read: ' + $('#entry').textContent.slice(0, 60))`,
      ),
      'With `textContent`, the browser packs everything itself. Try to write a comment that still gets through.',
    ),
  ],
  1545: [
    hands(
      'A map moves in',
      'Somebody took over the company behind the map last night. The list shows what it can do in your page now. Red things in the window are within its reach.',
      sim(
        'houseguest',
        {},
        'Keep the map, but take away everything else that it could do.',
        'map=1 reach=0',
      ),
    ),
    hands(
      'The guest list for programs',
      'Before the browser runs a script, it looks at the policy of the page. Right now, the policy has a star in it: everybody’s welcome.',
      js(
        `// change "*" to "table.example", "maps.example"
const allowed = ["*"]

function mayRun(address) {
  const host = new URL(address).hostname
  return allowed.includes("*") || allowed.includes(host)
}

for (const address of [
  "https://table.example/app.js",
  "https://maps.example/map.js",
  "https://free-prizes.example/fun.js",
]) console.log(mayRun(address) ? "runs   " : "blocked", address)`,
        'Allow only your own address and the one of the map.',
        'const allowed = ["*"] ~> const allowed = ["table.example", "maps.example"]',
        'blocked https://free-prizes.example/fun.js',
      ),
      'In real life, this list is a single line that the server sends along: `Content-Security-Policy: script-src table.example maps.example`.',
    ),
  ],
  1546: [
    hands(
      'Open the drawers',
      'Above is the page, and it looks tidy. Below are the drawers that everybody can open with F12. Move what doesn’t belong there back to the server.',
      sim(
        'devtools',
        {},
        'Nothing in the drawers should be of use to a stranger, and the page still has to show everything.',
        'leaks=0 missing=0',
      ),
    ),
    hands(
      'What does the page really need?',
      'The page shows a name and a dish. The server sends the whole line from the database.',
      online(
        '',
        `const guests = [
  { name: "Noor", dish: "soup", phone: "555 0142", home: "Mill Lane 12" },
  { name: "Ben", dish: "bread", phone: "555 0199", home: "Hill Road 3" },
]

server("table.example", 40, () =>
  // try: guests.map(({ name, dish }) => ({ name, dish }))
  guests.map((guest) => guest)
)

const answer = await fetch("/dinners/7")
console.log(await answer.text())   // what everybody can read`,
        'Pick out the two fields that the page shows, and leave the rest at home.',
        '  guests.map((guest) => guest) ~>   guests.map(({ name, dish }) => ({ name, dish }))',
        '/^(?![^]*555)[^]*Noor[^]*bread/',
      ),
      'New columns in the database now stay at home as well, until somebody asks for them on purpose.',
    ),
  ],
  1547: [
    hands(
      'Five people at the till',
      'Decide when somebody gets a ticket. Then serve the five customers one by one, and compare the coin with the ticket.',
      sim(
        'paid',
        {},
        'Everybody who has paid gets exactly one ticket, and nobody else gets one.',
        'seen>=5 wrong=0',
      ),
    ),
    hands(
      'The seal of the bank',
      'Two letters have come in. One is from the bank. The other one was written by somebody who’d like to eat for free. `sign` works out the seal, with the secret that only you and the bank know.',
      js(
        `function receive(letter) {
  // try: if (sign(letter.text) !== letter.seal) return "not the bank"

  return "ticket for payment " + letter.text
}

console.log(receive(fromTheBank))
console.log(receive(fromSomebody))`,
        'Compare the seal with your own calculation before you hand out a ticket.',
        '// try: if (sign( ~> if (sign(',
        'ticket for payment 81\nnot the bank',
        `const secret = "only you and the bank"
const sign = (text) => { let h = 2166136261; for (const c of secret + text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(16) }
const fromTheBank = { text: "81", seal: sign("81") }
const fromSomebody = { text: "82", seal: "5f0c91ab" }`,
      ),
      'This `sign` is only a model. Real seals use HMAC with SHA-256, and every language has it built in.',
    ),
  ],
  1548: [
    hands(
      'Knock, before somebody else does',
      'There are five places to knock. Each tells you what happens, and adds a point to your list. You have 50 minutes for repairs. Afterward, knock again.',
      sim(
        'walkthrough',
        {},
        'Bring the risk down to 5% or less, in no more than 50 minutes.',
        'risk<=5 minutes<=50',
      ),
    ),
    hands(
      'Dinner for one dollar',
      'The form sends dishes, amounts and a total. Somebody has edited the total. You’re the server, and you have your own menu.',
      js(
        `const menu = { soup: 6, pie: 5 }          // in dollars

const order = {                          // from the browser
  lines: [["soup", 2], ["pie", 1]],
  total: 1,
}

function toPay(order) {
  let sum = 0
  for (const [dish, count] of order.lines) sum += menu[dish] * count
  return order.total   // change this to sum
}

console.log("to pay:", toPay(order), "dollars")`,
        'Trust your own sum, and not the total from the browser.',
        'return order.total  ~> return sum  ',
        'to pay: 17 dollars',
      ),
      'The browser may say what somebody wants to eat. What it costs is on your menu.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
