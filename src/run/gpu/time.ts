import type { Did } from './machine.ts'

// How long a kernel takes on the practice GPU. It has four cores, and each one starts one instruction per
// cycle, for whichever of its warps is ready. A result is there after four cycles, shared memory answers
// after 30, and the large memory after 400. It delivers one line of 128 bytes per cycle, for all cores
// together. At 1 GHz, a thousand cycles are a microsecond.
export type Chip = {
  cores: number
  slots: number
  far: number
  near: number
  pipe: number
  every: number
}
export const practice: Chip = { cores: 4, slots: 16, far: 400, near: 30, pipe: 4, every: 1 }

type Walker = { did: Did; at: number; block: Group; core: Core }
type Group = { warps: number; open: number; waiting: Walker[]; latest: number }
type Core = { free: number; room: number }

// The earliest one comes out first.
class Heap {
  a: [number, Walker][] = []
  push(t: number, w: Walker) {
    const { a } = this
    let i = a.push([t, w]) - 1
    for (let up = (i - 1) >> 1; i && a[up][0] > a[i][0]; i = up, up = (i - 1) >> 1)
      [a[up], a[i]] = [a[i], a[up]]
  }
  pop() {
    const { a } = this,
      top = a[0],
      end = a.pop()!
    if (a.length) {
      a[0] = end
      for (let i = 0; ;) {
        let k = 2 * i + 1
        if (k >= a.length) break
        if (k + 1 < a.length && a[k + 1][0] < a[k][0]) k++
        if (a[k][0] >= a[i][0]) break
        ;[a[k], a[i]] = [a[i], a[k]]
        i = k
      }
    }
    return top
  }
}
export function cycles(blocks: Did[][], chip: Chip = practice): number {
  const heap = new Heap(),
    // A block that's larger than a core gets one for itself.
    most = Math.max(chip.slots, ...blocks.map((b) => b.length)),
    cores: Core[] = Array.from({ length: chip.cores }, () => ({ free: 0, room: most }))
  let next = 0,
    memory = 0,
    end = 0
  const fill = (t: number) => {
    while (next < blocks.length) {
      const b = blocks[next],
        core = cores.reduce((a, c) => (c.room > a.room ? c : a))
      if (core.room < b.length) return
      next++
      core.room -= b.length
      const block: Group = { warps: b.length, open: b.length, waiting: [], latest: t }
      for (const did of b) heap.push(t, { did, at: 0, block, core })
    }
  }
  const release = (b: Group) => {
    if (!b.waiting.length || b.waiting.length < b.open) return
    for (const w of b.waiting) heap.push(b.latest, w)
    b.waiting = []
  }
  fill(0)
  while (heap.a.length) {
    const [t, w] = heap.pop(),
      { block, core } = w
    end = Math.max(end, t)
    const step = w.did[w.at++]
    if (!step) {
      block.open--
      block.latest = Math.max(block.latest, t)
      if (!block.open) {
        core.room += block.warps
        fill(t)
      } else release(block)
      continue
    }
    const [kind, n] = step
    if (kind === 'work') {
      const from = Math.max(t, core.free)
      core.free = from + n
      heap.push(from + n * chip.pipe, w)
    } else if (kind === 'far') {
      const from = Math.max(t, memory)
      memory = from + n * chip.every
      heap.push(memory + chip.far, w)
    } else if (kind === 'near') heap.push(t + chip.near, w)
    else {
      block.waiting.push(w)
      block.latest = Math.max(block.latest, t)
      release(block)
    }
  }
  return end
}
