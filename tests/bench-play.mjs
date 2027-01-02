// Plays a simulator of the data structures course without a browser, with the same moves that the
// browser test uses. moves.mjs explains how they're written.
import { layout } from '../src/structures/scene.ts'

const plain = (s) => (s ?? '').replace(/\s+/g, ' ').trim()
const find = (all, name) =>
  all.find((e) => e.name === name) ??
  all.find((e) => e.name.startsWith(name)) ??
  all.find((e) => e.name.includes(name))
// Everything that can be pressed right now, in the order in which it stands on the page
export function buttons(b, s) {
  const out = []
  const list = (controls) => {
    for (const c of controls ?? [])
      if ('do' in c) c.off || out.push({ name: c.name, press: () => b.act(s, c.do) })
      else if ('pick' in c)
        for (const [value, name] of c.options)
          out.push({ name, group: c.name, press: () => b.act(s, c.pick, value) })
      else if ('turn' in c) out.push({ name: c.name, press: () => b.act(s, c.turn, !c.on) })
      else if ('count' in c)
        for (const [word, n] of [
          ['Fewer', c.value - 1],
          ['More', c.value + 1],
        ]) {
          if (n < (c.min ?? 1) || n > c.max) continue
          out.push({ name: word + ': ' + c.name, group: c.name, press: () => b.act(s, c.count, n) })
        }
      else if ('type' in c && c.button)
        out.push({ name: c.button, group: c.name, press: (typed) => b.act(s, c.type, typed ?? c.value) })
  }
  list(b.above?.(s))
  if (b.tap) {
    const all = layout(b.scene(s)).boxes
    for (const box of all) {
      // Where a thing lies in a place, only the thing can be tapped.
      const full =
        box.look === 'slot' &&
        all.some(
          (o) =>
            o !== box &&
            o.tap === box.tap &&
            (o.look === 'box' || o.look === 'card') &&
            o.x === box.x &&
            o.y === box.y,
        )
      const name = box.tap !== undefined && !full ? b.tap(s, box.tap, box.text) : undefined
      if (name) out.push({ name: plain(name), press: () => b.act(s, 'tap', box.tap, 0.5, 0.5) })
    }
  }
  list(b.below?.(s))
  if (b.more?.(s)) {
    out.push({ name: 'Step', press: () => b.act(s, 'step') })
    out.push({
      name: 'Play',
      press: () => {
        let now = s
        for (let i = 0; i < 5000 && b.more(now); i++) now = b.act(now, 'step')
        return now
      },
    })
  }
  return out
}
const fields = (b, s) =>
  [...(b.above?.(s) ?? []), ...(b.below?.(s) ?? [])].filter((c) => 'slide' in c || 'type' in c)
// `each` sees every state on the way, which lets a test check the promises of a structure.
export function playBench(b, moves, set = {}, each = () => {}) {
  let s = b.start(set)
  each(s)
  const typed = {}
  for (const step of moves.split(' > ').filter(Boolean)) {
    if (/^wait \d+$/.test(step)) continue
    const field = step.match(/^([^=]+?)=([^]*)$/)
    const control = field && find(fields(b, s), field[1])
    if (control) {
      if (control.off) throw Error(`“${field[1]}” is switched off`)
      if ('slide' in control) {
        const n = Number(field[2])
        if (!(n >= (control.min ?? 0) && n <= control.max)) throw Error(`${step} is out of range`)
        s = b.act(s, control.slide, n)
      } else if (control.button) typed[control.button] = field[2]
      else s = b.act(s, control.type, field[2])
      each(s)
      continue
    }
    const [, group, label, times = 1] = step.match(/^(?:([^/]+)\/)?(.*?)(?:\*(\d+))?$/)
    for (let i = 0; i < +times; i++) {
      const all = buttons(b, s).filter((e) => !group || e.group === group)
      const e = find(all, label)
      if (!e) {
        if (i) break
        throw Error(`nothing is called “${step}”. There is: ${all.map((x) => x.name).join(', ')}`)
      }
      s = e.press(typed[e.name])
      each(s)
    }
  }
  return s
}
