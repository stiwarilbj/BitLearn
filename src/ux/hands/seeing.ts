import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../measure.ts'

export default {
  1153: [
    hands(
      'Turn the button up, or the rest down',
      'The orange clouds show where people look, and the numbers show in which order. Right now, everything is about equally loud.',
      sim(
        'glance',
        { sizes: [2, 2, 2, 2, 2], loud: '00000' },
        'Make the name first and the button second. The first one should get at least half of the looks.',
        'first=1 second=4 share>=50',
      ),
    ),
    hands(
      'Write a page that can be squinted at',
      'This is a real web page, and it changes while you type. The line below it says how much larger the biggest text is than the smallest.',
      web(
        `<style>
  body  { font-family: sans-serif; margin: 16px }
  .name { font-size: 18px; font-weight: bold }
  .when { font-size: 18px }
  .note { font-size: 16px; color: gray }
</style>

<!-- Three texts, and you decide who wins. -->
<div class="name">Night of Drums</div>
<div class="when">Saturday, 8 pm</div>
<div class="note">Doors open at 7</div>`,
        'Set the name to `40px`, so that it’s first even from across the room.',
        '.name { font-size: 18px ~> .name { font-size: 40px',
        'First: Night of Drums, 2.5 times',
        `const all = ['.name', '.when', '.note'].map((s) => [$(s).textContent, parseFloat(look(s).fontSize)]).sort((a, b) => b[1] - a[1])
console.log('First: ' + all[0][0] + ', ' + +(all[0][1] / all[2][1]).toFixed(1) + ' times as big as the smallest')`,
      ),
    ),
  ],
  1154: [
    hands(
      'Give every label a home',
      'Twenty people look at this form and say which field a label belongs to. The dotted red lines are labels that got connected with the field above.',
      sim(
        'gather',
        { inside: 14, between: 14 },
        'Get all 20 people to agree, using nothing but distance.',
        'right=20 frame=0',
      ),
    ),
    hands(
      'A gap has two sides',
      'In a web page, `margin` is the space around a thing. The browser puts the same space above and below a heading, and so the heading floats. Give it less below.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  p    { margin: 0 }
  h3   { margin-top: 24px; margin-bottom: 24px }
</style>

<p>We bake every morning at five.</p>
<!-- This heading belongs to the text below it. -->
<h3>Opening hours</h3>
<p>Tuesday to Sunday, 7 to 1.</p>`,
        'Set the bottom margin to `6px`, so that the heading sticks to its own text.',
        'margin-bottom: 24px ~> margin-bottom: 6px',
        'Above: 24, below: 6',
        `const h = box('h3'), ps = [...document.querySelectorAll('p')].map((p) => p.getBoundingClientRect())
const up = Math.round(h.top - ps[0].bottom), down = Math.round(ps[1].top - h.bottom)
console.log('Above: ' + up + ', below: ' + down + (up > down * 1.9 ? '. It belongs to the text below.' : '. It belongs to nobody.'))`,
      ),
    ),
  ],
  1155: [
    hands(
      'Six parts, one edge',
      'Every red line is a left edge that the eye notices. Pick a part and push it, or line it up with its neighbor.',
      sim('align', { guides: true }, 'Get down to two edges or fewer.', 'edges<=2'),
    ),
    hands(
      'Let the browser do the lining up',
      'A [[grid]] is two lines of code. `1fr` means “one share of the width”. The browser works out the pixels and keeps the edges straight, whatever is inside.',
      web(
        `<style>
  body  { font-family: sans-serif; margin: 12px }
  .page {
    display: grid; gap: 10px;
    grid-template-columns: 1fr;  /* one column */
  }
  .page div { background: #cfe0ff; padding: 14px 8px }
</style>
<div class="page">
  <div>Oslo</div><div>Lima</div><div>Accra</div>
  <div>Hanoi</div><div>Porto</div><div>Quito</div>
</div>`,
        'Make three equal columns with `1fr 1fr 1fr`. Then try `2fr 1fr 1fr`.',
        'grid-template-columns: 1fr; ~> grid-template-columns: 1fr 1fr 1fr;',
        'Left edges: 3',
        `const at = [...document.querySelectorAll('.page div')].map((d) => d.getBoundingClientRect())
console.log('Left edges: ' + new Set(at.map((r) => Math.round(r.left))).size)
console.log('Rows: ' + new Set(at.map((r) => Math.round(r.top))).size)`,
      ),
    ),
  ],
  1156: [
    hands(
      'Take the boxes away',
      'All 20 people get this form right, but only because of the frames. See whether plain space can do the same job.',
      sim(
        'gather',
        { inside: 10, between: 10, frame: true },
        'Switch the frames off and still have all 20 people get it right.',
        'right=20 frame=0',
      ),
    ),
    hands(
      'Three gaps instead of ten',
      'This card takes all its gaps from three variables at the top. Change one, and it changes everywhere it’s used. That’s how teams keep spacing the same on hundreds of pages.',
      web(
        `<style>
  :root { --small: 2px; --medium: 4px; --large: 6px }

  body  { font-family: sans-serif; margin: 12px }
  .card { padding: var(--large); border: 1px solid #bbb }
  h3    { margin: 0 0 var(--small) }
  p     { margin: 0 0 var(--medium) }
</style>
<div class="card">
  <h3>The gold ring</h3>
  <p>Made to order in two weeks.</p>
  <p>Comes in a wooden box.</p>
  <button>Order</button>
</div>`,
        'Let the card breathe: `4px`, `12px` and `28px`.',
        '--small: 2px; --medium: 4px; --large: 6px ~> --small: 4px; --medium: 12px; --large: 28px',
        'Gaps: 4, 12 and 28',
        `const root = getComputedStyle(document.documentElement), g = ['--small', '--medium', '--large'].map((n) => parseFloat(root.getPropertyValue(n)))
console.log('Gaps: ' + g[0] + ', ' + g[1] + ' and ' + g[2] + ' pixels')
const card = box('.card'), used = [...document.querySelectorAll('.card > *')].reduce((n, e) => n + e.getBoundingClientRect().height, 0)
console.log(Math.round(100 - 100 * used / card.height) + '% of the card’s height is empty')`,
      ),
    ),
  ],
  1157: [
    hands(
      'Make the story readable',
      'It’s the same story all the time. Three things are in the way of reading it. Change the sliders and read a few lines each time, since your own eyes are the test here.',
      sim(
        'legible',
        { size: 13, letters: 100, height: 115, gray: 40 },
        'Clear away everything that gets in the way.',
        'trouble=0',
      ),
    ),
    hands(
      'One number sets every size',
      'All sizes on this page come from the text size and one factor. Each `calc` multiplies once more. With a factor of 1.1, you can barely tell the levels apart.',
      web(
        `<style>
  :root { --text: 16px; --step: 1.1 }

  body { font: var(--text) sans-serif; margin: 16px }
  * { margin: 0 0 8px; font-weight: normal }
  h3 { font-size: calc(var(--text) * var(--step)) }
  h2 { font-size: calc(var(--text) * var(--step) * var(--step)) }
</style>

<!-- Title, heading, text -->
<h2>Night buses</h2>
<h3>Where they stop</h3>
<p>At the library and at the harbor.</p>`,
        'Try a factor of `1.5` for `--step`.',
        '--step: 1.1 ~> --step: 1.5',
        'Text 16, heading 24, title 36',
        `console.log('Text ' + px(look('p').fontSize) + ', heading ' + px(look('h3').fontSize) + ', title ' + px(look('h2').fontSize))`,
      ),
    ),
  ],
  1158: [
    hands(
      'Read the bus board with other eyes',
      'Green, orange and red seem like an obvious choice for on time, late and canceled. Switch the eyes, and then find a board that works for all of them.',
      sim(
        'palette',
        { colors: 'traffic', eyes: 'usual' },
        'Fix the board so that no two states look alike, whichever eyes you pick.',
        'worst=0',
      ),
    ),
    hands(
      'One color, one job',
      'Four things on this page are orange, and only two of them can be pressed. Take the color away from the ones that can’t.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  a, button { color: orangered }
  h3   { color: orangered }  /* can't be pressed */
  .new { color: orangered }  /* can't be pressed */
</style>

<h3>Your tickets</h3>
<p class="new">2 trips this month</p>
<a href="#all">Show all</a>
<button>Buy a ticket</button>`,
        'Turn the heading and the trips `black`.',
        'h3   { color: orangered } ~> h3   { color: black }\n.new { color: orangered } ~> .new { color: black }',
        '2 of 2 orange things can be pressed',
        `const hot = [...document.querySelectorAll('h3, p, a, button')].filter((e) => getComputedStyle(e).color === 'rgb(255, 69, 0)')
console.log(hot.filter((e) => e.matches('a, button')).length + ' of ' + hot.length + ' orange things can be pressed')`,
      ),
    ),
  ],
  1159: [
    hands(
      'Give the symbols their names back',
      'This toolbar has words for everything, but somebody set their size to 0 because it “looked cleaner”. How many of the four symbols would you bet on?',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  nav  { display: flex; gap: 12px }
  nav button { font-size: 24px; padding: 8px 12px }
  small { display: block; font-size: 0 }  /* the words */
</style>

<nav>
  <button>♡<small>Save</small></button>
  <button>⟳<small>Try again</small></button>
  <button>☰<small>Menu</small></button>
  <button>◎<small>Near me</small></button>
</nav>`,
        'Give the words `13px` and look at the last symbol again.',
        'font-size: 0 } ~> font-size: 13px }',
        '4 of 4 buttons say what they do',
        `const all = [...document.querySelectorAll('small')], ok = all.filter((e) => parseFloat(getComputedStyle(e).fontSize) >= 9)
console.log(ok.length + ' of ' + all.length + ' buttons say what they do')`,
      ),
    ),
    hands(
      'Straighten a crooked chart',
      'The visitor numbers are correct, and the chart still misleads, because its bars start at 930. The program draws them and compares picture and truth.',
      web(
        `<div id="chart" style="font: 15px sans-serif"></div>
<script>
  const visitors = { "Shop A": 940, "Shop B": 980 }
  const start = 930  // where the bars begin

  for (const [shop, count] of Object.entries(visitors)) {
    // The longest possible bar is 260 pixels.
    const width = 260 * (count - start) / (1000 - start)
    chart.innerHTML += \`<p>\${shop}: \${count}
      <i style="display: block; height: 22px;
        width: \${width}px; background: royalblue"></i></p>\`
  }
</script>`,
        'Start the bars at `0`.',
        'const start = 930 ~> const start = 0',
        'looks 1.0 times as big',
        `const [a, b] = [...document.querySelectorAll('i')].map((e) => e.getBoundingClientRect().width)
console.log('In the chart, B looks ' + (b / a).toFixed(1) + ' times as big as A.')
console.log('Really, it has 1.0 times as many visitors (980 / 940).')`,
      ),
    ),
  ],
  1160: [
    hands(
      'Eight hours for the front desk',
      'Every repair costs hours, and you don’t have enough for all of them. The screen changes at once, and so does the time it takes to find the next patient.',
      sim(
        'repairs',
        { scene: 'clinic', budget: 8 },
        'Get down to 5 wrong calls in 100 without going over your hours.',
        'wrong<=5 hours<=8',
      ),
    ),
    hands(
      'The board in the waiting room',
      'Patients read this board from their chairs, up to five meters away. A common rule of thumb asks for letters about 1/200 as high as the distance, so 25 millimeters here.',
      web(
        `<style>
  body  { font-family: sans-serif; margin: 12px }
  /* On this board, 1em is 10 millimeters high. */
  .next  { font-size: 1em; font-weight: bold }
  .later { font-size: 1em; color: dimgray }
</style>

<div class="next">Anna K.</div>
<div>Room 2</div>
<hr>
<div class="later">Then: Chloe P., Dev S.</div>`,
        'Make the next name large enough for the last row of chairs: `3em`.',
        '.next  { font-size: 1em ~> .next  { font-size: 3em',
        'can be read from 6 meters',
        `const mm = parseFloat(look('.next').fontSize) / 16 * 10, far = mm * 200 / 1000
console.log('The name is ' + Math.round(mm) + ' millimeters high and can be read from ' + +far.toFixed(1) + ' meters.')
console.log(far >= 5 ? 'Everybody in the room can see who is next.' : 'The back rows have to get up and walk over.')`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
