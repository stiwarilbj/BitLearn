export const bin = (n: number, w = 4) => (n & ((1 << w) - 1)).toString(2).padStart(w, '0')
export const signed = (n: number, w = 4) => (n >= 2 ** (w - 1) ? n - 2 ** w : n)
export const field = (v: number, width: number, name: string) => ({ v: bin(v, width), name })
export const word = (
  parts: ReturnType<typeof field>[],
  note: string,
  editable = false,
  pixel?: string,
) => ({
  kind: 'word' as const,
  parts,
  note,
  editable,
  pixel,
})
export const bits = (n: number, note: string, w = 4, editable = false) =>
  word([field(n, w, 'Bit weights')], note, editable)
export const gates = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'] as const
type Op = (typeof gates)[number]
export function logic(op: Op, a: number, b: number) {
  return { AND: a & b, OR: a | b, XOR: a ^ b, NAND: 1 - (a & b), NOR: 1 - (a | b), XNOR: 1 - (a ^ b) }[op]
}
export const gate = (op: Op, pair: number, note: string) => {
  const a = pair >> 1,
    b = pair & 1
  return { kind: 'gate' as const, a, b, op, out: logic(op, a, b), note }
}
export const scope = (names: string, waves: string[], focus: number, note: string) => ({
  kind: 'scope' as const,
  names: names.split('|'),
  waves,
  focus,
  note,
})
export const signal = (labels: string, values: string[], focus: number, note: string) => ({
  kind: 'signal' as const,
  labels: labels.split('|'),
  values,
  focus,
  note,
})
export type ArchFrame = ReturnType<typeof gate | typeof word | typeof scope | typeof signal>
