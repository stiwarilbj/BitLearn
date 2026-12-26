import { hands, sim, type Page } from '../../read/model.ts'
import { js } from '../../run/model.ts'
import { web } from '../../ux/measure.ts'

// A pretend page that counts how often it has to be laid out
const counter = `const page = { layouts: 0, dirty: false,
  measure() { if (this.dirty) { this.layouts++; this.dirty = false } },
  finish() { this.dirty = true; this.measure(); return this.layouts } }
const photos = [180, 220, 160, 240, 200].map((tall) => ({ set: 0,
  get height() { page.measure(); return tall },
  set frame(n) { this.set = n; page.dirty = true }, get frame() { return this.set } }))`

export default {
  1510: [
    hands(
      'Grow a tree of your own',
      'What you type here is read by your own browser, just as it reads every page you visit. Yellow branches are the ones it added without being asked.',
      sim(
        'sprout',
        {},
        'Write a list with three entries and not a single closing tag. Does the tree still come out right?',
        'entries>=3 endings=0',
      ),
    ),
    hands(
      'The paragraph that broke in two',
      'The whole note should be yellow. But a paragraph can’t hold a paragraph, so the browser ends the first one early, and the second half stands outside.',
      web(
        `<style>
  .note { background: gold; padding: 10px }
</style>

<!-- try: make the inner p a span -->
<p class="note">
  Please bring <p>your own chair</p>
</p>`,
        'Turn the inner `p` into a `span`, a tag that may live inside a paragraph.',
        '<p>your own chair</p> ~> <span>your own chair</span>',
        'Please bring your own chair',
        `console.log('Inside the note: ' + $('.note').textContent.replace(/\\s+/g, ' ').trim())`,
      ),
      'The text looked fine all along. Only the tree told the truth.',
    ),
  ],
  1511: [
    hands(
      'Win without shouting',
      'Three rules by other people already want this button. Write one of your own. The button sits in `.card`, the card is on `.page`, and its own class is `.join`.',
      sim(
        'argue',
        {},
        'Turn the button green with a rule of your own, without an ID and without `!important`.',
        'green=1 ids=0 shout=0',
      ),
    ),
    hands(
      'Gray, although you said green',
      'Your green rule comes last, and still the button is gray. One of the two rules describes the button more exactly.',
      web(
        `<style>
  .card button { background: lightgray }

  /* try .card .join */
  .join { background: lightgreen }

  button { padding: 10px 18px; border-radius: 8px }
</style>

<div class="card">
  <button class="join">Count me in</button>
</div>`,
        'Give the green rule a second class: `.card .join`.',
        '  .join { background: lightgreen } ~>   .card .join { background: lightgreen }',
        'The button is green',
        `console.log('The button is ' + (look('.join').backgroundColor === 'rgb(144, 238, 144)' ? 'green' : 'gray'))`,
      ),
      'Two classes, 0-2-0, against a class and a tag, 0-1-1. The middle number settles it.',
    ),
  ],
  1512: [
    hands(
      'Make room without losing a card',
      'Two cards, each half as wide as the row. Pull on the padding and see how long that goes well.',
      sim(
        'halves',
        {},
        'Give both cards at least 16 pixels of padding and a gap of at least 12, and keep them in one row.',
        'row=1 pad>=16 gap>=12',
      ),
    ),
    hands(
      'One line for the whole project',
      'These two cards are supposed to share a row. Each is half as wide as the box, plus padding, plus a border. You know where this is going.',
      web(
        `<style>
  * { box-sizing: content-box } /* try border-box */

  .row { width: 300px; display: flex; flex-wrap: wrap }
  .half {
    width: 50%;
    padding: 12px;
    border: 2px solid black;
  }
</style>

<div class="row">
  <div class="half" id="who">Who’s coming</div>
  <div class="half" id="what">Who brings what</div>
</div>`,
        'Let the width mean the whole box: `border-box`.',
        'content-box } /* ~> border-box } /*',
        'Side by side: yes',
        `console.log('One card is ' + Math.round(box('#who').width) + ' pixels wide')
console.log('Side by side: ' + (box('#who').top === box('#what').top ? 'yes' : 'no'))`,
      ),
    ),
  ],
  1513: [
    hands(
      'Settle the negotiation',
      'Pull the row wide and then narrow. Then set the numbers so that both ends work out.',
      sim(
        'leftover',
        {},
        'At 560 pixels, the search field should take everything that’s left. At 240, the Join button should still have its 90 pixels, and nothing may stick out.',
        'search>=380 button>=90 spill<=0',
      ),
    ),
    hands(
      'The field that didn’t want to grow',
      'There’s plenty of room in this bar, and it lies around unused at the right end. The search field could do something with it.',
      web(
        `<style>
  .bar { width: 320px; display: flex; gap: 8px }
  .bar > * { padding: 8px; border: 2px solid black }

  .search { flex: none } /* try 1 */
  .join { flex: none }
</style>

<div class="bar">
  <div class="logo">🍲</div>
  <div class="search">Search</div>
  <div class="join">Join</div>
</div>`,
        'Let the search field take the rest: `flex: 1`.',
        '.search { flex: none } ~> .search { flex: 1 }',
        'Unused: 0 pixels',
        `console.log('Unused: ' + Math.round(box('.bar').right - box('.join').right) + ' pixels')`,
      ),
      'Now set `.join` to `1` as well. The two share the rest, and the button gets fat.',
    ),
  ],
  1514: [
    hands(
      'Three screens at the same time',
      'One line of CSS fills all three frames. Change the smallest width of a card, and watch what each screen makes of it.',
      sim(
        'fitgrid',
        {},
        'With three dishes: get two columns on the phone, and cards of no more than 260 pixels on the wall.',
        'phone=2 wall<=260',
      ),
    ),
    hands(
      'A menu that counts for itself',
      'The list is 340 pixels wide, like on a phone. At the moment, there’s one long column of dishes. Nobody has written “2” anywhere, and you won’t have to, either.',
      web(
        `<style>
  .list {
    width: 340px;
    display: grid;
    gap: 10px;
    /* try 150px */
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  .list > * { padding: 12px; background: gold }
</style>

<div class="list">
  <div>Soup</div> <div>Bread</div>
  <div>Salad</div> <div>Pie</div>
</div>`,
        'Lower the smallest width to `150px`.',
        'minmax(200px, 1fr) ~> minmax(150px, 1fr)',
        '2 columns',
        `const n = look('.list').gridTemplateColumns.split(' ').length
console.log(n + (n === 1 ? ' column' : ' columns') + ', each ' + Math.round(box('.list > div').width) + ' pixels wide')`,
      ),
    ),
  ],
  1515: [
    hands(
      'Fly a flag across a full page',
      'Each shape is one picture. When there are only a few of them, the eye sees a stutter. Add more things to the page and see which kind of movement cares.',
      sim(
        'stages',
        {},
        'Move the flag at 60 pictures a second, with at least 2,000 things on the page.',
        'moved=1 fps>=60 things>=2000',
      ),
    ),
    hands(
      'Lift a card, leave the others alone',
      'The middle card is supposed to rise a little when somebody touches it. It does, and it drags the text below along with it.',
      web(
        `<style>
  .card { padding: 12px; background: gold; margin: 0 }

  /* try transform: translateY(-10px) */
  .up { margin-top: -10px }
</style>

<p>Dishes for Saturday</p>
<div class="card" id="pie">Pie, by Mina</div>
<p id="next">Salad, by Theo</p>

<script>
  const before = next.getBoundingClientRect().top
  pie.classList.add("up")
</script>`,
        'Lift it with `transform: translateY(-10px)` in place of the margin.',
        'margin-top: -10px ~> transform: translateY(-10px)',
        'The neighbor moved by 0 pixels',
        `console.log('The neighbor moved by ' + Math.abs(Math.round(before - box('#next').top)) + ' pixels')`,
      ),
      'The box keeps its old place in the layout. Only its picture is somewhere else.',
    ),
  ],
  1516: [
    hands(
      'Sort the questions',
      'Four photos each get a frame that fits. The program measures one and builds its frame, then the next. Watch what that does to the page.',
      sim(
        'askfirst',
        {},
        'Reorder the steps until no layout is forced and all four frames still fit.',
        'forced=0 right=4',
      ),
    ),
    hands(
      'Two loops beat one',
      'A pretend page counts along each time it has to work out everything. The loop looks tidy, and it asks right after every change.',
      js(
        `// Each photo gets a frame that is 20 pixels taller.
const heights = []

for (const photo of photos) {
  heights.push(photo.height)            // ask
  photo.frame = heights.at(-1) + 20     // change: move this
}

// into a loop of its own, down here

console.log("frames:", photos.map((p) => p.frame).join(" "))
console.log("layouts:", page.finish())`,
        'First ask all photos. Then set all frames in a second loop.',
        `  photo.frame = heights.at(-1) + 20     // change: move this ~>
// into a loop of its own, down here ~> photos.forEach((photo, i) => { photo.frame = heights[i] + 20 })`,
        'layouts: 1',
        counter,
      ),
      'The frames are the same as before. Only the order has changed.',
    ),
  ],
  1517: [
    hands(
      'Repair the invitation',
      'Choose a part, read what the browser knows about it, and try the repairs. Each one really changes the page, for better or worse.',
      sim('invitation', {}, 'Get rid of all four complaints at their cause.', 'fixed>=4'),
    ),
    hands(
      'Two faults in one card',
      'This card should be exactly as wide as the phone, and a long name shouldn’t push the button off the screen. Right now, neither works.',
      web(
        `<style>
  .phone { width: 280px; background: whitesmoke }
  .card {
    width: 100%; padding: 14px; background: gold;
    box-sizing: content-box; /* try border-box */
    display: flex; gap: 8px;
  }
  .name {
    flex: 1; overflow: hidden; text-overflow: ellipsis;
    min-width: auto; /* try 0 */
  }
</style>

<div class="phone"><div class="card">
  <div class="name">Maximiliana-Alexandrina-Theodora</div>
  <button>Invite</button>
</div></div>`,
        'Repair both: the box and the name.',
        `content-box; /* ~> border-box; /*
min-width: auto; ~> min-width: 0;`,
        '2 of 2 inside',
        `const edge = box('.phone').right + 0.5, n = (box('.card').right <= edge) + (box('button').right <= edge)
console.log(n + ' of 2 inside: card and button')`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
