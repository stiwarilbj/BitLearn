import { nums, signed, bin } from './tools.ts'

export function add4(a: number, b: number, subtract: boolean) {
  const operand = subtract ? 15 - b : b
  let c = +subtract,
    result = 0
  const columns = nums(4).map((i) => {
    const left = (a >> i) & 1,
      right = (operand >> i) & 1,
      carry = c,
      total = left + right + c
    c = total >> 1
    result |= (total & 1) << i
    return { left, right, carry, sum: total & 1, out: c }
  })
  const overflow = signed(a) + (subtract ? -1 : 1) * signed(b) !== signed(result)
  return { columns, result, overflow, carry: c }
}
export function latch(data: string, en: string) {
  let q = '0'
  return Array.from(data, (v, i) => {
    if (en[i] === '1') q = v
    return q
  }).join('')
}

// The CPU is byte-addressed. One 64-byte memory port supplies code and data.
export const program = [8, 73, 138, 192]
export function runCPU(a: number, b: number, twice = false) {
  const memory = Array<number>(64).fill(0)
  memory.splice(0, 4, ...program)
  if (twice) memory[1] = 72
  memory[8] = a
  memory[9] = b
  let pc = 0,
    acc = 0,
    ir = 0,
    alu = '—',
    input = '—'
  const snapshot = (stage: string, note: string, active: number, address = -1) => ({
    stage,
    note,
    active,
    address,
    pc,
    acc,
    ir,
    alu,
    input,
    memory: memory.slice(),
  })
  const log = [snapshot('Ready', 'PC points to address 0. Press Step to fetch the first instruction.', 0)]
  while (pc < program.length) {
    const fetch = pc
    ir = memory[pc++]
    input = '—'
    alu = '—'
    log.push(
      snapshot(
        'Fetch',
        'RAM[' + fetch + '] supplies ' + bin(ir, 8) + '. PC advances to ' + pc + '.',
        1,
        fetch,
      ),
    )
    const op = ir >> 6,
      addr = ir & 63
    const name = ['LOAD', 'ADD', 'STORE', 'HALT'][op]
    log.push(
      snapshot(
        'Decode',
        bin(op, 2) +
          ' selects ' +
          name +
          (op === 3 ? '. The operand is ignored.' : ' at address ' + addr + '.'),
        2,
      ),
    )
    if (op === 3) {
      log.push(snapshot('Halted', 'The processor stops. The stored byte remains in RAM[10].', 6, 10))
      break
    }
    if (op === 2) {
      memory[addr] = acc
      log.push(snapshot('Store', 'The write enable copies ACC into RAM[' + addr + '].', 5, addr))
    } else {
      const value = memory[addr]
      input = String(value)
      log.push(snapshot('Read', 'RAM[' + addr + '] puts ' + value + ' on the data bus.', 3, addr))
      if (op === 1) {
        alu = String(acc + value)
        log.push(
          snapshot(
            'Add',
            acc +
              ' + ' +
              value +
              ' = ' +
              alu +
              '. ' +
              (acc + value > 255 ? 'Only the low eight bits fit.' : 'The sum fits in eight bits.'),
            4,
          ),
        )
      }
      acc = (op ? acc + value : value) & 255
      log.push(
        snapshot(
          'Writeback',
          'ACC latches ' + acc + ' from the ' + (op ? 'adder.' : 'memory bus.'),
          op ? 8 : 7,
        ),
      )
    }
  }
  return log
}

export function dram(open: number, row: number, col: number) {
  const commands = [
    ...(open >= 0 && open !== row ? ['Precharge'] : []),
    ...(row !== open ? ['Activate'] : []),
    'Read',
  ]
  const latency = commands.reduce((n, s) => n + (s === 'Activate' ? 4 : 3), 0)
  return {
    commands,
    latency,
    value: row * 4 + col,
    kind: open === row ? 'Row hit' : open < 0 ? 'Closed bank' : 'Row conflict',
  }
}
export const actions = ['Read A', 'Read B', 'Write A', 'Write B', 'Evict A', 'Evict B']
export function msi(events: number[]) {
  const states = ['I', 'I'],
    data = [0, 0]
  let ram = 0,
    writes = 0,
    invalidations = 0,
    transfers = 0,
    note = 'Both copies start invalid. Try Write A, then Read B.'
  for (const event of events) {
    const i = event % 2,
      j = 1 - i,
      other = j ? 'B' : 'A',
      local = i ? 'B' : 'A'
    note = ''
    if (event >= 4) {
      if (states[i] === 'M') {
        ram = data[i]
        transfers++
        note = 'Dirty line written back to RAM.'
      } else note = states[i] === 'I' ? 'No resident copy.' : 'A clean copy needs no writeback.'
      states[i] = 'I'
      continue
    }
    if (states[j] === 'M') {
      ram = data[j]
      transfers++
      states[j] = 'S'
      note = other + ' supplies ' + ram + ' to RAM. '
    }
    if (event < 2) {
      if (states[i] === 'I') {
        data[i] = ram
        states[i] = 'S'
        note += local + ' fills a shared copy.'
      } else note = 'Local read hit. No traffic.'
    } else {
      if (states[j] === 'S') {
        states[j] = 'I'
        invalidations++
        note += 'Invalidate ' + other + '. '
      }
      states[i] = 'M'
      data[i] = ++writes
      note += local + ' owns the line and writes ' + writes + '.'
    }
  }
  return { states, data, ram, writes, invalidations, transfers, note }
}
export function roof(peak: number, bandwidth: number, intensity: number) {
  const limit = bandwidth * intensity
  return {
    rate: Math.min(peak, limit),
    knee: peak / bandwidth,
    bound: limit === peak ? 'Balanced' : limit < peak ? 'Memory bound' : 'Compute bound',
  }
}
