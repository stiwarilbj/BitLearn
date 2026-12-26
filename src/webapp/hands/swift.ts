import { hands, sim, type Page } from '../../read/model.ts'
import { js } from '../../run/model.ts'
import { web } from '../../ux/measure.ts'
import { online } from '../../net/web.ts'

export default {
  1549: [
    hands(
      'Four pages, four kitchens',
      'Right now, everything is cooked in the browser. Move the time to see what people have in front of them after the tap, and choose a kitchen for each page.',
      sim(
        'cooked',
        {},
        'All four pages should be right and quick enough, with no more than 8,000 dishes a day for the server.',
        'wrong=0 late=0 work<=8000',
      ),
    ),
    hands(
      'What’s in the page before the program runs?',
      'This is the server. It sends a page and a program. `firstLook` shows what people can read while the program is still on its way.',
      js(
        `const dishes = ["Soup by Noor", "Bread by Ben", "Pie by Mina"]
const list = dishes.map((dish) => \`<li>\${dish}</li>\`).join("")

// change \${""} to \${list}
const page = \`
  <h1>Saturday</h1>
  <ul>\${""}</ul>
  <script src="app.js"></script>\`

console.log(firstLook(page))`,
        'Put the list into the page before it’s sent.',
        '<ul>${""}</ul> ~> <ul>${list}</ul>',
        'Saturday / Soup by Noor / Bread by Ben / Pie by Mina',
        `const firstLook = (page) => page.replace(/<script.*<\\/script>/g, "").replace(/<\\/(h1|li)>/g, " / ").replace(/<[^>]*>/g, "").replace(/\\s+/g, " ").replace(/ \\/ $/, "").trim()`,
      ),
      'The program can still take over later. But nobody has to wait for it to read three words.',
    ),
  ],
  1550: [
    hands(
      'Feel the three numbers',
      'Load the page and press the heart. Both happen in real time: your browser is really kept busy for as long as the slider says. Then get the page to feel good.',
      sim(
        'feeling',
        {},
        'All three numbers should be good. The work after a press can’t get any shorter than 250 ms.',
        'lcp<=2500 inp<=200 cls<=0.1',
      ),
    ),
    hands(
      'Ten visits, one number',
      'These are ten real waits in seconds, sorted. Is the page good enough? The average and the 75th percentile tell different stories.',
      js(
        `const waits = [0.8, 0.9, 1.1, 1.2, 1.4, 1.7, 2.9, 3.1, 3.3, 3.6]

const average = waits.reduce((sum, w) => sum + w, 0) / waits.length

// three out of four visits are at least this quick
const p75 = waits[Math.ceil(waits.length * 0.75) - 1]

const number = average   // change this to p75

console.log("LCP", number.toFixed(1), "s")
console.log(number <= 2.5 ? "good" : "needs work")`,
        'Judge the page by the 75th percentile, and see whether it still passes.',
        'const number = average  ~> const number = p75  ',
        'LCP 3.1 s\nneeds work',
      ),
      'On average, it’s 2.0 seconds. But for four in ten people, it’s nearly 3 or more, and they’re the ones on the bus.',
    ),
  ],
  1551: [
    hands(
      'Unpack the suitcase',
      'Each tile is a part of the program, and its size shows its weight. Tap one, read what it’s for, and decide where it goes.',
      sim(
        'suitcase',
        {},
        'Bring the start down to 100 kB or less, without anything missing that somebody needs.',
        'start<=100 broken=0',
      ),
    ),
    hands(
      'The map can wait',
      'The page loads two files at the start. Only one of them is needed for the first screen. With `() =>` in front, the line turns into a recipe that nobody has cooked yet.',
      js(
        `const app = load("app.js", 60)
const map = load("map.js", 140)   // try: () => load("map.js", 140)

firstScreen()

// a minute later, somebody taps "How do I get there?"
if (typeof map === "function") map()
console.log("The map is there.")`,
        'Load the map only when somebody asks for it.',
        'const map = load("map.js", 140)   // try: () => load("map.js", 140) ~> const map = () => load("map.js", 140)',
        '/First screen after 0.6 s with 60 kB[^]*map.js/',
        `let kb = 0
const load = (name, size) => { kb += size; console.log("loading " + name + ", " + size + " kB"); return name }
const firstScreen = () => console.log("First screen after " + (kb / 100).toFixed(1) + " s with " + kb + " kB")`,
      ),
      'In a real app, it’s `() => import("./map.js")`. The bundler then packs the map into a file of its own.',
    ),
  ],
  1552: [
    hands(
      'Cancel, not forty pies',
      'It takes 0.4 seconds from looking to pressing. Move the moment and see where your finger lands. The strip below shows all the moments at once.',
      sim(
        'holdstill',
        {},
        'At every moment, your finger should hit Cancel. And there shouldn’t be an empty hole on days without a notice.',
        'cls<=0.1 wrong=0 holes=0',
      ),
    ),
    hands(
      'Keep a seat for the photo',
      'The photo arrives late. The button below it is where it is, until then. The shape of the photo is known: 3 to 2.',
      web(
        `<style>
  .photo {
    width: 240px;
    background: moccasin;
    /* try: aspect-ratio: 3 / 2; */
  }
</style>

<h3>Pumpkin soup</h3>
<div class="photo"></div>
<button id="cancel">Cancel</button>`,
        'Tell the browser the shape of the photo before it’s there.',
        '/* try: aspect-ratio: 3 / 2; */ ~> aspect-ratio: 3 / 2;',
        'Cancel jumps by: 0 px',
        `const before = $('#cancel').getBoundingClientRect().top
$('.photo').innerHTML = '<div style="height:160px"></div>'
console.log('Cancel jumps by: ' + Math.round($('#cancel').getBoundingClientRect().top - before) + ' px')`,
      ),
      'With an `<img>`, the numbers in `width` and `height` do the same job.',
    ),
  ],
  1553: [
    hands(
      'Ten thousand real rows',
      'This list is real, and so is the time. Choose 10,000 rows and build them all. Then build only what can be seen, and scroll. The drawing shows what happens after a quick swipe.',
      sim(
        'longlist',
        {},
        'Show 10,000 rows with no more than 40 in the page, without a gap after a swipe. Then go to the end.',
        'rows>=10000 nodes<=40 gap=0 seen>=9990',
      ),
    ),
    hands(
      'Which rows can be seen?',
      'Somebody has scrolled down 64,000 pixels. Each row is 32 pixels tall, and the window has room for seven.',
      js(
        `const dishes = Array.from({ length: 10000 }, (_, i) => "Dish " + i)

const scrolled = 64000   // pixels from the top
const rowHeight = 32

const first = Math.floor(scrolled / rowHeight)
const rows = dishes.slice(0)   // change to (first, first + 8)

console.log("rows built:", rows.length)
console.log("the top one:", rows[0])`,
        'Cut out the eight rows that somebody can see right now.',
        'dishes.slice(0)  ~> dishes.slice(first, first + 8)  ',
        'rows built: 8\nthe top one: Dish 2000',
      ),
      'Eight, because the top row is often cut in half. Then an eighth one peeks in at the bottom.',
    ),
  ],
  1554: [
    hands(
      'Kim’s tab, Monday to Friday',
      'You release a new version every evening. Kim’s tab is from Monday. Decide what stays on the server and how the tab hears about news.',
      sim(
        'mondaytab',
        {},
        'No errors and no lost text all week, with old files on the server for no more than two days.',
        'errors=0 lost=0 keep<=2',
      ),
    ),
    hands(
      'The tab notices something',
      'The server puts its version on every answer. The tab knows its own. At the moment, it doesn’t compare the two.',
      online(
        `let server_version = 1
server("table.example", 40, () => ({ version: server_version, dishes: 3 }))
const release = () => { server_version++ }
const hint = () => console.log("  There's a new version. Load it now?")`,
        `const myVersion = 1

async function look(day) {
  const answer = await (await fetch("/dinners/7")).json()
  console.log(day + ":", answer.dishes, "dishes")

  // try: if (answer.version !== myVersion) hint()
}

await look("Monday")
release()
await look("Tuesday")`,
        'Show the hint when the server is further along than the tab.',
        '// try: if ( ~> if (',
        '/Monday: 3 dishes\\n *Tuesday: 3 dishes\\n +There.s a new/',
      ),
      'The dishes are shown either way. The hint is an offer, and Kim can finish the comment first.',
    ),
  ],
  1555: [
    hands(
      'Three keys, no mouse',
      'You can only use Tab, Enter and Esc. Listen to the gray box: that’s all Mina has. If you change how the window behaves, the round starts over.',
      sim(
        'whereto',
        {},
        'Open a window and close it with Esc. Then delete two dishes. No more than 12 keys, and never lose the focus.',
        'escaped>=1 gone>=2 lost=0 keys<=12',
      ),
    ),
    hands(
      'A window that locks the page',
      'The same `<dialog>` can be opened in two ways. With `show`, it’s only a box on the page, and the button behind it can still be reached with Tab.',
      web(
        `<button>Delete everything</button>

<dialog id="ask">
  <p>Delete the bread?</p>
  <button>Keep it</button>
  <button>Yes</button>
</dialog>

<script>
  document.querySelector("#ask").show()   // change to showModal()
</script>`,
        'Open it so that the page behind it is out of reach.',
        '.show()  ~> .showModal()  ',
        'The page behind: locked',
        `console.log('The page behind: ' + ($('#ask').matches(':modal') ? 'locked' : 'still in reach'))`,
      ),
      'Press Esc in the window on the right. That works now, too, and you haven’t programmed it.',
    ),
  ],
  1556: [
    hands(
      'Seven o’clock, sixty minutes',
      'Three phones, three mistakes. Choose what you repair, and watch what each phone will show at eight.',
      sim(
        'dinner',
        {},
        'Everything right on both phones, the list there within a second, photos by 1.2 s, and the program ready by 1.5 s.',
        'twice=0 stale=0 first<=1000 photo<=1200 ready<=1500 minutes<=60',
      ),
    ),
    hands(
      'Bread, once',
      'Ben’s phone got no answer and sent the bread again, with the same number. The app puts each message into the next free place.',
      js(
        `const dishes = new Map()

function receive(number, dish) {
  const place = dishes.size   // change this to number
  dishes.set(place, dish)
}

receive(80, "soup")
receive(81, "bread")
receive(81, "bread")   // sent again, after the tunnel
receive(82, "pie")

console.log(dishes.size, "dishes:", [...dishes.values()].join(", "))`,
        'Use the number of the message as its place.',
        'const place = dishes.size  ~> const place = number  ',
        '3 dishes: soup, bread, pie',
      ),
      'One list, one number for each entry, and the count comes from the list. That’s a good part of this course in three lines.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
