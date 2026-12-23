// MicroPython walks through dictionaries in hash order, but Python has kept the order in which the
// keys were added since version 3.7. The interpreter knows ordered dictionaries, too: a new
// dictionary gets its flags from one small constant (1: only plain keys, 4: ordered). This changes
// that 1 into a 5. If a later version looks different, nothing is changed, and a test will say so.
const start = [
  0x0b, 0x20, 0x00, 0x41, 0x01, 0x36, 0x02, 0x00, 0x20, 0x00, 0x20, 0x01, 0x36, 0x02, 0x08, 0x0b,
]
export function ordered(wasm: ArrayBuffer): ArrayBuffer {
  const out = wasm.slice(0),
    all = new Uint8Array(out),
    found: number[] = []
  for (let i = all.indexOf(start[0]); i >= 0; i = all.indexOf(start[0], i + 1))
    if (start.every((b, j) => all[i + j] === b)) found.push(i)
  if (found.length === 1) all[found[0] + 4] = 5
  return out
}
