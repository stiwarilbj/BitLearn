import { spell, Wrong, type Num, type Type } from './read.ts'

// Memory is a list of rooms. An address is the number of the room times 4 GB, plus the place inside it,
// so pointers can be added up like in C, and nobody reads from a room that isn't theirs.
export const GB4 = 4294967296
export type Where = 'gpu' | 'office' | 'pinned' | 'shared' | 'own'
export type Room = {
  id: number
  name: string
  where: Where
  size: number
  of: Type
  bytes: Uint8Array
  i32: Int32Array
  u32: Uint32Array
  f32: Float32Array
  f64: Float64Array
  i8: Int8Array
  gone?: boolean
  // Which of the GPUs it belongs to
  gpu?: number
}
const places: Record<Where, string> = {
  gpu: 'in the memory of the GPU',
  office: 'in the memory of the CPU',
  pinned: 'in the memory of the CPU',
  shared: 'shared memory of one block',
  own: 'the array of one thread',
}
export const isOffice = (r: Room) => r.where === 'office' || r.where === 'pinned'

export class Memory {
  rooms: Room[] = []
  used = 0
  limit = 256 * 1024 * 1024
  // The GPU that the program is talking to
  gpu = 0
  make(name: string, size: number, where: Where, of: Type): Room {
    if (!(size >= 0) || size > 64 * 1024 * 1024)
      throw new Wrong(
        `${name} would need ${Math.round(size / 1048576).toLocaleString('en-US')} MB. The practice GPU has 64 MB.`,
        0,
      )
    const all = new ArrayBuffer(Math.ceil(size / 8) * 8)
    const r: Room = {
      id: this.rooms.length + 1,
      name,
      where,
      size,
      of,
      bytes: new Uint8Array(all),
      i32: new Int32Array(all),
      u32: new Uint32Array(all),
      f32: new Float32Array(all),
      f64: new Float64Array(all),
      i8: new Int8Array(all),
    }
    this.used += size
    if (this.used > this.limit) throw new Wrong('This program needs too much memory', 0)
    this.rooms.push(r)
    return r
  }
  base = (r: Room) => r.id * GB4
  // Whatever was there before is still there. Nobody cleans up a new room.
  litter(r: Room) {
    const { i32 } = r
    for (let i = 0; i < i32.length; i++) i32[i] = Math.imul(i + 7, 0x2c1b3c6d) ^ 0x5f3759df
  }
  // The room of an address, after a look at whether the place exists and may be used from here
  find(at: number, size: number, host: boolean, line: number, write: boolean): Room {
    const id = Math.floor(at / GB4),
      r = this.rooms[id - 1],
      off = at - id * GB4
    if (!r) {
      if (Math.abs(at) < GB4)
        throw new Wrong(`This pointer doesn’t lead anywhere${at ? '' : '. It’s still null'}`, line)
      throw new Wrong('This pointer leads to a place that doesn’t exist', line)
    }
    if (r.gone)
      throw new Wrong(
        `${r.name} has already been given back with ${r.where === 'gpu' ? 'cudaFree' : 'free'}`,
        line,
      )
    if (host !== isOffice(r) && r.where !== 'own')
      throw new Wrong(
        host
          ? `The CPU can’t ${write ? 'write to' : 'read'} ${r.name} directly, because it’s ${places[r.where]}. Copy it with cudaMemcpy.`
          : `The kernel can’t ${write ? 'write to' : 'read'} ${r.name}, because it’s ${places[r.where]}. Copy it with cudaMemcpy first.`,
        line,
      )
    if (!host && r.gpu !== undefined && r.gpu !== this.gpu)
      throw new Wrong(
        `${r.name} lies in the memory of GPU ${r.gpu}, but the kernel runs on GPU ${this.gpu}. Copy it over with cudaMemcpyPeer first.`,
        line,
      )
    if (off < 0 || off + size > r.size) {
      const step = r.of.size || 1,
        i = Math.floor(off / step)
      throw new Wrong(
        `${r.name}[${i.toLocaleString('en-US')}] doesn’t exist. There are ${(r.size / step).toLocaleString('en-US')} places, from 0 to ${(r.size / step - 1).toLocaleString('en-US')}.`,
        line,
      )
    }
    if (off % size) throw new Wrong(`A ${spell(r.of)} can’t start at byte ${off}`, line)
    return r
  }
}
export const fetch = (r: Room, off: number, t: Num | 'ptr'): number => {
  switch (t) {
    case 'int':
      return r.i32[off >>> 2]
    case 'float':
      return r.f32[off >>> 2]
    case 'uint':
      return r.u32[off >>> 2]
    case 'double':
    case 'ptr':
    case 'long':
      return r.f64[off >>> 3]
    case 'char':
      return r.i8[off]
    default:
      return r.bytes[off]
  }
}
export const put = (r: Room, off: number, t: Num | 'ptr', v: number) => {
  switch (t) {
    case 'int':
      r.i32[off >>> 2] = v
      return
    case 'float':
      r.f32[off >>> 2] = v
      return
    case 'uint':
      r.u32[off >>> 2] = v
      return
    case 'double':
    case 'ptr':
    case 'long':
      r.f64[off >>> 3] = v
      return
    case 'bool':
      r.bytes[off] = v ? 1 : 0
      return
    default:
      r.bytes[off] = v
  }
}
// Turns a value into another type, as the hardware does: whole numbers wrap around, and a float that's too
// large for an int becomes the largest one.
export const casts: Record<Num | 'ptr', (v: number) => number> = {
  bool: (v) => (v ? 1 : 0),
  char: (v) => (v << 24) >> 24,
  uchar: (v) => v & 255,
  int: (v) => (Number.isInteger(v) ? v | 0 : 0),
  uint: (v) => (Number.isInteger(v) ? v >>> 0 : 0),
  long: (v) => (Number.isNaN(v) ? 0 : Math.trunc(v)),
  float: Math.fround,
  double: (v) => v,
  ptr: (v) => v,
}
export const cut = (v: number, t: Num) =>
  t === 'int'
    ? v >= 2147483647
      ? 2147483647
      : v <= -2147483648
        ? -2147483648
        : Math.trunc(v) || 0
    : t === 'uint'
      ? v >= 4294967295
        ? 4294967295
        : v > 0
          ? Math.trunc(v)
          : 0
      : t === 'char' || t === 'uchar'
        ? casts[t](Math.trunc(v) || 0)
        : casts[t](v)
