import { hands, sim, type Page } from '../../read/model.ts'
import { js } from '../../run/model.ts'
import { web } from '../../ux/measure.ts'
import { online } from '../../net/web.ts'

// Somebody types on a pretend clock, so that the result is the same on every computer.
const typing = `const alarms = []
let clock = 0, count = 0
const setTimeout = (go, ms) => { alarms.push({ at: clock + ms, go, id: ++count }); return count }
const clearTimeout = (id) => { const i = alarms.findIndex((a) => a.id === id); if (i >= 0) alarms.splice(i, 1) }
const passTo = (time) => { for (;;) { const next = alarms.filter((a) => a.at <= time).sort((a, b) => a.at - b.at)[0]
  if (!next) break; clearTimeout(next.id); clock = next.at; next.go() } clock = time }
let asked = 0
const search = (text) => { asked++; console.log(clock + " ms: search for “" + text + "”") }
const typeLikeMina = (text, onType) => { let at = 0; [...text].forEach((letter, i) => { at += letter === " " ? 610 : i ? 140 : 0; passTo(at); onType(text.slice(0, i + 1)) }); passTo(at + 5000); console.log("searches: " + asked) }`
// A browser with one pair of hands, and a click at 120 milliseconds
const kitchen = `let clock = 0, waited
const work = (ms) => { clock += ms }
const lookUp = () => { if (waited === undefined && clock >= 120) waited = clock - 120 }
const breathe = async () => { lookUp(); clock += 1 }
const report = () => { lookUp(); console.log("photos done after", clock, "ms"); console.log("the click waited", waited, "ms") }`
// A pretend device with its own storage, and a page that can disappear
const device = `const shelf = {}
const storage = { setItem: (k, v) => { shelf[k] = String(v) }, getItem: (k) => shelf[k] ?? null, removeItem: (k) => { delete shelf[k] } }
let page = { text: "" }
const batteryDies = () => { page = { text: "" }; console.log("… the battery is empty …") }`

export default {
  1518: [
    hands(
      'Say it backward',
      'Each line says its letter at a time of its own. Set the times, press Step, and watch the notes move from one wall to the next.',
      sim(
        'nextup',
        {},
        'Choose the times so that the letters come out in exactly the opposite order: D, C, B, A.',
        'reversed=1',
      ),
    ),
    hands(
      'The dishes can wait, or can they?',
      'Four lines, and three different walls. Run it first and compare the order with the order in the code.',
      js(
        `console.log("1 set the table")

setTimeout(() => console.log("2 wash the pots"), 0)  // change this

Promise.resolve().then(() => console.log("3 pour the water"))

console.log("4 call everybody")`,
        'Get the pots done before the water. Replace `setTimeout(…, 0)` with `queueMicrotask(…)`.',
        'setTimeout(() => console.log("2 wash the pots"), 0) ~> queueMicrotask(() => console.log("2 wash the pots"))',
        '/4 call everybody\\n2 wash the pots\\n3 pour/',
      ),
      'Both are urgent notes now, and urgent notes are taken in the order in which they were written.',
    ),
  ],
  1519: [
    hands(
      'Throw the pie away, quietly',
      'A menu is open at the top of the page and closes on the next click. Press the trash and see who else feels addressed.',
      sim(
        'travel',
        {},
        'Press the trash so that the dish is gone, no recipe opens, and the open menu still closes.',
        'trash=1 deleted=1 opened=0 closed=1',
      ),
    ),
    hands(
      'The dish that came late',
      'Tap a dish to cross it off. Soup and bread react. The pie was added a moment later and doesn’t, because nobody has put a listener on it.',
      web(
        `<style> .done { text-decoration: line-through } </style>

<ul id="dishes"> <li>Soup</li> <li>Bread</li> </ul>

<script>
  const cross = (event) => event.target.classList.toggle("done")

  // try: dishes.onclick = cross
  document.querySelectorAll("li").forEach((li) => (li.onclick = cross))

  dishes.insertAdjacentHTML("beforeend", "<li>Pie</li>")
</script>`,
        'Let the list listen once for all of its dishes: `dishes.onclick = cross`.',
        'document.querySelectorAll("li").forEach((li) => (li.onclick = cross)) ~> dishes.onclick = cross',
        '3 of 3 dishes react',
        `const all = [...document.querySelectorAll('li')], ok = all.filter((li) => { li.click(); const hit = li.classList.contains('done'); if (hit) li.click(); return hit })
console.log(ok.length + ' of ' + all.length + ' dishes react to a tap')`,
      ),
    ),
  ],
  1520: [
    hands(
      'Six hundred photos and one click',
      'The blue pieces are work. In the small window, you can try the same thing on your own browser: keep it busy and tap the counter meanwhile.',
      sim(
        'pieces',
        {},
        'No click should ever wait more than 50 milliseconds, and the work should be done within 650.',
        'worst<=50 done<=650',
      ),
    ),
    hands(
      'Look up now and then',
      'A click comes in after 120 milliseconds. At the moment, the program does all 600 photos before it looks up for the first time.',
      js(
        `// Every photo takes one millisecond.
const portion = 600   // try 50

for (let done = 0; done < 600; done += portion) {
  work(portion)       // nobody hears a click in here
  await breathe()     // the browser looks up
}

report()`,
        'Work in portions of `50`. How long does the click have to wait now?',
        'const portion = 600 ~> const portion = 50',
        '/the click waited [1-4]?\\d ms/',
        kitchen,
      ),
      'Twelve breaths cost 12 milliseconds in all, and the click is answered 450 milliseconds sooner.',
    ),
  ],
  1521: [
    hands(
      'Mina looks for tomato soup',
      'The yellow marks are recorded keystrokes. Choose when a search goes out. Below, you can type something yourself and see your own rhythm.',
      sim(
        'pause',
        {},
        'Get by with two searches at most, and show the results no later than 300 milliseconds after the last letter.',
        'requests<=2 delay<=300',
      ),
    ),
    hands(
      'An alarm clock for a search field',
      'Every letter starts a timer and stops the one before it. But the timer rings after 0 milliseconds, so it never gets stopped in time.',
      js(
        `const pause = 0   // try 300
let timer

function onType(text) {
  clearTimeout(timer)   // forget the last clock
  timer = setTimeout(() => search(text), pause)
}

typeLikeMina("tomato soup", onType)`,
        'Give Mina `300` milliseconds of rest before the search starts.',
        'const pause = 0 ~> const pause = 300',
        '/searches: 2$/',
        typing,
      ),
      'Two searches in place of eleven, with a single number.',
    ),
  ],
  1522: [
    hands(
      'Teach a box to be a button',
      'Six people want to come. You can add everything the box is missing by hand, or take a shortcut. Try both on the small page: click, Tab, Enter, space bar.',
      sim('painted', {}, 'All six should get through, each in their own way.', 'able>=6'),
    ),
    hands(
      'Ben and the broken trackpad',
      'Ben only has a keyboard today. The box below is painted like a button, and Ben can’t get to it.',
      web(
        `<style>
  .join {
    display: inline-block; padding: 10px 18px;
    border: 2px solid black; border-radius: 10px;
    background: lightgreen; font: inherit;
  }
</style>

<!-- change div to button, in both places -->
<div class="join" onclick="this.append('!')">
  Count me in
</div>`,
        'Turn the `div` into a `button`. Then click next to it and press Tab.',
        `<div class="join" ~> <button class="join"
</div> ~> </button>`,
        'By keyboard: works',
        `const ok = $('.join').tabIndex >= 0
console.log('By mouse: works'); console.log('By keyboard: ' + (ok ? 'works' : 'no way in'))`,
      ),
      'It looks the same as before. All the rest came with the word.',
    ),
  ],
  1523: [
    hands(
      'Six orders at the door',
      'So far, only the browser checks anything. Tap the squares to give the server something to do, and see who still gets in.',
      sim(
        'doorcheck',
        {},
        'Keep all nonsense out of the list, without making honest people wait for a check that the browser could do.',
        'bad=0 slow=0',
      ),
    ),
    hands(
      'Minus five seats',
      'You’re the server now. The first order comes from the form. The second was written by hand, and it does something odd to the number of free seats.',
      online(
        `const order = async (name, seats) => {
  const answer = await fetch("/join", { method: "POST", body: JSON.stringify({ name, seats }) })
  console.log(answer.status, await answer.text(), "| free:", free)
}`,
        `let free = 8

server("table.example", 40, (ask) => {
  const { name, seats } = JSON.parse(ask.body)
  if (seats > free) return { status: 422, body: "Too many" }

  // try: if (seats < 1) return { status: 422, body: "At least 1" }

  free -= seats
  return { status: 201, body: name + " is on the list" }
})

await order("Noor", 2)
await order("Somebody", -5)`,
        'Add the missing check on the server. Eleven free seats at a table for eight can’t be right.',
        '// try: if (seats < 1) return ~> if (seats < 1) return',
        '422 At least 1 | free: 6',
      ),
    ),
  ],
  1524: [
    hands(
      'Five mishaps, 600 words',
      'Ada has been writing for 20 minutes. Decide where the draft is kept and how often. Then look at what each mishap would cost.',
      sim(
        'draft',
        {},
        'Lose 20 words at most over all five mishaps, and leave nothing behind for the next guest at the library.',
        'lost<=20 leak=0',
      ),
    ),
    hands(
      'Save it before the battery goes',
      'The page keeps the text in its own memory. When the power is gone, so is the page. The device has a small box that stays.',
      js(
        `function onPause(text) {
  page.text = text
  // try: storage.setItem("draft", text)
}

function openPage() {
  page.text = storage.getItem("draft") ?? ""
  console.log("in the form:", page.text || "(nothing)")
}

onPause("No nuts, please. And I’m bringing")
batteryDies()
openPage()`,
        'Put the text on the device after each pause as well.',
        '// try: storage.setItem("draft", text) ~> storage.setItem("draft", text)',
        'in the form: No nuts, please',
        device,
      ),
      'In a real browser, `storage` is called `localStorage`. The rest is the same.',
    ),
  ],
  1525: [
    hands(
      'Send in the six guests',
      'Set up the form, then let the guests come one by one. Two of the settings were meant well. See what they do.',
      sim('saturday', {}, 'Get all six onto the list, each of them once.', 'made>=6'),
    ),
    hands(
      'Two fields that notice nothing',
      'An address without an @ and a party of 80. The form would send both. The browser can check this by itself, if you tell it what the fields are for.',
      web(
        `<form>
  <label>Email<br>
    <!-- try type="email" -->
    <input id="mail" type="text" value="noor.mail.example" required>
  </label><br><br>
  <label>Seats<br>
    <!-- try adding max="8" -->
    <input id="seats" type="number" value="80" min="1">
  </label><br><br>
  <button>Count me in</button>
</form>`,
        'Say that the first field is an email, and that there are 8 seats at most.',
        `type="text" ~> type="email"
min="1"> ~> min="1" max="8">`,
        '2 of 2 mistakes',
        `const n = ['#mail', '#seats'].filter((s) => !$(s).checkValidity()).length
console.log('The form notices ' + n + ' of 2 mistakes')`,
      ),
      'Now press the button in the page. The message comes from your browser, in your language.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
