// A row of cells is a time line, a set of slots, or a compatibility matrix.
// Both the little experiments in the reader and the full workbench run this code.
export type Roles = [string, string, string]
export type Setup = { names?: Roles; variant?: number }
type Control = [label: string, max: number, start: number, min?: number]
type Row = [name: string, cells: string[], caption: string]
export type Trial = { rows: Row[]; trends?: number[][]; value: number; cost: number; why: string }
export type Model = {
  name: string
  about: string
  names: Roles
  metric: string
  expense: string
  controls: Control[]
  explain: string
  limit: string
  run: (n: Roles, k: number, x: number, y: number, z: number) => Trial
  target: (k: number) => number[]
}
const series = (size: number, f: (i: number) => string) => Array.from({ length: size }, (_, i) => f(i))
const slots = (size: number, used: number, mark = '•') => series(size, (i) => (i < used ? mark : ''))
const models = {
  saPath: {
    name: 'Critical path',
    about: 'Overlap two independent reads, then wait at the join.',
    names: ['Stock', 'Price', 'Quote'],
    metric: 'Elapsed ms',
    expense: 'Extra lanes',
    controls: [
      ['First job (ms)', 8, 7, 3],
      ['Overlap (ms)', 7, 0],
      ['Join work (ms)', 5, 3, 1],
    ],
    explain:
      'The first two jobs can share time. The final job needs both answers. Every square is one millisecond and the finish line moves with the slowest branch.',
    limit:
      'A second lane costs capacity. If the second read needs the first result, no overlap is safe.',
    run: ([a, b, c], k, x, y, z) => {
      const second = 3 + (k % 5),
        start = x - Math.min(y, x),
        join = Math.max(x, start + second),
        value = join + z
      const bar = (from: number, length: number) =>
        series(value, (i) => (i >= from && i < from + length ? '•' : ''))
      return {
        rows: [
          [a, bar(0, x), x + ' ms'],
          [b, bar(start, second), second + ' ms'],
          [c, bar(join, z), z + ' ms'],
        ],
        value,
        cost: +(y > 0),
        why:
          'The join opens at ' +
          join +
          ' ms. Overlap saves ' +
          (x + second - join) +
          ' ms against doing both in sequence. The last ' +
          z +
          ' ms still count.',
      }
    },
    target: (k) => [4 + (k % 3), 7, 1],
  },
  saCosts: {
    name: 'Break-even desk',
    about: 'Balance a fixed investment against a recurring bill.',
    names: ['Manual', 'Automated', 'Jobs'],
    metric: 'Savings',
    expense: 'Setup cost',
    controls: [
      ['Periods', 12, 2, 1],
      ['Setup cost', 60, 48, 18],
      ['New cost per period', 9, 7, 1],
    ],
    explain:
      'The first option charges per period. The second pays once up front and again for upkeep. Both totals use the same cost unit, whether dollars or hours.',
    limit:
      'This comparison assumes steady usage and no discounting. Short-lived features may retire before the lines ever cross.',
    run: ([a, b, c], k, x, y, z) => {
      const rate = 8 + (k % 6),
        old = rate * x,
        now = y + x * z,
        delta = rate - z
      const periods = Array.from({ length: 13 }, (_, i) => i)
      return {
        trends: [periods.map((i) => i * rate), periods.map((i) => y + i * z)],
        rows: [
          [a, series(x, (i) => String((i + 1) * rate)), String(old)],
          [b, series(x, (i) => String(y + (i + 1) * z)), String(now)],
          [c, series(x, (i) => String((i + 1) * delta - y)), 'saved'],
        ],
        value: old - now,
        cost: y,
        why:
          'First option costs ' +
          rate +
          ' each period. Second costs ' +
          y +
          ' plus ' +
          z +
          ' each period. ' +
          (delta > 0
            ? 'Break-even starts in period ' + Math.ceil(y / delta) + '.'
            : 'At this rate the setup cost is never recovered.'),
      }
    },
    target: (k) => [9 + (k % 4), 24 + (k % 7), 2],
  },
  saRipple: {
    name: 'Change ripple',
    about: 'Contain a change before every downstream module needs a patch.',
    names: ['Library', 'Adapters', 'Clients'],
    metric: 'Edits',
    expense: 'Boundaries',
    controls: [
      ['Direct users', 6, 4, 2],
      ['Protected users', 6, 0],
      ['Stable public API', 1, 0],
    ],
    explain:
      'One provider changes. Each unprotected direct user needs a patch. Its own clients need patches too unless that user keeps its public interface stable.',
    limit:
      'A boundary only contains changes it actually translates. A semantic change can travel straight through identical method signatures.',
    run: ([a, b, c], k, x, y, z) => {
      const direct = Math.max(0, x - y),
        width = 1 + (k % 2),
        outer = z ? 0 : direct * width
      return {
        rows: [
          [a, ['Δ'], '1 edit'],
          [b, series(x, (i) => (i < direct ? 'Δ' : '✓')), direct + ' edits'],
          [c, series(x * width, (i) => (i < outer ? 'Δ' : '✓')), outer + ' edits'],
        ],
        value: 1 + direct + outer,
        cost: Math.min(x, y) + z,
        why:
          direct +
          ' direct users still change. Each has ' +
          width +
          ' downstream ' +
          (width === 1 ? 'client' : 'clients') +
          '. ' +
          (z
            ? 'Their public contract absorbs the change.'
            : 'A changed interface also reaches those clients.'),
      }
    },
    target: (k) => [3 + (k % 4), 1 + (k % 2), 1],
  },
  saMatrix: {
    name: 'Mixed releases',
    about: 'Roll a writer and its readers forward independently.',
    names: ['Source', 'Consumer', 'Export'],
    metric: 'Broken pairs',
    expense: 'Bridges',
    controls: [
      ['New writers', 4, 3],
      ['New readers', 4, 1],
      ['Read both formats', 1, 0],
    ],
    explain:
      'Four writers send records to four readers. Old readers understand only the old format. Updated readers can optionally retain a translation for the old format.',
    limit:
      'A working pair proves format compatibility here. It cannot tell you whether both sides still mean the same thing by a value.',
    run: ([a, b, c], k, x, y, z) => {
      let value = 0
      const rows: Row[] = Array.from({ length: 4 }, (_, i) => {
        const cells = series(4, (j) => {
          const ok = i < x === j < y || (z === 1 && j < y)
          if (!ok) value++
          return ok ? '✓' : '×'
        })
        return [a + ' ' + (i + 1), cells, i < x ? 'new' : 'old']
      })
      return {
        rows,
        value,
        cost: z,
        why:
          b +
          ' reads the first two columns and ' +
          c +
          ' the last two. ' +
          y +
          ' of the four readers use the new version, starting at the left. ' +
          (16 - value) +
          ' of 16 routes work.',
      }
    },
    target: (k) => [1 + (k % 3), 4, 1],
  },
  saLedger: {
    name: 'Replay ledger',
    about: 'Trace duplicates and gaps in an ordered stream of changes.',
    names: ['Sender', 'Relay', 'Record'],
    metric: 'Wrong steps',
    expense: 'Held events',
    controls: [
      ['Duplicate copies', 4, 2, 1],
      ['Remember IDs', 1, 0],
      ['Wait for gaps', 1, 0],
    ],
    explain:
      'Events carry a consecutive number. A delayed event swaps places with the next one and one delivery repeats. Compare arrival order with the changes actually applied.',
    limit:
      'Waiting for a gap preserves order but missing events may never arrive. A live system needs a timeout and a source for recovery.',
    run: ([a, b, c], k, x, y, z) => {
      const n = 5 + (k % 4),
        expected = Array.from({ length: n }, (_, i) => i + 1),
        input = expected.slice(),
        at = 1 + (k % (n - 2))
      input.splice(at, 2, at + 2, at + 1)
      input.splice(1, 0, ...Array(x).fill(1))
      const seen = new Set<number>(),
        pending: number[] = [],
        applied: number[] = []
      let peak = 0,
        next = 1
      const marks = input.map((i) => {
        if (y && seen.has(i)) return '−'
        seen.add(i)
        if (!z) {
          applied.push(i)
          return String(i)
        }
        if (i > next) {
          pending.push(i)
          peak = Math.max(peak, pending.length)
          return '…'
        }
        applied.push(i)
        if (i === next) next++
        while (pending.includes(next)) applied.push(...pending.splice(pending.indexOf(next++), 1))
        return String(i)
      })
      const value =
        expected.filter((id, i) => applied[i] !== id).length + Math.max(0, applied.length - n)
      return {
        rows: [
          [a, input.map(String), 'in'],
          [b, marks, 'filter'],
          [c, applied.map(String), 'out'],
        ],
        value,
        cost: peak,
        why:
          'Expected ' +
          expected.join(' · ') +
          '. A minus drops a repeat. Dots hold an early arrival. ' +
          (pending.length ? pending.length + ' still waiting.' : 'The holding area is empty.'),
      }
    },
    target: (k) => [1 + (k % 4), 1, 1],
  },
  saQueue: {
    name: 'Burst and drain',
    about: 'Follow a burst through eight turns of a bounded work queue.',
    names: ['Jobs', 'Workers', 'Done'],
    metric: 'Left over',
    expense: 'Rejected',
    controls: [
      ['Jobs per turn', 7, 5, 2],
      ['Workers', 8, 2, 1],
      ['Waiting room', 24, 6, 2],
    ],
    explain:
      'The first two turns bring double arrivals. Each worker handles one job per turn. After service, anything beyond the waiting room is rejected.',
    limit:
      'A short queue can mean fast service or many rejected requests. Always read the two counters together.',
    run: ([a, b, c], k, x, y, z) => {
      let value = 0,
        cost = 0
      const arrivals: string[] = [],
        queue: string[] = [],
        served: string[] = []
      for (let i = 0; i < 8; i++) {
        const count = i < 2 ? x * 2 : x,
          done = Math.min(value + count, y)
        value += count - done
        cost += Math.max(0, value - z)
        value = Math.min(z, value)
        arrivals.push(String(count))
        queue.push(String(value))
        served.push(String(done))
      }
      return {
        rows: [
          [a, arrivals, 'in'],
          [b, queue, 'waiting'],
          [c, served, 'done'],
        ],
        value,
        cost,
        why:
          'Across eight turns ' +
          10 * x +
          ' arrived and ' +
          (10 * x - value - cost) +
          ' finished. ' +
          (y >= x
            ? 'Spare service after the burst is ' + (y - x)
            : 'After the burst demand still exceeds capacity by ' + (x - y)) +
          ' per turn.',
      }
    },
    target: (k) => [3 + (k % 4), 8, 12],
  },
  saReserve: {
    name: 'Reserved capacity',
    about: 'Share a finite pool while protecting urgent work.',
    names: ['Batch', 'Priority', 'Idle'],
    metric: 'Urgent missed',
    expense: 'Idle slots',
    controls: [
      ['Batch demand', 14, 12, 6],
      ['Reserved slots', 10, 0],
      ['Urgent demand', 8, 6, 2],
    ],
    explain:
      'Batch work takes slots first. A hard reservation keeps some free for an urgent lane. Unused reserved slots stay idle until the next turn.',
    limit:
      'A reservation protects a minimum. It cannot guarantee a deadline when even the protected workload exceeds the available capacity.',
    run: ([a, b, c], k, x, y, z) => {
      const size = 10 + (k % 4),
        batch = Math.min(x, size - y),
        urgent = Math.min(z, size - batch),
        idle = size - batch - urgent
      return {
        rows: [
          [a, slots(size, batch), batch + ' used'],
          [b, series(size, (i) => (i >= batch && i < batch + urgent ? '•' : '')), urgent + ' used'],
          [c, series(size, (i) => (i >= batch + urgent ? '○' : '')), idle + ' idle'],
        ],
        value: z - urgent,
        cost: idle,
        why:
          size +
          ' slots total. ' +
          (x - batch) +
          ' batch jobs wait. ' +
          urgent +
          ' of ' +
          z +
          ' urgent jobs have a slot.',
      }
    },
    target: (k) => [14, 3 + (k % 5), 3 + (k % 5)],
  },
  saCanary: {
    name: 'Canary microscope',
    about: 'Compare the small trial group with the whole release.',
    names: ['Current', 'Candidate', 'Audit'],
    metric: 'Detected',
    expense: 'Exposed',
    controls: [
      ['Trial groups', 10, 1, 1],
      ['Alarm threshold (%)', 30, 25, 1],
      ['Watch trial alone', 1, 0],
    ],
    explain:
      'Each group has ten attempts. The stable path succeeds. A fixed number fail in each trial group. A global average can hide a bad change.',
    limit:
      'These groups are deliberately uniform. A production decision needs enough attempts and a baseline matched for workload and time.',
    run: ([a, b, c], k, x, y, z) => {
      const failures = 1 + (k % 2),
        global = x * failures,
        local = 10 * failures,
        rate = z ? local : global
      return {
        rows: [
          [a, series(10, (i) => (i < x ? '' : '✓')), 'stable'],
          [b, series(10, (i) => (i < x ? '×' : '')), 'trial'],
          [c, series(10, (i) => (i < x ? String(failures) : '0')), 'errors'],
        ],
        value: +(rate >= y),
        cost: x * 10,
        why:
          'Trial error rate ' +
          local +
          '%, overall ' +
          global +
          '%. Watching ' +
          rate +
          '% against ' +
          y +
          '% ' +
          (rate >= y ? 'stops expansion.' : 'allows expansion.'),
      }
    },
    target: (k) => [1 + (k % 2), 9, 1],
  },
  saAccess: {
    name: 'Permission grid',
    about: 'Constrain a role by ownership and the active scope.',
    names: ['Member', 'Editor', 'Owner'],
    metric: 'Excess grants',
    expense: 'Missing grants',
    controls: [
      ['Role level', 3, 3, 1],
      ['Check scope', 1, 0],
      ['Check ownership', 1, 0],
    ],
    explain:
      'Rows are three actors in a practice policy. The first may read their own item. The second may also edit it. The last manages all local items. Outside access is always denied.',
    limit:
      'The grid is a sample policy. Real permissions come from the business owner and must apply to both individual operations and bulk exports.',
    run: (names, k, x, y, z) => {
      let value = 0,
        cost = 0
      const rows: Row[] = names.map((name, i) => [
        name,
        series(4, (j) => {
          const required = j === 0 || (j === 1 && i >= 1) || (j === 2 && i === 2)
          const power = Math.min(i + 1, x),
            granted =
              j === 0 || (j === 1 && power >= 2) || (j === 2 && (!z || power === 3)) || (j === 3 && !y)
          if (granted && !required) {
            value++
            return '×'
          }
          if (required && !granted) {
            cost++
            return '−'
          }
          return granted ? '✓' : '·'
        }),
        'role ' + (i + 1),
      ])
      return {
        rows,
        value,
        cost,
        why: 'Columns read own, edit own, manage others and read outside. ✓ allowed, · denied, × too broad, − missing.',
      }
    },
    target: () => [3, 1, 1],
  },
  saTests: {
    name: 'Rehearsal budget',
    about: 'Combine focused checks to cover three risks within a time limit.',
    names: ['Price', 'Stock', 'Sale'],
    metric: 'Uncovered',
    expense: 'Minutes',
    controls: [
      ['First check', 1, 0],
      ['Second check', 1, 0],
      ['Full rehearsal', 1, 1],
    ],
    explain:
      'Each row is a risk. The first two columns represent focused checks. A full rehearsal reaches all three at higher cost. Pick checks within the time budget.',
    limit:
      'A check only covers the failure it can actually detect. Periodically introduce a harmless fault in a test environment to verify that the check notices.',
    run: (names, k, x, y, z) => {
      let value = 0
      const cost = (2 + (k % 3)) * x + 3 * y + 10 * z
      const rows: Row[] = names.map((name, i) => {
        const cells = [i !== k % 3, i !== (k + 1) % 3, true].map((covers, j) =>
          covers ? ([x, y, z][j] ? '✓' : '○') : '',
        )
        const covered = cells.includes('✓')
        if (!covered) value++
        return [name, cells, covered ? 'covered' : 'gap']
      })
      return {
        rows,
        value,
        cost,
        why:
          'A circle is available coverage. A check mark is active. The three checks cost ' +
          (2 + (k % 3)) +
          ', 3 and 10 minutes respectively.',
      }
    },
    target: () => [1, 1, 0],
  },
} satisfies Record<string, Model>
export type Lab = keyof typeof models
export const labFor = (name: Lab): Model => models[name]
export function start(m: Model, k: number) {
  const a = m.controls.map((c) => c[2])
  if (m === models.saPath) a[0] = 5 + (k % 4)
  if (m === models.saQueue) a[0] = 4 + (k % 4)
  if (m === models.saRipple) a[0] = 3 + (k % 4)
  if (m === models.saMatrix) a[0] = 2 + (k % 3)
  return a
}
export function evaluate(m: Model, { names = m.names, variant = 0 }: Setup, [x, y, z]: number[]) {
  return m.run(names, variant, x, y, z)
}
