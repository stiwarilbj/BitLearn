import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../measure.ts'
import { python, js } from '../../run/model.ts'

export default {
  1161: [
    hands(
      'Rebuild the stove',
      'Four burners, four knobs in a row, and half of the cooks reach for the wrong one. You could add letters. Try to do without them first.',
      sim(
        'stove',
        { layout: 'row' },
        'Arrange things so that nobody turns the wrong knob, with no letters at all.',
        'wrong=0 labels=0',
      ),
    ),
    hands(
      'Three switches, three lamps',
      'Press the switches in the page. An electrician connected them in whatever order was easiest, and everybody in the house curses a little every evening.',
      web(
        `<div id="lamps" style="font-size: 40px"></div>
<button>1</button> <button>2</button> <button>3</button>

<script>
  // Which lamp does each switch control? 0 is the left one.
  const wiring = [2, 0, 1]
  const on = [false, false, false]

  function draw() {
    lamps.textContent = on.map((x) => (x ? "🟡" : "⚫")).join(" ")
  }
  document.querySelectorAll("button").forEach((button, i) => {
    button.onclick = () => {
      on[wiring[i]] = !on[wiring[i]]
      draw()
    }
  })
  draw()
</script>`,
        'Connect every switch with the lamp above it: `[0, 1, 2]`.',
        'const wiring = [2, 0, 1] ~> const wiring = [0, 1, 2]',
        '3 of 3 switches',
        `const ok = wiring.filter((l, i) => l === i).length
console.log(ok + ' of 3 switches sit below their own lamp')`,
      ),
    ),
  ],
  1162: [
    hands(
      'Turn a word into a button',
      'Right now, it’s only a line of text that happens to do something. Give it the signs people know, one by one: a color, some room, a shape and a verb.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 20px }
  .go {
    background: white;
    color: black;
    padding: 0px;
    border-radius: 0px;
  }
</style>

<p>Your seat is free until 6 pm.</p>
<!-- What will happen? Start with a verb. -->
<span class="go">Seat information</span>`,
        'Blue background, white text, `12px` of padding, round corners, and “Keep my seat”.',
        'background: white ~> background: royalblue\ncolor: black ~> color: white\npadding: 0px ~> padding: 12px\nradius: 0px ~> radius: 8px\nSeat information ~> Keep my seat',
        '4 of 4 signs',
        `const c = look('.go'), says = $('.go').textContent.trim()
const signs = { color: !/255, 255, 255|, 0\\)/.test(c.backgroundColor), room: parseFloat(c.paddingTop) >= 6, shape: parseFloat(c.borderTopLeftRadius) >= 3, verb: /^(keep|save|book|hold|reserve|get|take)/i.test(says) }
const have = Object.keys(signs).filter((k) => signs[k])
console.log(have.length + ' of 4 signs' + (have.length ? ': ' + have.join(', ') : ''))`,
      ),
    ),
    hands(
      'Two presses, two orders',
      'Impatient people press twice. After the page loads, somebody does just that, and you can press as well. The shop now sends two pizzas.',
      web(
        `<button id="order">Order a pizza</button>
<p id="news">No orders yet</p>

<script>
  let orders = 0
  const lock = false  // no second press while it works?

  order.onclick = () => {
    order.disabled = lock
    order.textContent = "Asking the kitchen…"

    setTimeout(() => {
      orders = orders + 1
      news.textContent = "Orders: " + orders
      order.textContent = "Order a pizza"
      order.disabled = false
    }, 600)
  }
</script>`,
        'Set `lock` to `true`.',
        'const lock = false ~> const lock = true',
        'Two quick presses: 1 order',
        `order.click(); setTimeout(() => order.click(), 150)
setTimeout(() => console.log('Two quick presses: ' + orders + (orders === 1 ? ' order' : ' orders')), 1000)`,
      ),
    ),
  ],
  1163: [
    hands(
      'Forty presses in the bus',
      'Each dot is one press. Orange ones miss, and the red ones hit the neighbor. Change the size and the distance, and then press the two targets yourself.',
      sim(
        'aim',
        { size: 20, far: 240, gap: 6, hold: 'bus' },
        'Get to 5 misses or fewer on the bus, without a target larger than 60 pixels.',
        'missed<=5 size<=60',
      ),
    ),
    hands(
      'Make the whole row count',
      'In this menu, only the thin line of text can be pressed. The `padding` belongs to the link, so more of it makes the target larger, while the letters stay the same.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 12px }
  a {
    display: block;
    padding: 0px;  /* room inside the link */
    border-bottom: 1px solid #ccc;
    color: black; text-decoration: none;
  }
  a:hover { background: #dfe9ff }
</style>

<a href="#1">Delivery</a>
<a href="#2">Returns</a>
<a href="#3">Payment</a>`,
        'Set the padding to `14px`.',
        'padding: 0px; ~> padding: 14px;',
        'Good for a thumb',
        `const h = Math.round(box('a').height)
console.log('Each row is ' + h + ' pixels high. ' + (h >= 44 ? 'Good for a thumb.' : h >= 24 ? 'Fine for a mouse.' : 'Easy to miss.'))`,
      ),
    ),
  ],
  1164: [
    hands(
      'Where is “Billing”?',
      'An eye wanders over the menu until it finds the word. How long that takes depends on the number of entries, and even more on their order.',
      sim(
        'menu',
        { n: 40, order: 'mixed' },
        'Get below 3 seconds without removing a single one of the 40 entries.',
        'tenths<30 n=40',
      ),
    ),
    hands(
      'Fold away what few people need',
      'Web pages have a drawer built in. Whatever is inside `<details>` stays hidden until somebody opens it, and the `<summary>` says what’s in there.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px; line-height: 1.8 }
</style>

<label>Copies <input value="1" size="3"></label>

<!-- "open" means that the drawer starts open. -->
<details open>
  <summary>More options</summary>
  <label><input type="checkbox"> Both sides</label><br>
  <label><input type="checkbox"> Staple</label><br>
  <label><input type="checkbox"> Two pages on one</label><br>
  <label><input type="checkbox"> No pictures</label>
</details>
<button>Print</button>`,
        'Close the drawer at the start by deleting the word `open` in the tag.',
        '<details open> ~> <details>',
        'You see 1 field at first, and 5',
        `const all = [...document.querySelectorAll('input')], n = all.filter((e) => e.checkVisibility() && e.getBoundingClientRect().height && !(e.closest('details') && !e.closest('details').open)).length
console.log('You see ' + n + (n === 1 ? ' field' : ' fields') + ' at first, and 5 if you need them')`,
      ),
    ),
  ],
  1165: [
    hands(
      'Five seconds of nothing',
      'The bank takes five seconds, and you can’t change that. You can only change what people see in the meantime. Red ones leave, yellow ones press a second time.',
      sim(
        'wait',
        { seconds: 5, answer: 'none' },
        'Keep it at five seconds and lose no more than 5 people of 100. Nobody should press twice.',
        'left<=5 again=0 seconds=5',
      ),
    ),
    hands(
      'Say something at once',
      'As soon as this page has loaded, somebody presses “Pay”. The line below measures how long the page keeps quiet. Put a sentence in the quotes.',
      web(
        `<button id="pay">Pay $24.00</button>
<p id="news"></p>

<script>
  pay.onclick = () => {
    // This shows up right after the press.
    news.textContent = ""

    // The bank answers after a second and a half.
    setTimeout(() => {
      news.textContent = "Paid. Your seats: 12A, 12B"
    }, 1500)
  }
</script>`,
        'Write “Asking your bank…” into the empty quotes.',
        'news.textContent = "" ~> news.textContent = "Asking your bank…"',
        'silent for 0.0 seconds',
        `const from = performance.now()
let heard = 0
new MutationObserver(() => { if (!heard && news.textContent) { heard = 1; console.log('The page was silent for ' + (Math.max(0, performance.now() - from - 5) / 1000).toFixed(1) + ' seconds') } }).observe(news, { childList: true })
pay.click()`,
      ),
    ),
  ],
  1166: [
    hands(
      'Let the card land softly',
      'The curve on the left is the movement on the right: steep means fast. The thin lines show where the card was, one every few milliseconds.',
      sim(
        'ease',
        { push: 'even', ms: 900 },
        'Let the card start fast and stop gently, within 200 to 400 milliseconds.',
        'starts>=150 lands<=30 ms>=200 ms<=400',
      ),
    ),
    hands(
      'The same thing in one line of CSS',
      'A `transition` turns a sudden change into a movement. It needs the property, a time and a curve. Press the button a few times and see how the cart feels.',
      web(
        `<style>
  body  { font-family: sans-serif; margin: 16px; overflow: hidden }
  .cart {
    margin-top: 12px; padding: 14px; width: 170px;
    background: #cfe0ff;
    transform: translateX(120%);
    transition: transform 1500ms linear;
  }
  .open { transform: none }
</style>

<button onclick="cart.classList.toggle('open')">Cart</button>
<div class="cart" id="cart">1 rain jacket, $80</div>`,
        'Use `250ms` and `ease-out`, which starts fast and brakes at the end.',
        '1500ms linear ~> 250ms ease-out',
        '250 milliseconds',
        `const c = look('.cart'), ms = Math.round(parseFloat(c.transitionDuration) * 1000), way = c.transitionTimingFunction
console.log('It takes ' + ms + ' milliseconds and ' + (way === 'linear' || way === 'cubic-bezier(0, 0, 1, 1)' ? 'stops dead.' : 'slows down first.'))
setTimeout(() => cart.classList.add('open'), 300)`,
      ),
    ),
  ],
  1167: [
    hands(
      'Three slips in a hundred',
      'Somebody deletes 20 letters a day and gets it wrong 3 times out of 100. Let a hundred days pass with each kind of protection, and look at the extra clicks, too.',
      sim(
        'oops',
        { guard: 'ask' },
        'Lose fewer than 10 letters in 100 days, with fewer than 100 extra clicks.',
        'day=100 lost<10 clicks<100',
      ),
    ),
    hands(
      'Build an undo',
      'Undo needs a memory. Before anything changes, the program puts a copy of the list on a pile, and going back means taking the top one off again.',
      js(
        `let letters = ["Ines", "Tom", "Dad"]
const before = []  // a pile of older lists

function remove(name) {
  // Put the old list on the pile here.
  letters = letters.filter((letter) => letter !== name)
}

function undo() {
  if (before.length > 0) letters = before.pop()
}

remove("Tom")
console.log("after deleting:", letters.join(", "))
undo()
console.log("after undo:    ", letters.join(", "))`,
        'Replace the comment in `remove` with `before.push(letters)`.',
        '// Put the old list on the pile here. ~> before.push(letters)',
        'after undo:     Ines, Tom, Dad',
      ),
    ),
  ],
  1168: [
    hands(
      'Repair the ticket machine',
      'You’ve got eight hours, and the repairs add up to more. The mock-up changes with each one, and so do the seconds that a traveler needs.',
      sim(
        'repairs',
        { scene: 'tickets', budget: 8 },
        'Get below 45 seconds, with no more than 10 wrong tickets out of 100.',
        'secs<45 wrong<=10 hours<=8',
      ),
    ),
    hands(
      'Which towns get a big button?',
      'The machine has sold tickets for a year, so nobody has to guess. A few places make up most trips. Find out how many buttons it takes.',
      python(
        `# Where 1,000 travelers went last year
trips = {"Salem": 410, "Airport": 260, "Boston": 180,
         "Lynn": 45, "Beverly": 40, "Ipswich": 35, "Rockport": 30}
buttons = 1

# The most popular places first
places = sorted(trips, key=trips.get, reverse=True)
served = sum(trips[place] for place in places[:buttons])

print("Big buttons:", ", ".join(places[:buttons]))
print(served, "of 1000 travelers need only one tap")
print("All others type a name:", 1000 - served)`,
        'Try 2, 3 and 4 buttons. With `3`, most travelers are served already.',
        'buttons = 1 ~> buttons = 3',
        '850 of 1000 travelers',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
