import { html } from '../run/model.ts'

// Web pages that a reader can change. A hidden script after the visible code measures the result and
// writes it below the page, so everybody can see what a change did.
const paper =
  '<style>html{color-scheme:light;background:#fff;color:#15171b}button,input,select{font:inherit}</style>'
const tools = `const $ = (s) => document.querySelector(s), box = (s) => $(s).getBoundingClientRect(),
  look = (s) => getComputedStyle($(s)), px = (v) => Math.round(parseFloat(v)),
  light = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b },
  behind = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\\)$/.test(c)) return c } return 'rgb(255, 255, 255)' },
  ratio = (s) => { const [a, b] = [light(look(s).color), light(behind($(s)))].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05) }`
export const web = (code: string, task: string, fix: string, want: string, measure = '') =>
  html(
    code,
    task,
    fix,
    want,
    // A frame may load before it has a size. Then there is nothing to measure yet.
    paper +
      (measure &&
        `<script>{${tools}
const measure = () => { if (!document.body.getBoundingClientRect().width) return setTimeout(measure, 20)
${measure}}
measure()}</script>`),
  )

// Ready-made measurements. Each one prints a single line.
export const contrastOf = (s: string, name = 'Contrast') =>
  `console.log('${name}:', ratio('${s}').toFixed(1), 'to 1', ratio('${s}') >= 4.5 ? '(enough for text)' : '(too little)')`
export const sizeOf = (s: string, name: string) =>
  `console.log('${name}:', Math.round(box('${s}').width), 'by', Math.round(box('${s}').height), 'pixels')`
