// A small processor with eight registers and 16 cells of memory. The stack starts behind the last cell.
export type Op = { name: string; args: string[]; line: number }
export type Cpu = {
  pc: number
  regs: number[]
  mem: number[]
  sp: number
  flag: number
  note: string
  reg: number
  cell: number
  halted: boolean
}
const shapes: Record<string, string> = {
  MOV: 'rv',
  LOAD: 'ra',
  STORE: 'ra',
  ADD: 'rrv',
  SUB: 'rrv',
  MUL: 'rrv',
  AND: 'rrv',
  OR: 'rrv',
  XOR: 'rrv',
  SHL: 'rrv',
  SHR: 'rrv',
  CMP: 'rv',
  JUMP: 'l',
  BEQ: 'l',
  BNE: 'l',
  BLT: 'l',
  BGT: 'l',
  BLE: 'l',
  BGE: 'l',
  CALL: 'l',
  RET: '',
  PUSH: 'r',
  POP: 'r',
  NOP: '',
  HALT: '',
}
export const words = Object.keys(shapes)
export function assemble(code: string) {
  const ops: Op[] = [],
    labels: Record<string, number> = {}
  const rows = code.split('\n')
  for (const [i, raw] of rows.entries()) {
    let text = raw.replace(/#.*/, '').trim()
    const label = text.match(/^(\w+):\s*/)
    if (label) {
      labels[label[1].toLowerCase()] = ops.length
      text = text.slice(label[0].length)
    }
    if (!text) continue
    const [, name, rest] = text.match(/^(\S+)\s*(.*)$/)!
    ops.push({
      name: name.toUpperCase(),
      args: rest ? rest.split(',').map((a) => a.trim()) : [],
      line: i,
    })
  }
  for (const op of ops) {
    const want = shapes[op.name],
      where = `Line ${op.line + 1}: `
    if (want === undefined)
      return { ops, labels, error: `${where}“${op.name}” isn’t one of its instructions.` }
    if (op.args.length !== want.length)
      return {
        ops,
        labels,
        error: `${where}${op.name} needs ${want.length || 'no'} ${want.length === 1 ? 'value' : 'values'} after it.`,
      }
    for (const [k, kind] of [...want].entries()) {
      const a = op.args[k]
      const fine =
        kind === 'r'
          ? /^R[0-7]$/i.test(a)
          : kind === 'v'
            ? /^(R[0-7]|-?\d+)$/i.test(a)
            : kind === 'a'
              ? /^(\d+|\[\s*R[0-7]\s*([+-]\s*(\d+|R[0-7])\s*)?\])$/i.test(a)
              : a.toLowerCase() in labels
      if (!fine)
        return {
          ops,
          labels,
          error:
            where +
            {
              r: `“${a}” should be a register, R0 to R7.`,
              v: `“${a}” should be a register or a number.`,
              a: `“${a}” should be a cell such as 4, [R2] or [R2 + 1].`,
              l: `there’s no line with the label “${a}”.`,
            }[kind]!,
        }
    }
  }
  if (!ops.length) return { ops, labels, error: 'There’s nothing to run yet.' }
  return { ops, labels }
}
const kind = (a: string) => /^R\d$/i.test(a)
export function runCode(code: string, memory: number[] = [], limit = 600) {
  const { ops, labels, error } = assemble(code)
  let s: Cpu = {
    pc: 0,
    regs: Array(8).fill(0),
    mem: Array.from({ length: 16 }, (_, i) => memory[i] ?? 0),
    sp: 16,
    flag: 0,
    note: 'Ready. The first line is next.',
    reg: -1,
    cell: -1,
    halted: false,
  }
  const states = [s],
    trace: { at: number; jumped: boolean }[] = []
  if (error) return { ops, labels, error, states, trace }
  while (!s.halted && states.length <= limit) {
    const op = ops[s.pc]
    if (!op) {
      states.push(
        (s = { ...s, note: 'The program has reached its end.', reg: -1, cell: -1, halted: true }),
      )
      break
    }
    const n: Cpu = { ...s, regs: [...s.regs], mem: [...s.mem], pc: s.pc + 1, reg: -1, cell: -1 }
    const value = (a: string) => (kind(a) ? s.regs[+a[1]] : +a)
    const [x, y, z] = op.args
    const put = (r: string, v: number, note: string) => {
      n.reg = +r[1]
      n.regs[n.reg] = v | 0
      n.note = note
    }
    const cell = (a: string) => {
      if (!a.startsWith('[')) return +a
      const [, r, sign, by] = a.match(/^\[\s*(R\d)\s*(?:([+-])\s*(\w+)\s*)?\]$/i)!
      return value(r) + (by ? (sign === '-' ? -1 : 1) * value(by) : 0)
    }
    const stop = (note: string) => {
      states.push({ ...s, note, halted: true, reg: -1, cell: -1 })
      return { ops, labels, error: note, states, trace }
    }
    const jump = () => (n.pc = labels[x.toLowerCase()])
    const name = op.name
    let jumped = false
    if (name === 'MOV') put(x, value(y), `${x} becomes ${value(y)}.`)
    else if (name === 'LOAD' || name === 'STORE') {
      const at = cell(y)
      if (!(at >= 0 && at < 16))
        return stop(`Line ${op.line + 1} asks for cell ${at}, but there are only cells 0 to 15.`)
      n.cell = at
      if (name === 'LOAD') put(x, s.mem[at], `Cell ${at} holds ${s.mem[at]}, which goes to ${x}.`)
      else {
        n.mem[at] = value(x)
        n.note = `The ${value(x)} from ${x} goes to cell ${at}.`
      }
    } else if (z !== undefined) {
      const a = value(y),
        b = value(z)
      const [v, sign] = {
        ADD: [a + b, '+'],
        SUB: [a - b, '−'],
        MUL: [Math.imul(a, b), '×'],
        AND: [a & b, 'and'],
        OR: [a | b, 'or'],
        XOR: [a ^ b, 'xor'],
        SHL: [a << b, 'shifted left by'],
        SHR: [a >>> b, 'shifted right by'],
      }[name] as [number, string]
      put(x, v, `${a} ${sign} ${b} is ${v | 0}, which goes to ${x}.`)
    } else if (name === 'CMP') {
      n.flag = Math.sign(value(x) - value(y))
      n.note = `${value(x)} is ${['smaller than', 'equal to', 'larger than'][n.flag + 1]} ${value(y)}. The flags remember it.`
    } else if (name === 'CALL') {
      if (s.sp < 1) return stop('The stack is full. The calls never came back.')
      n.sp = s.sp - 1
      n.mem[n.sp] = s.pc + 1
      n.cell = n.sp
      jump()
      jumped = true
      n.note = `Line ${(ops[s.pc + 1]?.line ?? op.line + 1) + 1} is noted on the stack, and it jumps to ${x}.`
    } else if (name === 'RET' || name === 'POP') {
      if (s.sp > 15) return stop('The stack is empty, so there’s nothing to take.')
      n.sp = s.sp + 1
      n.cell = s.sp
      if (name === 'POP') put(x, s.mem[s.sp], `The top of the stack, ${s.mem[s.sp]}, goes to ${x}.`)
      else {
        n.pc = s.mem[s.sp]
        jumped = true
        n.note = `Back to line ${(ops[n.pc]?.line ?? op.line) + 1}, as noted on the stack.`
      }
    } else if (name === 'PUSH') {
      if (s.sp < 1) return stop('The stack is full.')
      n.sp = s.sp - 1
      n.mem[n.sp] = value(x)
      n.cell = n.sp
      n.note = `${value(x)} is put on the stack, in cell ${n.sp}.`
    } else if (name === 'HALT') {
      n.pc = s.pc
      n.halted = true
      n.note = 'The processor stops.'
    } else if (name === 'NOP') n.note = 'Nothing happens in this step.'
    else {
      jumped = {
        JUMP: true,
        BEQ: s.flag === 0,
        BNE: s.flag !== 0,
        BLT: s.flag < 0,
        BGT: s.flag > 0,
        BLE: s.flag <= 0,
        BGE: s.flag >= 0,
      }[name]!
      if (jumped) jump()
      n.note = jumped
        ? `It jumps to ${x}.`
        : 'The condition isn’t true, so it goes on with the next line.'
    }
    trace.push({ at: s.pc, jumped })
    states.push((s = n))
  }
  return { ops, labels, error: undefined, states, trace }
}

// Five stages, one instruction at a time in each of them. Registers are written in the first half of
// a cycle and read in the second.
export type Lane = {
  at: number
  F: number
  D: number
  E: number
  M: number
  W: number
  ghost?: boolean
  why?: string
}
const reads = (op: Op) => {
  const regs = op.args
    .flatMap((a, i) =>
      i === 0 && !['CMP', 'STORE', 'PUSH'].includes(op.name) ? [] : (a.match(/R\d/gi) ?? []),
    )
    .map((r) => r.toUpperCase())
  if (/^B/.test(op.name)) regs.push('flags')
  if (/^(CALL|RET|PUSH|POP)$/.test(op.name)) regs.push('SP')
  return regs
}
const writes = (op: Op) => [
  ...(/^(CMP|STORE|PUSH|JUMP|B..|CALL|RET|NOP|HALT)$/.test(op.name) ? [] : [op.args[0].toUpperCase()]),
  ...(op.name === 'CMP' ? ['flags'] : []),
  ...(/^(CALL|RET|PUSH|POP)$/.test(op.name) ? ['SP'] : []),
]
export function pipeline(code: string, forward: boolean, guess: boolean, limit = 14) {
  const { ops, trace, error } = runCode(code)
  const lanes: Lane[] = [],
    ready: Record<string, { by: Lane; op: Op }> = {}
  let last: Lane | undefined,
    from = 0,
    stalls = 0,
    flushed = 0
  for (const t of trace.slice(0, limit)) {
    const op = ops[t.at]
    const D0 = Math.max((last ? last.D : -1) + 1, 1)
    const F = last ? Math.max(last.F + 1, from) : 0
    const enter = Math.max(F + 1, last ? D0 : 1)
    let D = enter,
      why: string | undefined
    for (const r of reads(op)) {
      const w = ready[r]
      if (!w) continue
      const need = !forward
        ? w.by.W
        : w.op.name === 'LOAD' || (w.op.name === 'POP' && r !== 'SP')
          ? w.by.M
          : w.by.E
      if (need > D) {
        D = need
        why = `${op.name} in line ${op.line + 1} waits for ${r}.`
      }
    }
    stalls += D - enter
    const lane: Lane = { at: t.at, F, D, E: D + 1, M: D + 2, W: D + 3, why }
    lanes.push(lane)
    writes(op).forEach((r) => (ready[r] = { by: lane, op }))
    from = F + 1
    if (t.jumped && !guess) {
      // Two instructions behind the jump were fetched for nothing.
      from = lane.E + 1
      flushed += 2
      ;[1, 2].forEach((k) => {
        const g = t.at + k
        if (ops[g])
          lanes.push({
            at: g,
            F: lane.D + k - 1,
            D: k === 1 ? lane.E : -1,
            E: -1,
            M: -1,
            W: -1,
            ghost: true,
          })
      })
    }
    last = lane
  }
  return {
    ops,
    lanes,
    error,
    cycles: last ? last.W + 1 : 0,
    stalls,
    flushed,
    count: Math.min(limit, trace.length),
  }
}

// A cache for a board of 8 by 8 numbers. Sizes are counted in numbers.
export type Hit = { cell: number; hit: boolean; set: number; way: number; out?: number }
export function cacheRun(path: number[], size: number, ways: number, block: number) {
  const sets = Math.max(1, size / block / ways),
    slots: { tag: number; last: number }[][] = Array.from({ length: sets }, () => [])
  const log: Hit[] = path.map((cell, t) => {
    const tag = Math.floor(cell / block),
      set = tag % sets,
      s = slots[set]
    let way = s.findIndex((x) => x?.tag === tag),
      out: number | undefined
    const hit = way >= 0
    if (!hit) {
      way = s.length < ways ? s.length : s.reduce((b, x, i) => (x.last < s[b].last ? i : b), 0)
      out = s[way]?.tag
      s[way] = { tag, last: t }
    } else s[way].last = t
    return { cell, hit, set, way, out }
  })
  return { log, sets, slots }
}
export const walks = {
  rows: Array.from({ length: 64 }, (_, i) => i),
  columns: Array.from({ length: 64 }, (_, i) => (i % 8) * 8 + Math.floor(i / 8)),
  blocks: Array.from({ length: 64 }, (_, i) => {
    const [b, k] = [Math.floor(i / 16), i % 16]
    return (Math.floor(b / 2) * 4 + (k % 4)) * 8 + (b % 2) * 4 + Math.floor(k / 4)
  }),
  pair: Array.from({ length: 32 }, (_, i) => (i % 2) * 32 + ((i >> 1) % 8)),
  random: [
    37, 4, 58, 12, 41, 26, 9, 63, 18, 50, 2, 33, 45, 7, 29, 56, 14, 39, 22, 60, 5, 48, 31, 11, 53, 20,
    42, 0, 27, 62, 16, 35,
  ],
}

// Eight bits, read in five ways.
export function reading(bits: number, kind: 'plain' | 'signed' | 'hex' | 'fixed' | 'float') {
  if (kind === 'signed') return bits > 127 ? bits - 256 : bits
  if (kind === 'fixed') return bits / 16
  if (kind !== 'float') return bits
  const sign = bits > 127 ? -1 : 1,
    power = (bits >> 4) & 7,
    digits = (bits & 15) / 16
  if (power === 7) return digits ? NaN : sign * Infinity
  return sign * (power ? (1 + digits) * 2 ** (power - 3) : digits * 2 ** -2)
}

// MSI for three cores. Core and action, for one line or for two separate ones.
export type Copy = 'M' | 'S' | 'I'
export type Lines = {
  state: Copy[][]
  value: number[][]
  ram: number[]
  messages: number
  said: string
  free: number
}
export const cold = (): Lines => ({
  state: [
    ['I', 'I', 'I'],
    ['I', 'I', 'I'],
  ],
  value: [
    [0, 0, 0],
    [0, 0, 0],
  ],
  ram: [0, 0],
  messages: 0,
  free: 0,
  said: 'Nobody has a copy yet.',
})
export function use(old: Lines, core: number, write: boolean, line = 0): Lines {
  const s = structuredClone(old),
    st = s.state[line],
    v = s.value[line],
    who = 'ABC'[core]
  const owner = st.findIndex((x, i) => x === 'M' && i !== core)
  const others = st.map((x, i) => (x !== 'I' && i !== core ? 'ABC'[i] : '')).filter(Boolean)
  if (write ? st[core] === 'M' : st[core] !== 'I') {
    s.free++
    if (write) v[core]++
    s.said = `${who} ${write ? 'owns the line and just writes' : 'has a copy and just reads'}. Nobody else notices.`
    return s
  }
  if (owner >= 0) {
    s.ram[line] = v[owner]
    s.messages++
  }
  s.messages++
  const newest = s.ram[line]
  if (write) {
    st.fill('I')
    st[core] = 'M'
    v[core] = newest + 1
    s.said = others.length
      ? `${who} wants to write, so the ${others.length > 1 ? 'copies' : 'copy'} of ${others.join(' and ')} ${others.length > 1 ? 'become' : 'becomes'} invalid.`
      : `${who} fetches the line and owns it now.`
  } else {
    if (owner >= 0) st[owner] = 'S'
    st[core] = 'S'
    v[core] = newest
    s.said =
      owner >= 0
        ? `${'ABC'[owner]} hands over the new value, and both share it now.`
        : `${who} fetches a copy from memory.`
  }
  return s
}

// Branch predictors. T is taken.
export type Guess = { said: boolean; right: boolean; state: number }
export function predict(pattern: boolean[], kind: 'taken' | 'one' | 'two' | 'history'): Guess[] {
  let last = true,
    two = 2,
    past = 3
  const table = [2, 2, 2, 2]
  const move = (n: number, up: boolean) => Math.max(0, Math.min(3, n + (up ? 1 : -1)))
  return pattern.map((t) => {
    const state = kind === 'one' ? +last : kind === 'two' ? two : kind === 'history' ? table[past] : 3
    const said = kind === 'taken' || (kind === 'one' ? last : state > 1)
    last = t
    two = move(two, t)
    table[past] = move(table[past], t)
    past = ((past << 1) | +t) & 3
    return { said, right: said === t, state }
  })
}

// Circuits: inputs, gates in a grid and outputs. A wire goes from one part to a pin of another.
export type GateKind = 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR'
export type Gate = { id: string; kind: GateKind; at: number }
export type Wire = { from: string; to: string; pin: number }
export type Board = { inputs: string[]; outputs: string[]; gates: Gate[]; wires: Wire[] }
const board = (inputs: string, outputs: string, gates: string, wires: string): Board => ({
  inputs: inputs.split(' '),
  outputs: outputs.split(' '),
  // "g1:AND@4" is an AND gate in place 4.
  gates: gates
    .split(' ')
    .filter(Boolean)
    .map((g) => {
      const [, id, kind, at] = g.match(/^(\w+):(\w+)@(\d+)$/)!
      return { id, kind: kind as GateKind, at: +at }
    }),
  // "a>g1.0" leads from a to the first pin of g1.
  wires: wires
    .split(' ')
    .filter(Boolean)
    .map((w) => {
      const [, from, to, pin] = w.match(/^(\w+)>(\w+)\.(\d)$/)!
      return { from, to, pin: +pin }
    }),
})
export type Plan = {
  name: string
  board: Board
  kinds: GateKind[]
  want?: (v: boolean[]) => boolean[]
  say: string
}
const all: GateKind[] = ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR']
const plus = (n: number, k: number) => Array.from({ length: k }, (_, i) => !!((n >> i) & 1))
export const circuits: Record<string, Plan> = {
  free: {
    name: 'Your own',
    kinds: all,
    say: 'Build whatever you like.',
    board: board('a b c', 'out', 'g1:AND@1 g2:OR@5', 'a>g1.0 b>g1.1 g1>g2.0 c>g2.1 g2>out.0'),
  },
  xor: {
    name: 'Exactly one',
    kinds: ['AND', 'OR', 'NOT'],
    say: 'The lamp should be on if exactly one switch is on.',
    want: ([a, b]) => [a !== b],
    board: board(
      'a b',
      'out',
      'g1:OR@1 g2:AND@2 g3:NOT@6 g4:AND@9',
      'a>g1.0 b>g1.1 a>g2.0 b>g2.1 g2>g3.0 g1>g4.0 g3>g4.1 g4>out.0',
    ),
  },
  nand: {
    name: 'Only NAND',
    kinds: ['NAND'],
    say: 'Build an OR, although you only have NAND gates.',
    want: ([a, b]) => [a || b],
    board: board(
      'a b',
      'out',
      'g1:NAND@0 g2:NAND@3 g3:NAND@5',
      'a>g1.0 a>g1.1 b>g2.0 b>g2.1 g1>g3.0 g2>g3.1 g3>out.0',
    ),
  },
  pick: {
    name: 'Choose one of two',
    kinds: ['AND', 'OR', 'NOT'],
    say: 'If s is off, the lamp should follow a. If s is on, it should follow b.',
    want: ([a, b, s]) => [s ? b : a],
    board: board(
      'a b s',
      'out',
      'g1:NOT@3 g2:AND@4 g3:AND@6 g4:OR@9',
      's>g1.0 a>g2.0 g1>g2.1 b>g3.0 s>g3.1 g2>g4.0 g3>g4.1 g4>out.0',
    ),
  },
  half: {
    name: 'Add two bits',
    kinds: all,
    say: 'Two bits are added. The lamps show the sum and the carry.',
    want: ([a, b]) => plus(+a + +b, 2),
    board: board(
      'a b',
      'sum carry',
      'g1:XOR@4 g2:AND@6',
      'a>g1.0 b>g1.1 a>g2.0 b>g2.1 g1>sum.0 g2>carry.0',
    ),
  },
  full: {
    name: 'Add three bits',
    kinds: all,
    say: 'The third bit is the carry from the column on the right.',
    want: ([a, b, c]) => plus(+a + +b + +c, 2),
    board: board(
      'a b c',
      'sum carry',
      'g1:XOR@0 g2:XOR@4 g3:AND@6 g4:AND@3 g5:OR@10',
      'a>g1.0 b>g1.1 g1>g2.0 c>g2.1 g1>g3.0 c>g3.1 a>g4.0 b>g4.1 g3>g5.0 g4>g5.1 g2>sum.0 g5>carry.0',
    ),
  },
  ripple: {
    name: 'Add two-bit numbers',
    kinds: all,
    say: 'Two numbers with two bits each. The carry moves on from one column to the next.',
    want: ([a0, b0, a1, b1]) => plus(+a0 + +b0 + 2 * (+a1 + +b1), 3),
    board: board(
      'a0 b0 a1 b1',
      's0 s1 s2',
      'g1:XOR@0 g2:AND@1 g3:XOR@2 g4:AND@3 g5:XOR@5 g6:AND@6 g7:OR@11',
      'a0>g1.0 b0>g1.1 a0>g2.0 b0>g2.1 a1>g3.0 b1>g3.1 a1>g4.0 b1>g4.1 g2>g5.0 g3>g5.1 g2>g6.0 g3>g6.1 g6>g7.0 g4>g7.1 g1>s0.0 g5>s1.0 g7>s2.0',
    ),
  },
  latch: {
    name: 'A bit that remembers',
    kinds: ['NOR', 'NOT', 'AND', 'OR'],
    say: 'Two gates hold on to each other. Switch set on and off again, and the lamp stays on.',
    board: board('reset set', 'q', 'g1:NOR@4 g2:NOR@6', 'reset>g1.0 set>g2.1 g1>g2.0 g2>g1.1 g1>q.0'),
  },
}
const logic: Record<GateKind, (a: boolean, b: boolean) => boolean> = {
  AND: (a, b) => a && b,
  OR: (a, b) => a || b,
  NOT: (a) => !a,
  XOR: (a, b) => a !== b,
  NAND: (a, b) => !(a && b),
  NOR: (a, b) => !(a || b),
}
// Gates react one after another until nothing changes. Loops keep what they had before.
export function settle(b: Board, on: Record<string, boolean>, before: Record<string, boolean> = {}) {
  const v: Record<string, boolean> = {}
  b.gates.forEach((g) => (v[g.id] = before[g.id] ?? false))
  b.inputs.forEach((i) => (v[i] = !!on[i]))
  const pin = (to: string, k: number) => {
    const w = b.wires.find((x) => x.to === to && x.pin === k)
    return w ? !!v[w.from] : false
  }
  let calm = false
  for (let round = 0; round < 40 && !calm; round++) {
    calm = true
    for (const g of b.gates) {
      const next = logic[g.kind](pin(g.id, 0), pin(g.id, 1))
      if (next !== v[g.id]) {
        v[g.id] = next
        calm = false
      }
    }
  }
  b.outputs.forEach((o) => (v[o] = pin(o, 0)))
  return { v, calm }
}
export function truth(b: Board, want?: Plan['want']) {
  return Array.from({ length: 2 ** b.inputs.length }, (_, n) => {
    const ins = b.inputs.map((_, i) => !!((n >> (b.inputs.length - 1 - i)) & 1))
    const { v } = settle(b, Object.fromEntries(b.inputs.map((k, i) => [k, ins[i]])))
    const outs = b.outputs.map((o) => v[o]),
      goal = want?.(ins)
    return { ins, outs, goal, fine: !goal || goal.every((g, i) => g === outs[i]) }
  })
}
