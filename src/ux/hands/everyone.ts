import { hands, sim, type Page } from '../../read/model.ts'
import { web, contrastOf } from '../measure.ts'
import { python, js } from '../../run/model.ts'

export default {
  1177: [
    hands(
      'The sign on platform 4',
      'White on orange is popular, and it’s a trap: orange is much brighter than it looks. Move the sliders, or look at the sign with other eyes and in the sun.',
      sim(
        'tint',
        { text: [0, 0, 100], back: [24, 95, 55], edit: 'back' },
        'Keep the sign this orange and reach a contrast of 7 to 1.',
        'ratio>=7 hue>=18 hue<=30 light>=50',
      ),
    ),
    hands(
      'The lightest gray that works',
      'Designers love light gray for small print. This page measures it while you type. The last digits of the color set how light it is: `#000` is black and `#fff` is white.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  /* Two digits each for red, green and blue */
  .small { color: #aaaaaa; font-size: 14px }
</style>

<h3>Night bus to Salem</h3>
<p class="small">Doors close one minute before.
  Dogs travel for free.</p>`,
        'Go down from `#aaaaaa` to `#767676`, the lightest gray that’s allowed for text on white.',
        '#aaaaaa ~> #767676',
        '4.5 to 1 (enough for text)',
        contrastOf('.small', 'The small print'),
      ),
    ),
  ],
  1178: [
    hands(
      'Buy a shoe with two keys',
      'Your mouse is broken. Tab moves the orange ring, and Enter presses. First try it as it is, and count. Then clear the way for everybody who comes after you.',
      sim(
        'focus',
        { skip: false, order: false },
        'Buy the shoe with 6 presses or fewer.',
        'bought=1 presses<=6',
      ),
    ),
    hands(
      'Out of the costume',
      'Size and amount are real buttons. “Buy now” only looks like one. Click into the page, press Tab a few times, and watch the ring skip it.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  .buy { display: inline-block; font-size: 15px; border: 0;
         background: royalblue; color: white; padding: 10px }
  :focus-visible { outline: 4px solid orange }
</style>

<button>Size</button>
<button>Amount</button>

<!-- A box with a color. The keyboard can't see it. -->
<div class="buy">Buy now</div>`,
        'Make it a real one: `<button class="buy">Buy now</button>`.',
        '<div class="buy">Buy now</div> ~> <button class="buy">Buy now</button>',
        'Tab stops: Size, Amount, Buy now',
        `const stops = [...document.querySelectorAll('body *')].filter((e) => e.tabIndex >= 0)
console.log('Tab stops: ' + stops.map((e) => e.textContent.trim()).join(', '))`,
      ),
    ),
  ],
  1179: [
    hands(
      'Close your eyes and listen',
      'This is a pancake recipe the way a blind person gets it, line by line. If your device has a voice, you can have it read aloud. Orange lines don’t help anybody.',
      sim('hear', {}, 'Repair the recipe until every line makes sense.', 'unclear=0'),
    ),
    hands(
      'Give the heart a name',
      'The line below the page is roughly what a screen reader says. It takes the words from the code. A button with nothing but a symbol has no words, and neither does a field without a label.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  button { font-size: 22px }
</style>

<h1>Pancakes</h1>

<!-- "aria-label" is a name that nobody sees. -->
<button aria-label="">♥</button>

<p><label>Email <input></label></p>`,
        'Write what the button does into `aria-label`, for example “Save this recipe”.',
        'aria-label="" ~> aria-label="Save this recipe"',
        '“Save this recipe, button”',
        `const says = [...document.querySelectorAll('h1, button, input')].map((e) => {
  if (e.tagName === 'H1') return 'Heading level 1, ' + e.textContent
  if (e.tagName === 'INPUT') return ((e.closest('label')?.textContent ?? '').trim() || 'No name') + ', edit text'
  return (e.getAttribute('aria-label')?.trim() || 'No name') + ', button' })
for (const s of says) console.log('“' + s + '”')`,
      ),
    ),
  ],
  1180: [
    hands(
      'Four times as large',
      'Somebody with weak eyesight zooms in to 400%. On paper, the window is still 1,200 pixels wide, but the page now gets a quarter of that. See what sticks out.',
      sim(
        'widths',
        { width: 1200, way: 'fixed', zoom: 100, menu: false },
        'Make the page work at 400%, with nothing to the side that you’d have to scroll to.',
        'zoom=400 spill=0 width>=1000',
      ),
    ),
    hands(
      'A box that may grow',
      'This page is already set to 200%, like on the phone of somebody who left their glasses at home. The note has a fixed `height`, and it cuts off whatever doesn’t fit.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px;
         font-size: 200% }
  .note {
    height: 45px;  /* never more, never less */
    overflow: hidden;
    padding: 8px;
    background: #ffefb8;
  }
</style>

<div class="note">Your bus leaves in 6 minutes
  from stop B.</div>`,
        'Change `height` to `min-height`. The box is then at least that high.',
        '    height: 45px; ~>     min-height: 45px;',
        'All of the text can be read',
        `const n = $('.note'), all = n.scrollHeight, seen = n.clientHeight
console.log(all > seen + 2 ? Math.round(100 * (1 - seen / all)) + '% of the text is cut off' : 'All of the text can be read, even at 200%')`,
      ),
    ),
  ],
  1181: [
    hands(
      'Pull the corner of the window',
      'Make the window narrower, slowly, and watch the edge on the right. Orange means that a part of the page is outside. Then change the rule that arranges the cards.',
      sim(
        'widths',
        { width: 1200, way: 'fixed', menu: false },
        'Get the page into a window of 320 pixels, with nothing sticking out.',
        'width<=320 spill=0',
      ),
    ),
    hands(
      'One line instead of three layouts',
      'Right now, there are always three columns. `auto-fit` tells the browser to make as many as fit, and `minmax` says how narrow one may get. The program tries three widths.',
      web(
        `<style>
  body  { font-family: sans-serif; margin: 12px }
  .shop {
    display: grid; gap: 10px;
    grid-template-columns: 1fr 1fr 1fr;
  }
  .shop div { background: #cfe0ff; padding: 14px 6px }
</style>

<div class="shop">
  <div>Rain boots</div><div>Backpack</div>
  <div>Sunglasses</div><div>Sweater</div>
  <div>Umbrella</div><div>Hat</div>
</div>`,
        'Use `repeat(auto-fit, minmax(120px, 1fr))`.',
        'columns: 1fr 1fr 1fr; ~> columns: repeat(auto-fit, minmax(120px, 1fr));',
        'At 280 pixels: 2 in a row',
        `const shop = $('.shop'), kids = [...shop.children]
for (const w of [280, 520, 800]) {
  shop.style.width = w + 'px'
  const at = kids.map((e) => e.getBoundingClientRect()), n = at.filter((r) => Math.abs(r.top - at[0].top) < 2).length
  console.log('At ' + w + ' pixels: ' + n + ' in a row, ' + Math.round(at[0].width) + ' pixels each')
}
shop.style.width = ''`,
      ),
    ),
  ],
  1182: [
    hands(
      'Put three buttons within reach',
      'Green is easy for the thumb, yellow is a stretch, and red means shifting your grip. Pick a button and tap the square it should move to.',
      sim(
        'thumb',
        { grip: 'right', large: true },
        '“Buy” where it’s easy, “Delete all” where it’s hard, and “Search” at least within a stretch.',
        'buy=2 search>=1 remove=0 apart=1',
      ),
    ),
    hands(
      'Let the button drop to the bottom',
      'The gray frame is a phone screen. In a column made with `flex`, an automatic margin takes all the space that’s left. Above the button, it pushes it down to the thumb.',
      web(
        `<style>
  .phone {
    display: flex; flex-direction: column;
    height: 300px; width: 180px; padding: 12px;
    border: 4px solid gray; border-radius: 20px;
    font-family: sans-serif;
  }
  button {
    margin-top: 0;  /* the space above it */
    height: 48px;
  }
</style>

<div class="phone">
  <b>Line 12, Harbor</b>
  <p>In 6 minutes</p>
  <button>Buy a ticket</button>
</div>`,
        'Set `margin-top` to `auto`.',
        'margin-top: 0; ~> margin-top: auto;',
        'Easy for a thumb',
        `const up = Math.round(box('.phone').bottom - box('button').bottom)
console.log('The button is ' + up + ' pixels above the lower edge. ' + (up < 80 ? 'Easy for a thumb.' : 'That’s a stretch.'))`,
      ),
    ),
  ],
  1183: [
    hands(
      'Settings in six languages',
      'It’s the same small screen every time. Switch the language and watch the words, the direction, the date and the amount.',
      sim(
        'locale',
        { tongue: 'de' },
        'Make it work in all six languages, with no word cut off and no date that could be misread.',
        'all=0 trouble=0 turn=1 own=1',
      ),
    ),
    hands(
      'Leave dates to the machine',
      'JavaScript knows how hundreds of regions write dates and amounts. You only say where the reader is. The code has two parts, first the language and then the country.',
      js(
        `const place = "en-US"  // also try "ja-JP" and "ar-EG"

const day = new Date(2027, 2, 4)  // months start at 0
const amount = 1299.5
const words = { day: "numeric", month: "long",
                year: "numeric" }
const cents = { minimumFractionDigits: 2 }

console.log("short: ", day.toLocaleDateString(place))
console.log("long:  ", day.toLocaleDateString(place, words))
console.log("amount:", amount.toLocaleString(place, cents))`,
        'Look at it from Berlin: `de-DE`.',
        'const place = "en-US" ~> const place = "de-DE"',
        'amount: 1.299,50',
      ),
    ),
  ],
  1184: [
    hands(
      'Ten hours for the bus stop',
      'The app has to work for Ade in the sun and for Noor with an earbud. Try the repairs, and watch how many people miss their bus.',
      sim(
        'repairs',
        { scene: 'bus', budget: 10 },
        'Get down to 8 people of 100 who miss the bus, within ten hours.',
        'wrong<=8 hours<=10',
      ),
    ),
    hands(
      'What the sun does to a color',
      'Sunlight adds the same amount of brightness to everything on the screen, to the letters as well. That eats up the difference between them. The program calculates how much is left.',
      python(
        `# Brightness from 0.0 (black) to 1.0 (white)
paper = 1.0
letters = 0.45    # a pale gray, black is 0.0
sunlight = 0.30   # what the sun adds to both

def contrast(bright, dark):
    return round((bright + 0.05) / (dark + 0.05), 1)

indoors = contrast(paper, letters)
at_noon = contrast(paper + sunlight, letters + sunlight)

print("indoors:", indoors, "to 1")
print("at noon:", at_noon, "to 1")
print("large text can be read:", at_noon >= 3)`,
        'Use black letters: `0.0`. Even they lose a lot, so the number also has to be large.',
        'letters = 0.45 ~> letters = 0.0',
        'at noon: 3.9 to 1',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
