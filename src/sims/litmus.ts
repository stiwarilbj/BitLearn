// Tiny programs for two or more processors, and everything they can see. It tries every order.
//   textbook  everyone’s steps take turns, one after the other (sequential consistency)
//   intel     every processor writes into a notepad first, and the notes arrive in order (x86-TSO)
//   arm       a processor may also swap steps that don’t depend on each other (ARMv8: a write that
//             reaches the table is there for everybody at the same moment)
export type Name = 'x' | 'y' | 'z'
export type Step =
  | { do: 'write'; to: Name; value: number; release?: boolean }
  | { do: 'read'; of: Name; as: string; acquire?: boolean }
  | { do: 'fence' }
export type Machine = 'textbook' | 'intel' | 'arm'
export const machines: Machine[] = ['textbook', 'intel', 'arm']
type State = {
  table: Record<string, number>
  seen: Record<string, number>
  done: number[]
  pads: [Name, number][][]
}

// Must the earlier step be over before the later one can happen?
function first(a: Step, b: Step): boolean {
  if (a.do === 'fence' || b.do === 'fence') return true
  if (a.do === 'read' && a.acquire) return true
  if (b.do === 'write' && b.release) return true
  // An acquiring read doesn’t overtake a releasing write.
  if (a.do === 'write' && a.release && b.do === 'read' && b.acquire) return true
  const at = a.do === 'write' ? a.to : a.of,
    to = b.do === 'write' ? b.to : b.of
  // Reading back what you’ve just written yourself doesn’t have to wait for the table.
  return at === to && !(a.do === 'write' && b.do === 'read')
}
export function results(program: Step[][], machine: Machine): Record<string, number>[] {
  const seen = new Set<string>(),
    ends = new Map<string, Record<string, number>>()
  const go = (s: State) => {
    const key = JSON.stringify(s)
    if (seen.has(key)) return
    seen.add(key)
    let moved = false
    program.forEach((steps, p) => {
      if (s.pads[p].length) {
        const [[name, value], ...rest] = s.pads[p]
        moved = true
        go({
          ...s,
          table: { ...s.table, [name]: value },
          pads: s.pads.map((x, i) => (i === p ? rest : x)),
        })
      }
      steps.forEach((step, i) => {
        if ((s.done[p] >> i) & 1) return
        const before = steps.slice(0, i).filter((_, k) => !((s.done[p] >> k) & 1))
        if (machine === 'arm' ? before.some((a) => first(a, step)) : before.length) return
        if (step.do === 'fence' && s.pads[p].length) return
        const next: State = { ...s, done: s.done.map((d, k) => (k === p ? d | (1 << i) : d)) }
        if (step.do === 'write') {
          if (machine === 'intel')
            next.pads = s.pads.map((x, k) =>
              k === p ? [...x, [step.to, step.value] as [Name, number]] : x,
            )
          else next.table = { ...s.table, [step.to]: step.value }
        } else if (step.do === 'read') {
          // Your own newest write comes first, even if nobody else can see it yet.
          const mine =
            machine === 'intel'
              ? s.pads[p].findLast(([n]) => n === step.of)?.[1]
              : (
                  before.findLast((a) => a.do === 'write' && a.to === step.of) as
                    { value: number } | undefined
                )?.value
          next.seen = { ...s.seen, [step.as]: mine ?? s.table[step.of] ?? 0 }
        }
        moved = true
        go(next)
      })
    })
    if (!moved) {
      const end = Object.fromEntries(Object.entries(s.seen).sort(([a], [b]) => (a < b ? -1 : 1)))
      ends.set(JSON.stringify(end), end)
    }
  }
  go({ table: {}, seen: {}, done: program.map(() => 0), pads: program.map(() => []) })
  return [...ends.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, v]) => v)
}
// "x = 1; a = y; fence" becomes steps. ":rel" and ":acq" make a write or a read stricter.
export const read = (s: string): Step[] =>
  s
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      if (x === 'fence') return { do: 'fence' }
      const [, left, right, more] = x.match(/^(\w+) = (\w+)(:rel|:acq)?$/)!
      return /^\d+$/.test(right)
        ? { do: 'write', to: left as Name, value: +right, release: more === ':rel' || undefined }
        : { do: 'read', of: right as Name, as: left, acquire: more === ':acq' || undefined }
    })
export const can = (program: string[], machine: Machine, seen: Record<string, number>) =>
  results(program.map(read), machine).some((r) => Object.entries(seen).every(([k, v]) => r[k] === v))
