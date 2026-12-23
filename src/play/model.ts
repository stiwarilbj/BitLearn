import { repaired, type Run } from '../run/model.ts'

// Question formats shared by every course. A draft is a short string so that it can be
// saved, synced and restored without a separate schema for each format.
type Base = {
  // Leave these out to reuse the wording of the lesson that the question belongs to.
  ask?: string
  hint?: string
  why?: string
  // A short explanation shown above the question.
  idea?: string
  // Keep the lesson's own diagram on screen above the question.
  look?: boolean
}
export type Sort = Base & { kind: 'sort'; bins: string[]; cards: string[]; key: string }
export type Place = Base & {
  kind: 'place'
  min: number
  max: number
  step: number
  at: number
  within: number
  unit: string
}
export type Match = Base & { kind: 'match'; left: string[]; right: string[] }
export type Spot = Base & {
  kind: 'spot'
  cells: string[]
  key: string
  cols: number
  top?: string[]
}
export type Fill = Base & { kind: 'fill'; parts: string[]; tiles: string[] }
export type Sketch = Base & {
  kind: 'sketch'
  marks: string[]
  target: number[]
  within: number
  x: string
  y: string
}
export type Build = Base & {
  kind: 'build'
  names: string[]
  values: number[]
  goal: number
  unit: string
}
export type Rank = Base & { kind: 'rank'; items: string[]; low: string; high: string }
// A program that has to be run or changed until it reaches a goal.
export type Program = Base & { kind: 'run'; run: Run }
export type Play = Sort | Place | Match | Spot | Fill | Sketch | Build | Rank | Program

const split = (s: string) => s.split('|')
// Cards are written as "label>bin".
export function sort(ask: string, bins: string, cards: string, hint?: string, why?: string): Sort {
  const pairs = split(cards).map((c) => c.split('>'))
  return {
    kind: 'sort',
    ask,
    bins: split(bins),
    cards: pairs.map((c) => c[0]),
    key: pairs.map((c) => c[1]).join(''),
    hint,
    why,
  }
}
export function place(
  ask: string | undefined,
  [min, max, at]: [number, number, number],
  unit = '',
  hint?: string,
  why?: string,
  step = 1,
  within = 0,
): Place {
  return { kind: 'place', ask, min, max, step, at, within, unit, hint, why }
}
// Pairs are written as "left=right".
export function match(ask: string, pairs: string, hint?: string, why?: string): Match {
  const rows = split(pairs).map((r) => r.split('='))
  return { kind: 'match', ask, left: rows.map((r) => r[0]), right: rows.map((r) => r[1]), hint, why }
}
export function spot(
  ask: string,
  cells: string,
  key: string,
  cols: number,
  hint?: string,
  why?: string,
  top?: string,
): Spot {
  return { kind: 'spot', ask, cells: split(cells), key, cols, hint, why, top: top?.split('|') }
}
// Blanks are written as [answer]. Extra tiles are wrong answers.
export function fill(ask: string, text: string, extra: string, hint?: string, why?: string): Fill {
  const parts: string[] = [],
    tiles: string[] = []
  for (const [i, piece] of text.split(/[[\]]/).entries()) (i % 2 ? tiles : parts).push(piece)
  return { kind: 'fill', ask, parts, tiles: [...tiles, ...(extra ? split(extra) : [])], hint, why }
}
// One digit per mark, from 0 at the bottom to 9 at the top. The first point is given.
export function sketch(
  ask: string,
  marks: string,
  target: string,
  [x, y]: [string, string],
  hint?: string,
  why?: string,
  within = 2,
): Sketch {
  return {
    kind: 'sketch',
    ask,
    marks: split(marks),
    target: Array.from(target, Number),
    x,
    y,
    hint,
    why,
    within,
  }
}
// Pieces are written as "label:value". Any subset that reaches the goal is accepted.
export function build(
  ask: string,
  pieces: string,
  goal: number,
  unit = '',
  hint?: string,
  why?: string,
): Build {
  const rows = split(pieces).map((p) => p.split(':'))
  return {
    kind: 'build',
    ask,
    names: rows.map((r) => r[0]),
    values: rows.map((r) => Number(r[1])),
    goal,
    unit,
    hint,
    why,
  }
}
export function rank(
  ask: string,
  items: string,
  [low, high]: [string, string],
  hint?: string,
  why?: string,
): Rank {
  return { kind: 'rank', ask, items: split(items), low, high, hint, why }
}
export const program = (ask: string, run: Run, hint?: string, why?: string): Program => ({
  kind: 'run',
  ask,
  run,
  hint,
  why,
})
// Add a primer, and optionally keep the lesson's diagram.
export const primer = <T extends Play>(idea: string, play: T, look = false): T => ({
  ...play,
  idea,
  look,
})

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const blanks = (d: Fill) => d.parts.length - 1
export const slots = (d: Play) =>
  d.kind === 'sort'
    ? d.cards.length
    : d.kind === 'match'
      ? d.left.length
      : d.kind === 'fill'
        ? blanks(d)
        : d.kind === 'sketch'
          ? d.marks.length
          : 0
export const digits = (n: number) => Array.from({ length: n }, (_, i) => i)
// A fixed shuffle keeps tiles in the same place after a reload.
export function shuffled(n: number, seed: string) {
  let h = 7
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const order = digits(n)
  for (let i = n - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0
    const j = Math.floor((h / 2 ** 32) * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (n > 1 && order.every((x, i) => x === i)) order.push(order.shift()!)
  return order
}
export const startRank = (d: Rank) => shuffled(d.items.length, d.items.join())
export function solution(d: Play): string {
  switch (d.kind) {
    case 'run':
      return '1'
    case 'sort':
    case 'spot':
      return d.key
    case 'place':
      return String(d.at)
    case 'match':
      return digits(d.left.length).join('')
    case 'fill':
      return digits(blanks(d)).join('')
    case 'sketch':
      return d.target.join('')
    case 'rank':
      return digits(d.items.length).join('')
    case 'build': {
      for (let m = 1; m < 2 ** d.values.length; m++) {
        const pick = d.values.map((_, i) => (m >> i) & 1)
        if (near(total(d, pick.join('')), d.goal)) return pick.join('')
      }
      return ''
    }
  }
}
export const total = (d: Build, draft: string) =>
  d.values.reduce((s, v, i) => s + (draft[i] === '1' ? v : 0), 0)
export function complete(d: Play, draft = '') {
  if (!draft) return false
  if (d.kind === 'build') return draft.includes('1')
  const n = slots(d)
  return n ? draft.length === n && !draft.includes('_') : true
}
export function correct(d: Play, draft = '') {
  if (!complete(d, draft)) return false
  switch (d.kind) {
    case 'place':
      return Math.abs(+draft - d.at) <= d.within + 1e-9
    case 'sketch':
      return d.target.every((t, i) => Math.abs(+draft[i] - t) <= d.within)
    case 'build':
      return near(total(d, draft), d.goal)
    case 'fill':
      return digits(blanks(d)).every((i) => d.tiles[+draft[i]] === d.tiles[i])
    case 'match':
      return d.right.every((r, i) => d.right[+draft[i]] === r)
    default:
      return draft === solution(d)
  }
}
const round = (n: number) => String(+n.toFixed(3))
// Points at the first thing worth another look, without giving the answer away.
export function nudge(d: Play, draft = ''): string {
  switch (d.kind) {
    case 'run':
      return 'Change the code and run it again.'
    case 'sort': {
      const wrong = d.cards.findIndex((_, i) => draft[i] !== d.key[i])
      const right = d.cards.filter((_, i) => draft[i] === d.key[i]).length
      return (
        right +
        ' of ' +
        d.cards.length +
        ' cards are in the right group. Look again at “' +
        d.cards[wrong] +
        '”.'
      )
    }
    case 'match': {
      const wrong = d.left.findIndex((_, i) => d.right[+draft[i]] !== d.right[i])
      return 'Check the partner you chose for “' + d.left[wrong] + '”.'
    }
    case 'place':
      return +draft > d.at
        ? 'That is too high. Try a smaller value.'
        : 'That is too low. Try a larger value.'
    case 'spot': {
      if ([...draft].some((i) => !d.key.includes(i)))
        return 'One of your picks is fine as it is. Look for what breaks the rule.'
      return 'Good so far. There is more to find.'
    }
    case 'fill': {
      const wrong = digits(blanks(d)).find((i) => d.tiles[+draft[i]] !== d.tiles[i])!
      return (
        '“' +
        d.tiles[+draft[wrong]] +
        '” does not fit in blank ' +
        (wrong + 1) +
        '. Read the sentence out loud with it.'
      )
    }
    case 'sketch': {
      const wrong = d.target.findIndex((t, i) => Math.abs(+draft[i] - t) > d.within)
      return (
        'Look at “' +
        d.marks[wrong] +
        '”. Your curve is too ' +
        (+draft[wrong] > d.target[wrong] ? 'high' : 'low') +
        ' there.'
      )
    }
    case 'build':
      return (
        'Your pieces add up to ' +
        round(total(d, draft)) +
        d.unit +
        '. You need ' +
        round(d.goal) +
        d.unit +
        '.'
      )
    case 'rank': {
      const wrong = [...draft].findIndex((c, i) => +c !== i)
      return (
        'Position ' + (wrong + 1) + ' is the first one out of place. Compare it with the ones below it.'
      )
    }
  }
}
export function answerText(d: Play): string {
  switch (d.kind) {
    case 'run':
      return repaired(d.run)
    case 'sort':
      return d.bins
        .map((b, i) => b + ': ' + d.cards.filter((_, j) => d.key[j] === String(i)).join(', '))
        .join('. ')
    case 'match':
      return d.left.map((l, i) => l + ' → ' + d.right[i]).join('. ')
    case 'place':
      return round(d.at) + d.unit
    case 'spot':
      return [...d.key].map((i) => d.cells[+i]).join(', ')
    case 'fill':
      return d.parts.map((p, i) => p + (i < blanks(d) ? d.tiles[i] : '')).join('')
    case 'sketch':
      return 'The green line shows the actual curve.'
    case 'build': {
      const s = solution(d)
      return d.names.filter((_, i) => s[i] === '1').join(' + ') + ' = ' + round(d.goal) + d.unit
    }
    case 'rank':
      return d.items.join(' → ')
  }
}

// The things in a question that can each have a reason of their own.
export function pieces(d: Play): string[] {
  return d.kind === 'sort'
    ? d.cards
    : d.kind === 'match'
      ? d.left
      : d.kind === 'spot'
        ? d.cells
        : d.kind === 'rank'
          ? d.items
          : d.kind === 'build'
            ? d.names
            : []
}
