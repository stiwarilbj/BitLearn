import { dice } from '../../sims/goal.ts'
import { read, Wrong } from './read.ts'
import { World, type Launched } from './machine.ts'
import { gpus, Office } from './office.ts'
import { practice } from './time.ts'
import type { Event } from '../model.ts'

// Runs a program in CUDA C on the practice GPU. Lines with @ in front of the program say what to show:
//   @meter lines time   a table of all kernels. The columns are threads, steps, lanes, lines, bytes and time
//   @lanes 0            line by line, which lanes of warp 0 took part
//   @trays stones       the lines of 128 bytes that the first warp fetched, and what it used of them
//   @races              places that two threads use at once, when nothing puts them in order
//   @timeline           what the CPU, the copies and the kernels did when
//   @shuffle 3          blocks run in a random order. Without a number, it's a new one every time
//   @warp 64            the width of a warp, as on some chips by AMD
//   @cores 2, @slots 4  a smaller GPU, and fewer warps on each of its cores
export const columns: Record<
  string,
  [name: string, say: (r: Launched) => string, share?: (r: Launched) => number]
> = {
  threads: ['Threads', (r) => many(r.blocks * r.threads)],
  steps: ['Instructions', (r) => many(r.steps)],
  lanes: ['Lanes busy', (r) => percent(r) + '%', (r) => r.busy / r.lanes],
  lines: ['Memory lines', (r) => many(r.lines)],
  bytes: ['Bytes moved', (r) => many(r.bytes)],
  time: ['Time', (r) => time(r.cycles)],
}
const many = (n: number) => n.toLocaleString('en-US')
const percent = (r: Launched) => Math.round((100 * r.busy) / r.lanes)
export const time = (cycles: number) =>
  cycles >= 1e6 ? +(cycles / 1e6).toPrecision(3) + ' ms' : +(cycles / 1000).toPrecision(3) + ' µs'

export function kernel(code: string, before = ''): Event[] {
  const list: Event[] = []
  const tell = (e: Event) => void list.push(e)
  const wants = new Map(
    before
      .split('\n')
      .filter((l) => /^@[a-z]+/.test(l))
      .map((l) => {
        const [k, ...v] = l.slice(1).split(' ')
        return [k, v.join(' ').trim()] as const
      }),
  )
  const world = new World()
  let office: Office | undefined
  try {
    const front = before
      .split('\n')
      .filter((l) => l[0] !== '@')
      .join('\n')
    const n = (k: string, or: number) => (wants.get(k) ? +wants.get(k)! : or)
    world.wide = n('warp', 32)
    if (wants.has('races')) world.watch = new Map()
    if (wants.has('shuffle')) world.shuffle = dice(n('shuffle', Math.floor(Math.random() * 1e9)))
    const program = read(code, front)
    office = new Office(world, program, tell, {
      ...practice,
      cores: n('cores', practice.cores),
      slots: n('slots', practice.slots),
    })
    if (wants.has('lanes')) office.strands = n('lanes', 0)
    office.trays = wants.get('trays')
    office.globals()
    // Every kernel is checked, even if nobody starts it.
    for (const f of program.fns.values())
      if (f.kind === 'kernel') office.made.set(f.name, office.make(f.name))
    office.main()
  } catch (e) {
    office?.flush()
    if (e instanceof Wrong)
      tell({
        error: {
          text: /[.!?]$/.test(e.message) ? e.message : e.message + '.',
          line: e.line > 0 ? e.line : undefined,
        },
      })
    else if (e instanceof RangeError)
      tell({ error: { text: 'This program goes too deep. It was stopped.' } })
    else throw e
    return list
  }
  office.flush()
  const { runs } = world,
    last = runs.at(-1)
  if (wants.has('races')) {
    for (const c of world.clashes.slice(0, 4))
      tell({
        tone: 'bad',
        out: `Thread ${many(c.a.who)} and thread ${many(c.b.who)} use ${c.room}[${c.at}] at the same time, and ${c.a.write && c.b.write ? 'both write' : 'one of them writes'} (line ${c.a.line === c.b.line ? c.a.line : `${c.a.line} and ${c.b.line}`}).`,
      })
    if (!world.clashes.length) tell({ out: 'No data race.' })
  }
  if (wants.has('lanes') && last) {
    const rows = last.trace.filter((s) => s.line > 0)
    tell({
      strands: {
        title: `${last.name}, warp ${office.strands}`,
        rows: rows.slice(0, 40),
        more: Math.max(0, rows.length - 40) || undefined,
      },
    })
  }
  if (wants.has('trays')) {
    for (const r of runs.slice(-3)) {
      const name = wants.get('trays'),
        rows = r.fetches
          .filter((f) => f.line > 0 && (!name || f.room === name))
          .map((f) => {
            const trays = new Map<number, Set<number>>()
            for (const at of f.at)
              if (at >= 0) {
                const t = Math.floor(at / 128)
                if (!trays.has(t)) trays.set(t, new Set())
                for (let b = 0; b < f.size; b += 4) trays.get(t)!.add(Math.floor(((at + b) % 128) / 4))
              }
            return {
              line: f.line,
              room: f.room,
              write: f.write,
              trays: [...trays].sort((a, b) => a[0] - b[0]).map(([at, on]) => ({ at, on: [...on] })),
            }
          })
      if (rows.length)
        tell({
          trays: {
            title: runs.length > 1 ? r.name : 'What the first warp fetches',
            rows: rows.slice(0, 6),
            more: Math.max(0, rows.length - 6) || undefined,
          },
        })
    }
  }
  if (wants.has('timeline')) {
    const one = office.bars.every((b) => ['CPU', 'To GPU 0', 'GPU 0', 'Back from 0'].includes(b.row)),
      rows = [
        ['CPU', 'CPU'],
        ...Array.from({ length: gpus }, (_, g) => [
          [`To GPU ${g}`, one ? 'Copies to the GPU' : `To GPU ${g}`],
          [`GPU ${g}`, one ? 'Kernels' : `GPU ${g}`],
          [`${g} sends`, `${g} sends`],
          [`Back from ${g}`, one ? 'Copies back' : `Back from ${g}`],
        ]).flat(),
      ],
      end = Math.max(office.now, ...office.bars.map((b) => b.bar.to))
    tell({
      tracks: {
        end,
        rows: rows
          .map(([row, name]) => ({
            name,
            bars: office.bars.filter((b) => b.row === row).map((b) => b.bar),
          }))
          .filter((r) => r.bars.length || r.name === 'CPU'),
      },
    })
  }
  if (wants.has('meter') && runs.length) {
    const cols = (wants.get('meter') || 'steps lanes lines time').split(' ')
    for (const c of cols) if (!columns[c]) throw Error('No column ' + c)
    tell({
      meter: {
        columns: cols.map((c) => columns[c][0]),
        rows: runs.slice(0, 12).map((r) => ({
          name: r.name,
          values: cols.map((c) => ({ say: columns[c][1](r), share: columns[c][2]?.(r) })),
        })),
      },
    })
  }
  return list
}
