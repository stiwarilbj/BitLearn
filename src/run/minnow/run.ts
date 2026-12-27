import type { Event } from '../model.ts'
import { bytecode, runPile, spellCode, stroll } from './stack.ts'
import { play, print, shown, type Did } from './draft.ts'
import { flow, live } from './flow.ts'
import { compile, type Wish } from './index.ts'
import type { PassName } from './better.ts'
import { listing, runCode } from './machine.ts'
import { whole, type Twig } from './tree.ts'
import { kinds } from './words.ts'

// Runs a Minnow program in the code editor. The hidden lines in front can ask for a look behind the scenes:
//   @see words tree names draft versions better blocks needed machine pile cost
//   @passes fold drop      which improvements to make
//   @registers 3
//   @quiet                 don’t show what the program itself does
// All other hidden lines are Minnow code that runs first.
export const drawn = (t: Twig, pad = '', end = ''): string[] => [
  pad + end + t.name,
  ...t.kids.flatMap((k, i) =>
    drawn(
      k,
      pad + (end === '├─ ' ? '│  ' : end === '└─ ' ? '   ' : ''),
      i < t.kids.length - 1 ? '├─ ' : '└─ ',
    ),
  ),
]
export function fish(code: string, before = ''): Event[] {
  const lines = before.split('\n').filter((l) => l.trim()),
    say = (key: string) =>
      lines
        .find((l) => l.startsWith('@' + key))
        ?.slice(key.length + 1)
        .trim(),
    front = lines.filter((l) => l[0] !== '@'),
    see = say('see')?.split(' ') ?? [],
    skip = front.length
  const wish: Wish = {
    ...(say('passes') !== undefined && {
      passes: say('passes')!.split(' ').filter(Boolean) as PassName[],
    }),
    registers: +(say('registers') ?? 4),
  }
  const out: Event[] = [],
    title = (s: string) => out.push({ out: s, tone: 'note' }),
    text = (s: string) => s.split('\n').forEach((l) => out.push({ out: l }))
  const m = compile([...front, code].join('\n'), wish)
  if (see.includes('words')) {
    title('The words')
    out.push({
      table: {
        columns: ['line', 'kind', 'word'],
        rows: m.tree.tokens
          .filter((t) => t.kind !== 'end' && t.line > skip)
          .map((t) => [t.line - skip, kinds[t.kind], t.text]),
      },
    })
  }
  if (m.troubles.length) {
    const rest = m.troubles.slice(1)
    for (const t of rest) out.push({ out: `Line ${t.line - skip}: ${t.say}. ${t.hint ?? ''}`.trim() })
    const [t] = m.troubles
    return [
      ...out,
      {
        error: {
          text: `${t.say}. ${t.hint ?? ''}`.trim(),
          line: t.line > skip ? t.line - skip : undefined,
        },
      },
    ]
  }
  const ran = runCode(m.code!)
  if (say('quiet') === undefined) out.push(...told(ran.did))
  if (see.includes('tree')) {
    title('The tree')
    text(drawn(whole(m.tree)).join('\n'))
  }
  if (see.includes('names')) {
    title('The names')
    out.push({
      table: {
        columns: ['name', 'type', 'since line', 'used'],
        rows: m.info!.things.map((t) => [t.name, t.type, t.line - skip, t.uses.length]),
      },
    })
  }
  if (see.includes('draft')) {
    title('The draft')
    text(print(m.draft!))
  }
  if (see.includes('versions')) {
    title('Every value gets a name of its own')
    text(print(compile([...front, code].join('\n'), { passes: ['none' as PassName] }).better!))
  }
  if (see.includes('better')) {
    title('Improved')
    text(print(m.better!))
  }
  if (see.includes('blocks')) {
    title('The blocks')
    const w = flow(m.draft![0])
    out.push({
      table: {
        columns: ['block', 'goes to', 'comes from', 'below'],
        rows: w.order.map((n) => [
          n,
          w.after.get(n)!.join(', ') || 'the end',
          w.before.get(n)!.join(', ') || 'the start',
          w.over.get(n) ?? '',
        ]),
      },
    })
  }
  if (see.includes('needed')) {
    title('Still needed')
    const w = flow(m.draft![0]),
      l = live(m.draft![0], w)
    out.push({
      table: {
        columns: ['block', 'at its start', 'at its end'],
        rows: w.order.map((n) => [
          n,
          [...l.in.get(n)!].map(shown).join(', '),
          [...l.out.get(n)!].map(shown).join(', '),
        ]),
      },
    })
  }
  if (see.includes('machine')) {
    title('Lantern’s words')
    text(listing(m.code!))
  }
  if (see.includes('pile')) {
    title('For the machine with a pile')
    for (const b of bytecode(m.tree, m.info!)) {
      if (b.name !== 'main') text(b.name + ':')
      b.code.forEach((c, i) => out.push({ out: `${String(i).padStart(3)}  ${spellCode(c)}` }))
    }
  }
  if (see.includes('cost')) {
    title('What it costs')
    out.push({
      table: {
        columns: ['way', 'steps', 'cycles'],
        rows: [
          ['walking the tree', stroll(m.tree, m.info!).steps, null],
          ['on a pile', runPile(bytecode(m.tree, m.info!)).steps, null],
          ['the draft', play(m.draft!).steps, null],
          ['the improved draft', play(m.better!).steps, null],
          ['Lantern', ran.steps, ran.cycles],
        ].map((r) => (r[2] === null ? [r[0], r[1], '—'] : r)) as (string | number)[][],
      },
    })
  }
  return out
}
// Light and darkness in a row become one picture. Everything else is text.
export function told(did: Did[]): Event[] {
  const out: Event[] = []
  for (const d of did) {
    if ('flash' in d || 'dark' in d) {
      const on = 'flash' in d,
        n = Math.max(0, on ? d.flash : (d as { dark: number }).dark),
        last = out.at(-1)
      if (last?.lamp) last.lamp.push([on, n])
      else out.push({ lamp: [[on, n]] })
    } else if ('show' in d) out.push({ out: d.show })
    else out.push({ error: { text: d.error } })
  }
  return out
}
