import { dice } from './goal.ts'

// The calculations behind the fifth unit of Cloud Computing: functions, queues and events

// ——— One helper per photo
export type Studio = {
  fresh: number
  in: number
  out: number
  busy: number
  runs: number
  helpers: number
  round: number
}
export const studio = (): Studio => ({ fresh: 0, in: 0, out: 0, busy: 0, runs: 0, helpers: 0, round: 0 })
// Every new file in the first bucket wakes a helper.
export const drop = (s: Studio, n: number): Studio => ({ ...s, in: s.in + n, busy: s.busy + n })
// A round of work: each helper makes three previews. In the first bucket, those are new files, too.
export const work = (s: Studio, same: boolean): Studio => ({
  ...s,
  in: s.in + (same ? s.busy * 3 : 0),
  out: s.out + (same ? 0 : s.busy * 3),
  busy: same ? s.busy * 3 : 0,
  runs: s.runs + s.busy,
  helpers: Math.max(s.busy, s.helpers),
  round: s.round + 1,
})

// ——— Paid by the blink
export const jobs = {
  image: { name: 'Shrink a photo', cpu: 1200, wait: 80, need: 220 },
  mail: { name: 'Send a mail', cpu: 25, wait: 400, need: 90 },
  video: { name: 'First picture of a video', cpu: 5200, wait: 300, need: 900 },
} as const
export type Job = keyof typeof jobs
export const full = 1769 // megabytes that come with one whole core
export const steps = [128, 256, 512, 768, 1024, 1280, 1536, 1769, 2048, 3072, 4096]
export function blink(job: Job, memory: number, million = 1) {
  const j = jobs[job],
    // One thread can’t use more than one core.
    core = Math.min(1, memory / full),
    ms = Math.round(j.wait + j.cpu / core),
    gb = (memory / 1024) * (ms / 1000)
  return { ms, fits: memory >= j.need, cost: million * 1e6 * (gb * 0.0000167 + 0.0000002), core }
}

// ——— Too many helpers
export const lanes = 100 // connections that the database accepts
export type Flood = { burst: number; most: number; queue: boolean; share: boolean }
export function flood({ burst, most, queue, share }: Flood) {
  // Every helper holds a connection for a second. With a shared pool, ten helpers use one.
  const rows: { helpers: number; wait: number; failed: number }[] = []
  let left = burst,
    failed = 0,
    done = 0
  for (let t = 0; t < 60 && (left > 0 || t === 0); t++) {
    const helpers = Math.min(left, most),
      links = share ? Math.ceil(helpers / 10) : helpers,
      ok = links <= lanes ? helpers : share ? lanes * 10 : lanes,
      bad = helpers - ok
    if (queue) {
      // What doesn’t work out goes back into the line and is tried again.
      left -= ok
      failed += 0
      rows.push({ helpers, wait: left, failed: bad })
    } else {
      // Without a line, whoever finds no helper is turned away at once.
      failed += bad + (left - helpers)
      left = 0
      rows.push({ helpers, wait: 0, failed: bad })
    }
    done += ok
  }
  return {
    rows,
    failed,
    done,
    secs: rows.length,
    peak: Math.max(...rows.map((r) => (share ? Math.ceil(r.helpers / 10) : r.helpers))),
    again: queue ? rows.reduce((n, r) => n + r.failed, 0) : 0,
  }
}

// ——— Out of sight for a moment
// One letter, read by helper A at second 0. If it isn’t confirmed in time, helper B finds it, too.
export function hidden(work: number, hide: number, crash: boolean, once: boolean) {
  const tries: { who: string; from: number; to: number; end: 'done' | 'crash' | 'late' }[] = []
  let at = 0,
    printed = 0,
    k = 0
  while (k < 6) {
    const dies = crash && k === 0,
      to = dies ? at + Math.min(work, 10) : at + work,
      inTime = !dies && work <= hide
    // With a list of finished orders, the second one notices that there’s nothing left to do.
    if (!dies && (!once || !printed)) printed++
    tries.push({ who: 'ABC'[k % 3], from: at, to, end: dies ? 'crash' : inTime ? 'done' : 'late' })
    if (inTime) break
    // Somebody confirms late. By then, one more helper has taken it.
    if (!dies && k >= 2) break
    at += hide
    k++
  }
  return {
    tries,
    printed,
    secs: Math.max(...tries.filter((t) => t.end !== 'crash').map((t) => t.to), 0),
  }
}

// ——— The letter nobody can read
export type Post = { batch: number; tries: number; box: boolean; split: boolean }
export const letters = 30
export const bad = [6, 19]
export function post({ batch, tries, box, split }: Post) {
  const log: { ids: number[]; ok: boolean[] }[] = [],
    state = Array.from({ length: letters }, () => 'wait' as 'wait' | 'done' | 'aside' | 'again'),
    seen = Array<number>(letters).fill(0)
  let line = Array.from({ length: letters }, (_, i) => i),
    rounds = 0
  while (line.length && rounds < 40) {
    rounds++
    const take = line.slice(0, batch),
      rest = line.slice(batch),
      broken = take.some((i) => bad.includes(i)),
      back: number[] = []
    for (const i of take) {
      seen[i]++
      const ok = split ? !bad.includes(i) : !broken
      if (ok) state[i] = 'done'
      else if (box && seen[i] >= tries) state[i] = 'aside'
      else {
        state[i] = 'again'
        back.push(i)
      }
    }
    log.push({ ids: take, ok: take.map((i) => state[i] === 'done') })
    // Whatever failed goes back to the front, as in a line that keeps its order.
    line = [...back, ...rest]
  }
  return {
    state,
    rounds,
    stuck: line.length,
    done: state.filter((s) => s === 'done').length,
    aside: state.filter((s) => s === 'aside').length,
    // Healthy letters that ended up in the wrong box
    innocent: state.filter((s, i) => s === 'aside' && !bad.includes(i)).length,
    twice: seen.reduce((n, x) => n + Math.max(0, x - 1), 0),
  }
}

// ——— Tell everyone once
export const happenings = [
  { kind: 'order.paid', country: 'at', total: 45 },
  { kind: 'order.paid', country: 'us', total: 310 },
  { kind: 'photo.added', country: 'at', total: 0 },
  { kind: 'order.canceled', country: 'at', total: 60 },
  { kind: 'order.paid', country: 'at', total: 260 },
] as const
export const readers = [
  { name: 'Printer', wants: [0, 1, 4], say: 'every paid order' },
  { name: 'Customs papers', wants: [1], say: 'paid orders from abroad' },
  { name: 'Thank-you card', wants: [1, 4], say: 'paid orders above $200' },
] as const
export function fits(rule: string, e: (typeof happenings)[number]) {
  const parts = rule
    .split(/\band\b|,/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) return false
  return parts.every((p) => {
    const m = p.match(/^(kind|country|total)\s*(!=|=|>|<)\s*(\S+)$/)
    if (!m) return false
    const [, key, sign, want] = m,
      have = String(e[key as 'kind'])
    if (sign === '>') return +have > +want
    if (sign === '<') return +have < +want
    const same = want.endsWith('*') ? have.startsWith(want.slice(0, -1)) : have === want
    return sign === '=' ? same : !same
  })
}
export function bus(rules: readonly string[]) {
  const rows = readers.map((r, i) => {
    const got = happenings.flatMap((e, k) => (fits(rules[i], e) ? [k] : []))
    return {
      ...r,
      got,
      missing: r.wants.filter((k) => !got.includes(k)).length,
      extra: got.filter((k) => !(r.wants as readonly number[]).includes(k)).length,
    }
  })
  return { rows, right: rows.filter((r) => !r.missing && !r.extra).length }
}

// ——— A recipe with steps
export const trip = [
  { name: 'Reserve paper', undo: 'Give it back' },
  { name: 'Take the money', undo: 'Pay it back' },
  { name: 'Print the book', undo: '' },
  { name: 'Order the parcel', undo: 'Cancel the pickup' },
] as const
export type Trouble = 'none' | 'hiccup' | 'jam' | 'crash'
export function flow(trouble: Trouble, tries: number, undo: readonly number[], notes: boolean) {
  const log: { say: string; ok: boolean }[] = [],
    state = trip.map(() => 'open' as 'open' | 'done' | 'undone' | 'left')
  let charged = 0
  for (let i = 0; i < trip.length; i++) {
    let ok = false
    for (let k = 1; k <= tries && !ok; k++) {
      const fails = (trouble === 'hiccup' && i === 1 && k < 3) || (trouble === 'jam' && i === 2)
      log.push({
        say: trip[i].name + (k > 1 ? `, try ${k}` : '') + (fails ? ': failed' : ''),
        ok: !fails,
      })
      ok = !fails
    }
    if (ok) {
      state[i] = 'done'
      if (i === 1) charged++
      if (trouble === 'crash' && i === 1) {
        log.push({ say: 'The machine with the workflow crashes', ok: false })
        if (notes) log.push({ say: 'Another one reads the notes: two steps are done', ok: true })
        else {
          // Nobody knows what has happened already, so it starts over.
          log.push({ say: 'Nobody knows how far it was. From the beginning', ok: false })
          log.push({ say: trip[0].name, ok: true }, { say: trip[1].name + ' again', ok: false })
          charged++
        }
      }
      continue
    }
    for (let j = i - 1; j >= 0; j--)
      if (undo.includes(j)) {
        state[j] = 'undone'
        if (j === 1) charged--
        log.push({ say: trip[j].undo, ok: true })
      } else state[j] = 'left'
    break
  }
  const book = state.every((s) => s === 'done')
  return {
    log,
    state,
    charged,
    book,
    // Either everything has happened, or nothing has.
    clean: book ? charged === 1 : state.every((s) => s === 'open' || s === 'undone'),
  }
}

// ——— From phone to bookshelf
export const line = [
  { key: 'first', name: 'In between', opts: ['nothing', 'a queue'] },
  { key: 'crew', name: 'Make the pages', opts: ['up to 1,000 helpers', 'up to 80 helpers'] },
  { key: 'trash', name: 'Can’t be read', opts: ['try forever', 'put it aside, ring a bell'] },
  { key: 'print', name: 'Print', opts: ['print each letter', 'look first: printed yet?'] },
] as const
export type Line = { first: number; crew: number; trash: number; print: number }
export const orders = 400
export function evening(l: Line, seed = 4) {
  const roll = dice(seed),
    crew = l.crew ? 80 : 1000,
    // The database takes 100 connections at a time.
    works = Math.min(crew, 100),
    waiting: number[] = [],
    odd = 3 // letters that nobody can read
  let left = orders - odd,
    lost = 0
  if (!l.first) {
    // Everything arrives at once, and what finds no connection is gone.
    lost = Math.max(0, left - works)
    waiting.push(0)
    left = 0
  } else
    for (let m = 0; m < 12 && left > 0; m++) {
      waiting.push(left)
      // Unreadable letters keep some of the helpers busy, again and again.
      left -= Math.min(left, l.trash ? works : works / 2)
    }
  waiting.push(0)
  const doubles = Array.from({ length: orders }, () => roll() < 0.02).filter(Boolean).length,
    // Helpers that fail at the database give the letter back, sometimes after printing.
    again = l.first && !l.crew ? 31 : 0
  return {
    lost,
    twice: l.print || !l.first ? 0 : doubles + again,
    stuck: l.trash ? 0 : l.first ? odd : 0,
    aside: l.trash && l.first ? odd : 0,
    good: orders - odd - lost,
    links: crew,
    minutes: waiting.length - 1,
    waiting,
  }
}
