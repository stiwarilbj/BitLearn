export * from '../os/tools.ts'
export * from './frames.ts'
import { scope } from './frames.ts'
import { tracks, nums, tune, type Demo } from '../llm/model.ts'

export function positive(label: string, max: number, key: number, view: Demo['view'], start = 1): Demo {
  return { ...tune(label, max, key, view, start), min: 1 }
}
export function reg(data: string, enable: string, focus: number, note: string) {
  let q = '0'
  const clk = '01010101'
  const stored = Array.from(data, (d, i) => {
    if (clk[i] === '1' && enable[i] === '1') q = d
    return q
  }).join('')
  return scope('Clock|Data|Enable|Stored', [clk, data, enable, stored], focus, note)
}

// Eight-bit teaching format with IEEE-style reserved exponents.
export function mini(code: number) {
  const s = code >> 7 ? -1 : 1,
    e = (code >> 4) & 7,
    f = code & 15
  const value = e === 7 ? (f ? NaN : s * Infinity) : s * (e ? 1 + f / 16 : f / 16) * 2 ** (e ? e - 3 : -2)
  const kind = e === 7 ? (f ? 'NaN' : 'Infinity') : e ? 'Normal' : f ? 'Subnormal' : 'Zero'
  return { s, e, f, value, kind, label: Object.is(value, -0) ? '−0' : String(value) }
}

// In-order five-stage pipeline. First producer feeds instruction two.
// WB writes in the first half of the cycle, ID reads in the second.
export function pipe(source: number, forward: boolean, cycle: number) {
  const stalls = source === 0 ? 0 : forward ? (source === 2 ? 1 : 0) : 2
  const pad = (a: string) =>
    a
      .padEnd(7 + stalls, '.')
      .replaceAll('.', '·')
      .split('')
      .join(' ')
  const rows = ['FDEMW', '.FD' + 'D'.repeat(stalls) + 'EMW', '..F' + 'F'.repeat(stalls) + 'DEMW'].map(pad)
  return {
    stalls,
    cycles: 7 + stalls,
    diagram: tracks(
      ['ADD', 'ADD', 'LD'][source] + '|SUB|OR',
      rows,
      'F fetch · D decode · E execute · M memory · W writeback. Repeated F or D means a hold.',
      cycle,
    ),
  }
}
export function predict(seq: string, mode: number, start = 0) {
  let state = start
  return Array.from(seq, (actual) => {
    const before = state,
      guess = mode === 0 ? 'N' : state >= (mode === 1 ? 1 : 2) ? 'T' : 'N'
    if (mode) state = Math.max(0, Math.min(mode === 1 ? 1 : 3, state + (actual === 'T' ? 1 : -1)))
    return { guess, actual, before, state, hit: actual === guess }
  })
}
// Four lines, least recently used replacement within a set.
export function cache(addresses: number[], ways: number, size: number) {
  const sets = 4 / ways
  const rows = nums(sets).map(() => [] as number[])
  return addresses.map((addr) => {
    const block = Math.floor(addr / size),
      set = block % sets,
      tag = Math.floor(block / sets),
      offset = addr % size
    const row = rows[set],
      i = row.indexOf(block),
      hit = i >= 0
    if (hit) row.splice(i, 1)
    const victim = row.length === ways ? row.pop() : undefined
    row.unshift(block)
    return { addr, block, set, tag, offset, hit, victim, rows: rows.map((r) => r.slice()) }
  })
}

export function trace(s: string, m: number, i = -1, start = 0) {
  const rows = predict(s, m, start)
  return tracks(
    'Guess|Actual|Result',
    [
      rows.map((r) => r.guess).join(' '),
      s.split('').join(' '),
      rows.map((r) => (r.hit ? '✓' : '×')).join(' '),
    ],
    rows.filter((r) => r.hit).length + ' correct · T taken · N fall through',
    i,
  )
}
export function tally(a: number[], ways: number, size: number, i = -1) {
  const result = cache(a, ways, size)
  const hits = result.filter((r) => r.hit).length
  return tracks(
    'Byte|Block|Access',
    [a.join(' '), result.map((r) => r.block).join(' '), result.map((r) => (r.hit ? 'H' : 'M')).join(' ')],
    hits +
      (hits === 1 ? ' hit' : ' hits') +
      ' · four lines · ' +
      ways +
      '-way · ' +
      size +
      (size === 1 ? ' byte' : ' bytes') +
      ' per block',
    i,
  )
}
