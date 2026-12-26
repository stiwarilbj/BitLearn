// The calculations behind the first unit of Web Applications: from text to picture

// ——— A tree grows. The tree itself comes from the reader's own browser, in Render.tsx.
export const samples = [
  ['A clean list', '<ul>\n  <li>Soup</li>\n  <li>Bread</li>\n</ul>'],
  ['Forgotten endings', '<h2>Saturday\n<p>We need:\n<ul><li>Soup<li>Bread</ul>'],
  ['A table', '<table>\n<tr><td>Noor<td>Soup\n</table>'],
  ['Mixed-up endings', '<b>Bring <i>your</b> own chair</i>'],
] as const
export type Knot = { name: string; text?: string; depth: number; added: boolean; kids: number }
const clean = (text: string) => text.replace(/<!--[^]*?(-->|$)/g, '')
export const written = (text: string, name: string) =>
  (clean(text).match(new RegExp('<' + name + '(?=[\\s>/]|$)', 'gi')) ?? []).length
export const endings = (text: string) => (clean(text).match(/<\/[a-z]/gi) ?? []).length
// Elements beyond the ones in the text were put there by the browser. The first ones are the reader's.
export function markAdded(list: Omit<Knot, 'added'>[], text: string): Knot[] {
  const seen: Record<string, number> = {}
  return list.map((k) => {
    if (k.text !== undefined) return { ...k, added: false }
    const nth = (seen[k.name] = (seen[k.name] ?? 0) + 1)
    return { ...k, added: nth > written(text, k.name) }
  })
}

// ——— Who wins the argument?
export type Weight = [ids: number, classes: number, tags: number]
export function weigh(selector: string): Weight {
  const w: Weight = [0, 0, 0]
  let s = selector.replace(/:where\([^)]*\)/g, '').replace(/:(not|is|has)\(([^)]*)\)/g, ' $2 ')
  const take = (pattern: RegExp, slot: number) => {
    s = s.replace(pattern, () => {
      w[slot]++
      return ' '
    })
  }
  take(/\[[^\]]*\]/g, 1)
  take(/#[\w-]+/g, 0)
  take(/::[\w-]+/g, 2)
  take(/\.[\w-]+/g, 1)
  take(/:[\w-]+(\([^)]*\))?/g, 1)
  take(/[a-z][\w-]*/gi, 2)
  return w
}
export type Rule = {
  name: string
  hue: string
  color: string
  mine?: boolean
  loud?: boolean
  fits: boolean
}
export const heavier = (a: Weight, b: Weight) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
// The order of the list is the order in the file. With equal weight, the later one wins.
export const rank = (rules: Rule[]) =>
  rules
    .map((r, at) => ({ ...r, at, weight: weigh(r.name) }))
    .filter((r) => r.fits)
    .sort((a, b) => +!!b.loud - +!!a.loud || heavier(b.weight, a.weight) || b.at - a.at)

// ——— Everything is a box
export function halves(o: { pad: number; line: number; gap: number; whole: boolean; share: boolean }) {
  const room = 320,
    want = o.share ? (room - o.gap) / 2 : room / 2,
    outer = o.whole ? Math.max(want, 2 * (o.pad + o.line)) : want + 2 * (o.pad + o.line),
    total = 2 * outer + o.gap
  return { room, want, outer, inner: outer - 2 * (o.pad + o.line), total, fits: total <= room + 0.01 }
}

// ——— Who gets the leftover space?
export type Item = { name: string; basis: number; least: number; grow: number; shrink: number }
export const bar: Item[] = [
  { name: 'Logo', basis: 60, least: 40, grow: 0, shrink: 1 },
  { name: 'Search', basis: 120, least: 48, grow: 0, shrink: 1 },
  { name: 'Join', basis: 90, least: 50, grow: 0, shrink: 1 },
]
export function flexed(items: Item[], width: number, gap = 10) {
  const room = width - gap * (items.length - 1),
    free = room - items.reduce((n, i) => n + i.basis, 0),
    size = items.map((i) => i.basis),
    fixed = items.map(() => false)
  if (free > 0) {
    const all = items.reduce((n, i) => n + i.grow, 0)
    if (all) items.forEach((i, k) => (size[k] = i.basis + (free * i.grow) / all))
  } else {
    // Whoever would get smaller than its content is fixed there, and the others share the rest.
    for (let turn = 0; turn < items.length; turn++) {
      const left = room - items.reduce((n, i, k) => n + (fixed[k] ? size[k] : i.basis), 0),
        pull = items.reduce((n, i, k) => n + (fixed[k] ? 0 : i.shrink * i.basis), 0)
      let again = false
      items.forEach((i, k) => {
        if (fixed[k]) return
        const want = pull ? i.basis + (Math.min(0, left) * i.shrink * i.basis) / pull : i.basis
        size[k] = Math.max(i.least, want)
        if (want < i.least) fixed[k] = again = true
      })
      if (!again) break
    }
  }
  const used = size.reduce((a, b) => a + b, 0)
  return { free, size, spill: Math.max(0, used - room), empty: Math.max(0, room - used) }
}

// ——— As many as fit
export const screens = [
  { name: 'Phone', wide: 360 },
  { name: 'Tablet', wide: 800 },
  { name: 'Wall', wide: 1440 },
] as const
export function columns(wide: number, o: { least: number; gap: number; cards: number; fill: boolean }) {
  const fit = Math.max(1, Math.floor((wide + o.gap) / (o.least + o.gap))),
    tracks = o.fill ? fit : Math.min(fit, o.cards)
  return {
    fit,
    tracks,
    size: Math.max(o.least, (wide - o.gap * (tracks - 1)) / tracks),
    rows: Math.ceil(o.cards / tracks),
    spill: o.least > wide,
  }
}

// ——— Move it without moving house
export const changes = [
  { key: 'left', name: 'left', stages: [1, 1, 1, 1], moves: true },
  { key: 'width', name: 'width', stages: [1, 1, 1, 1], moves: false },
  { key: 'color', name: 'background', stages: [1, 0, 1, 1], moves: false },
  { key: 'transform', name: 'transform', stages: [1, 0, 0, 1], moves: true },
  { key: 'opacity', name: 'opacity', stages: [1, 0, 0, 1], moves: false },
] as const
export type Change = (typeof changes)[number]['key']
export const stageNames = ['Style', 'Layout', 'Paint', 'Assemble'] as const
export function frame(change: Change, things: number) {
  const c = changes.find((x) => x.key === change)!,
    // Milliseconds on an old phone, made up but in proportion
    cost = [0.4 + things * 0.0006, 1 + things * 0.013, 1.5 + things * 0.0045, 1.2].map(
      (ms, i) => ms * c.stages[i],
    ),
    ms = cost.reduce((a, b) => a + b, 0),
    // A screen shows a new picture 60 times a second. Whoever misses one has to wait for the next.
    skipped = Math.max(1, Math.ceil(ms / (1000 / 60) - 1e-9))
  return {
    ...c,
    cost,
    ms,
    fps: Math.round(60 / skipped),
    pictures: Math.max(2, Math.round(24 / skipped)),
  }
}

// ——— Ask first, then change
export type Step = { kind: 'ask' | 'set'; card: number }
export const naive: Step[] = [0, 1, 2, 3].flatMap((card) => [
  { kind: 'ask' as const, card },
  { kind: 'set' as const, card },
])
export function layouts(steps: Step[]) {
  // The page has just been laid out, so the first question is free.
  let dirty = false,
    forced = 0
  const known = new Set<number>(),
    right = new Set<number>()
  const list = steps.map((s) => {
    const again = s.kind === 'ask' && dirty
    if (again) {
      forced++
      dirty = false
    }
    if (s.kind === 'ask') known.add(s.card)
    else {
      if (known.has(s.card)) right.add(s.card)
      dirty = true
    }
    return { ...s, again, blind: s.kind === 'set' && !known.has(s.card) }
  })
  // One layout always follows at the end, before the picture is drawn.
  return { list, forced, right: right.size, ms: (forced + 1) * 6 }
}

// ——— The invitation looks wrong
export const faults = [
  {
    key: 'wide',
    name: 'The card',
    say: 'sticks out on the right',
    facts: 'width: 100% → 300\npadding: 20 + 20\nborder: 2 + 2\nall together: 344 of 300',
    fixes: [
      ['hide', 'overflow: hidden on the page', 'The edge is gone, and so is part of the text.'],
      ['border', 'box-sizing: border-box', 'Padding and border now count as part of the 100%.'],
      ['less', 'width: 80%', 'It fits by luck on this phone, and leaves a gap on every other one.'],
    ],
  },
  {
    key: 'gray',
    name: 'The button',
    say: 'is gray and should be green',
    facts: '.card button { gray }   0 1 1\n.join { green }         0 1 0\ngray wins',
    fixes: [
      ['shout', '.join { green !important }', 'Green, but in the dark theme it stays green too.'],
      ['class', '.card .join { green }', 'Two classes beat one class and a tag. Nobody had to shout.'],
      ['last', 'Move .join to the end of the file', 'Order only counts between equals. Still gray.'],
    ],
  },
  {
    key: 'squeezed',
    name: 'The guests',
    say: 'are squeezed together',
    facts: 'display: flex\nroom: 256\nfive names need: 340\nflex-wrap: nowrap',
    fixes: [
      ['wrap', 'flex-wrap: wrap', 'Whoever doesn’t fit starts a second row.'],
      ['small', 'font-size: 7px', 'They fit now. Nobody can read them.'],
      ['scroll', 'overflow-x: auto', 'Two of the names are outside, and nothing says so.'],
    ],
  },
  {
    key: 'jumpy',
    name: 'The flag',
    say: 'stutters across the page',
    facts: 'animation: left 0 → 200\nlayout: in every picture\n14 pictures a second',
    fixes: [
      ['slow', 'Make it take twice as long', 'It stutters more slowly.'],
      ['transform', 'Animate transform', 'No layout, no paint. 60 pictures a second.'],
      ['none', 'Take the flag away', 'It doesn’t stutter anymore. There’s no flag, either.'],
    ],
  },
] as const
export const cures: Record<string, string> = {
  wide: 'border',
  gray: 'class',
  squeezed: 'wrap',
  jumpy: 'transform',
}
export const mended = (now: Record<string, string>) =>
  faults.filter((f) => now[f.key] === cures[f.key]).length
