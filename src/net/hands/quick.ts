import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, shell } from '../../run/model.ts'
import { online } from '../web.ts'

export default {
  1313: [
    hands(
      'Rearrange the waiting',
      'This page is slow on a phone. The bars show when each file is found and loaded, and the small screens show what people see. Change the order and the sizes.',
      sim(
        'waterfall',
        {},
        'On a phone, show the big picture within 2.5 seconds.',
        'picture<=2500 line=1',
      ),
    ),
    hands(
      'Side by side',
      'Three answers are needed for one page, and none of them depends on the others. The program still waits for each before it asks for the next.',
      online(
        `server('shop.example', 120, (ask) => ({ '/lamps': '12 lamps', '/news': 'Sale on Friday', '/cart': '1 moon lamp' })[ask.path])`,
        `async function get(path) {
  const answer = await fetch("https://shop.example" + path)
  return answer.text()
}

const paths = ["/lamps", "/news", "/cart"]
const together = false
let answers = []

if (together) {
  // All three questions leave at the same moment.
  answers = await Promise.all(paths.map(get))
} else {
  // Each question waits for the answer before it.
  for (const path of paths) answers.push(await get(path))
}

console.log(answers.join(" | "))
console.log("ready after", now(), "ms")`,
        'Let them leave together: set `together` to `true`.',
        'together = false ~> together = true',
        'ready after 120 ms',
      ),
    ),
  ],
  1314: [
    hands(
      'Keep the right things',
      'Eight visits in one week. On day three, the shop gets a new look. Tell the browser how long it may keep the page and its large style file.',
      sim(
        'cached',
        {},
        'Never show the old look, load the big file only twice, and ask 6 times at most.',
        'old=0 big=2 asks<=6',
      ),
    ),
    hands(
      'Is mine still good?',
      'The program is a tiny browser with a shelf for one picture. It loads the full picture each time, although the shop would happily answer with a single word.',
      online(
        `server('shop.example', 40, (ask) => {
  if (ask.headers['if-none-match'] === 'a41f') return { status: 304, headers: { ETag: 'a41f' } }
  return { status: 200, headers: { ETag: 'a41f' }, body: 'o'.repeat(48000) }
})`,
        `let shelf = { mark: "", picture: "" }

for (const day of ["Monday", "Tuesday", "Wednesday"]) {
  const answer = await fetch("https://shop.example/moon.jpg", {
    // Tell the shop which version we already have.
    headers: { "If-None-Match": "" },
  })
  const body = await answer.text()
  if (answer.status === 200) {
    shelf = { mark: answer.headers.get("ETag"), picture: body }
  }
  console.log(day, answer.status, "loaded", body.length, "bytes,",
    "shows", shelf.picture.length)
}`,
        'Send the mark along: write `shelf.mark` after `"If-None-Match":` in place of the empty quotes.',
        '"If-None-Match": "" ~> "If-None-Match": shelf.mark',
        'Wednesday 304 loaded 0 bytes, shows 48000',
      ),
    ),
  ],
  1315: [
    hands(
      'Open branches around the world',
      'The shop stands in Frankfurt, and its readers live in twelve cities. Tap a white square to put a copy there, and watch whose line gets shorter.',
      sim(
        'edges',
        {},
        'Let nobody wait longer than 300 ms, with only three copies.',
        'slowest<=300 copies<=3',
      ),
    ),
    hands(
      'Why does the corner keep asking?',
      'A machine in Sydney keeps copies, sorted by address. Five people want the same page. Only the links they followed look a little different.',
      python(
        `asked = [
    "/lamps?from=mail",
    "/lamps",
    "/lamps?from=search",
    "/lamps?color=red",
    "/lamps?from=friend",
]
shelf = set()
ignore = []          # parts of an address that change nothing

def label(address):
    path, _, rest = address.partition("?")
    parts = [p for p in rest.split("&")
             if p and p.split("=")[0] not in ignore]
    return path + ("?" + "&".join(parts) if parts else "")

for address in asked:
    name = label(address)
    print("own copy   " if name in shelf else "asks Europe", address)
    shelf.add(name)
print(len(shelf), "trips to Frankfurt")`,
        'Tell it that `from` doesn’t matter: `ignore = ["from"]`.',
        'ignore = [] ~> ignore = ["from"]',
        '2 trips to Frankfurt',
      ),
    ),
  ],
  1316: [
    hands(
      'Find the repeats',
      'Everything that’s been said before is colored. In the squeezed text, each colored part is only a short note that says where to copy from. Type your own text.',
      sim(
        'squeeze',
        {},
        'Write at least 60 signs that shrink to a quarter or less.',
        'before>=60 left<=25',
      ),
    ),
    hands(
      'Squeeze it yourself',
      'This is the simplest way to squeeze: count how often a sign repeats in a row. It works for a picture made of plain areas. For some data, it does the opposite.',
      python(
        `row = "WWWWWWWWWWBBBBWWWWWWWWWWWWBBWWWW"

def squeeze(text):
    out, start = "", 0
    for i in range(1, len(text) + 1):
        # A new sign begins here, or the text is over.
        if i == len(text) or text[i] != text[start]:
            out += str(i - start) + text[start]
            start = i
    return out

short = squeeze(row)
print(row)
print(short)
print(len(row), "signs became", len(short))`,
        'Squeeze a checkerboard: set `row` to `"WBWBWBWB"`.',
        'WWWWWWWWWWBBBBWWWWWWWWWWWWBBWWWW ~> WBWBWBWB',
        '8 signs became 16',
      ),
    ),
  ],
  1317: [
    hands(
      'Fill two walls',
      'Both walls load the same pictures over the same line. One asks for them one by one on six connections, the other asks for all at once. Change the pictures and see.',
      sim(
        'multiplex',
        {},
        'Find a page where the new way brings nothing: a difference of 5% at most.',
        'gain<=1.05',
      ),
    ),
    hands(
      'How many at a time?',
      'The program loads twelve pictures. A few helpers share the work: whoever is free takes the next one. How many helpers make sense?',
      online(
        `server('shop.example', 100, (ask) => 'picture ' + ask.path)`,
        `const helpers = 2
const waiting = Array.from({ length: 12 }, (_, i) => i + 1)

async function help(name) {
  let done = 0
  while (waiting.length > 0) {
    // Take the next picture off the list and fetch it.
    const picture = waiting.shift()
    await fetch("https://shop.example/" + picture + ".jpg")
    done++
  }
  console.log("Helper", name, "loaded", done)
}

const team = Array.from({ length: helpers }, (_, i) => help(i + 1))
await Promise.all(team)
console.log("All there after", now(), "ms")`,
        'Send `12` helpers.',
        'helpers = 2 ~> helpers = 12',
        'All there after 100 ms',
      ),
    ),
  ],
  1318: [
    hands(
      'Hear the news',
      'In half a minute, seven pieces of news arrive at the server. See when the phone learns of them, and how often it has to ask. Then break the line.',
      sim(
        'doorbell',
        {},
        'With the line breaking, miss nothing, wait 2 seconds at most, and ask no more than 5 times.',
        'drop=1 missed=0 wait<=2 asks<=5',
      ),
    ),
    hands(
      'Let the server take its time',
      'Pizza number 7 needs 9 seconds. The phone asks every 2 seconds. This server is patient, though: with `?wait=30`, it only answers once there’s something to say.',
      online(
        `const ready = 9000
server('pizza.example', 100, async (ask) => {
  const until = now() + 1000 * +(ask.query.get('wait') ?? 0)
  if (now() < ready && until >= ready) await sleep(ready - now())
  return now() >= ready ? 'ready' : 'still baking'
})`,
        `const address = "https://pizza.example/order/7"
let asked = 0
let answer = ""

while (answer !== "ready") {
  answer = await (await fetch(address)).text()
  asked++
  console.log((now() / 1000).toFixed(1) + " s:", answer)
  // No news? Then pause before asking again.
  if (answer !== "ready") await sleep(2000)
}

console.log("Asked", asked, "times")`,
        'Let the server wait: add `?wait=30` to the address.',
        'order/7" ~> order/7?wait=30"',
        '9.0 s: ready',
      ),
    ),
  ],
  1319: [
    hands(
      'Order in the dark',
      'You’re on a train and order books. Press Drive, and order whenever you like: before the tunnel, right at its mouth, and inside. The dots show what became of each one.',
      sim(
        'offline',
        {},
        'Order at the mouth of the tunnel and inside it. At the end of the ride, each order has arrived exactly once.',
        'mouth>=1 inside>=1 lost=0 twice=0 x>=100',
      ),
    ),
    hands(
      'A patient outbox',
      'The phone is in a tunnel for ten seconds. The program tries to send a note and pauses longer after each failure. Right now, it gives up too early.',
      online(
        `const light = 10000
server('notes.example', 50, () => now() < light ? undefined : 'saved')`,
        `const maxTries = 3
let pause = 1000
let sent = false

for (let attempt = 1; attempt <= maxTries && !sent; attempt++) {
  try {
    await fetch("https://notes.example/new", { method: "POST" })
    sent = true
  } catch {
    // Double the pause, so we don't drain the battery.
    console.log("try", attempt, "failed, wait", pause / 1000, "s")
    await sleep(pause)
    pause *= 2
  }
}

const at = (now() / 1000).toFixed(1) + " s"
console.log(sent ? "sent after " + at : "gave up after " + at)`,
        'Be more patient: allow `6` tries.',
        'maxTries = 3 ~> maxTries = 6',
        'sent after 15.3 s',
      ),
    ),
  ],
  1320: [
    hands(
      'From Sydney to Frankfurt',
      'Three moments with your shop: a first visit, an order, and a visit the next day. Move the visitor, and switch on what you’ve learned. Each step has its own effect.',
      sim(
        'journey',
        {},
        'From Sydney: the first visit under 350 ms and the second under 50, with only three improvements.',
        'first<=350 again<=50 count<=3 far>=200',
      ),
    ),
    hands(
      'Follow the click one last time',
      'You know every step now. The first command asks for the number, the second for the letter’s header, the third for the page. Then ask the shop for its shelf rules.',
      shell(
        `# 1. The name becomes a number
dig +short shop.example

# 2. The number answers, with a lock
curl -sI https://shop.example | head -n 1

# 3. The page itself
curl -s https://shop.example`,
        'How long may a browser keep the page? Ask for the header again and look for `cache` with `grep -i`.',
        '# 3. The page itself\\ncurl -s https://shop.example ~> # 3. May we keep it?\\ncurl -sI https://shop.example | grep -i cache',
        'no-cache',
        `@name shop.example A 203.0.113.10 300
@web https://shop.example/ 200 <h1>Lamps for every night</h1>
@head https://shop.example/ Cache-Control: no-cache`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
