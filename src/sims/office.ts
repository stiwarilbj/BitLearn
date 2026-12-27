import { stones } from '../run/gpu/pictures.ts'
import { dice } from './goal.ts'

// The numbers behind the simulators of “One Quick Hand or a Thousand Slow Ones”

// ——— Eight million stones
export const allStones = 3840 * 2160
export const daysFor = (hands: number, each: number) => (allStones * each) / hands / 86400
export const laidAfter = (hands: number, each: number, seconds: number) =>
  Math.min(allStones, Math.floor(seconds / each) * hands)
export const spell = (days: number) => {
  const s = days * 86400
  if (days > 700) return `${(days / 365).toFixed(days > 3650 ? 0 : 1)} years`
  if (days >= 60) return `${Math.round(days / 30.4)} months`
  if (days >= 2) return `${+days.toFixed(1)} days`
  if (s >= 7200) return `${+(s / 3600).toFixed(1)} hours`
  if (s >= 120) return `${Math.round(s / 60)} minutes`
  return `${Math.max(1, Math.round(s))} seconds`
}

// ——— Sports cars or buses: minutes for one way, places, and how many there are
export const rides = {
  car: { name: 'Sports cars', many: 8, seats: 1, way: 10 },
  bus: { name: 'Buses', many: 10, seats: 50, way: 30 },
}
export type Ride = (typeof rides)['car']
export const arrival = (r: Ride, people: number) =>
  (2 * Math.ceil(people / (r.many * r.seats)) - 1) * r.way
// Where everybody is after some minutes: at home, on the road or there, and how far the vehicles are
export function where(r: Ride, people: number, minute: number) {
  const load = r.many * r.seats,
    rounds = Math.ceil(people / load),
    round = Math.floor(minute / (2 * r.way)),
    inside = minute - round * 2 * r.way,
    there = Math.min(people, load * (round + (inside >= r.way ? 1 : 0)))
  if (round >= rounds || (round === rounds - 1 && inside >= r.way))
    return { there: people, riding: 0, far: 1, back: false }
  return inside < r.way
    ? { there, riding: Math.min(load, people - there), far: inside / r.way, back: false }
    : { there, riding: 0, far: 2 - inside / r.way, back: true }
}

// ——— Two tables, hidden in two pictures, and a triangle that covers some of their places
export const sheet = { wide: 8, high: 6 }
export const under = (w: number, h: number, x: number, y: number) =>
  w > 0 && h > 0 && (x + 0.5) / w + (y + 0.5) / h < 1
// The second triangle comes from the opposite corner.
export const covered = (w: number, h: number, two: boolean) =>
  Array.from({ length: sheet.wide * sheet.high }, (_, i) => {
    const x = i % sheet.wide,
      y = Math.floor(i / sheet.wide)
    return under(w, h, x, y) || (two && under(w, h, sheet.wide - 1 - x, sheet.high - 1 - y))
  })
export const tableA = Array.from({ length: 48 }, (_, i) => 1 + ((i * 7) % 9))
export const tableB = Array.from({ length: 48 }, (_, i) => 1 + ((i * 5 + 3) % 9))

// ——— One formula for each stone. It runs on the GPU of the reader, as a real shader.
export const formulas: [name: string, line: string][] = [
  ['Stripes', 'sin(x * 40.0)'],
  ['Rings', 'sin(length(vec2(x, y)) * 60.0)'],
  ['Checkers', 'sin(x * 30.0) * sin(y * 30.0)'],
  ['Waves', 'sin(x * 12.0 + sin(y * 9.0 + t) * 2.0)'],
  ['Pulse', 'cos(length(vec2(x, y)) * 50.0 - t * 4.0)'],
]
export const inks: [name: string, dark: number, light: number][] = [
  ['Sea', stones.deep, stones.foam],
  ['Coral', stones.plum, stones.sun],
  ['Leaf', 0x14532d, stones.glow],
]
const vec = (c: number) =>
  `vec3(${[16, 8, 0].map((s) => (((c >> s) & 255) / 255).toFixed(3)).join(', ')})`
export const shader = (line: string, ink: number) => `precision highp float;
uniform vec2 size;
uniform float t;
void main() {
  vec2 p = (gl_FragCoord.xy - size * 0.5) / size.x;
  float x = p.x, y = p.y;
  float v = float(${line});
  vec3 c = mix(${vec(inks[ink][1])}, ${vec(inks[ink][2])}, clamp(v * 0.5 + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`
export const usesTime = (line: string) => /\bt\b/.test(line)
// The same formula for the practice GPU, for browsers that don't lend their GPU to a page
export const practiceShader = (
  line: string,
  wide: number,
  high: number,
) => `struct vec2 { float x; float y; };
__device__ float length(float a, float b) { return sqrtf(a * a + b * b); }
__global__ void paint(float* wall, float t) {
  float x = (threadIdx.x + 0.5f) / ${wide} - 0.5f;
  float y = ((blockIdx.x + 0.5f) - ${high / 2}) / ${wide};
  wall[blockIdx.x * ${wide} + threadIdx.x] = (float)(${line.replace(/length\(vec2\(([^()]*)\)\)/g, 'length($1)')}) * 0.5f + 0.5f;
}
int main() {
  float *wall, here[${wide * high}];
  cudaMalloc(&wall, sizeof(here));
  paint<<<${high}, ${wide}>>>(wall, 0.0f);
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  show(here, ${wide}, ${high}, "Preview");
}`

// ——— Loops that can be done in any order, and loops that can't
export const start = [3, 1, 4, 1, 5, 9, 2, 6]
export type Loop = {
  key: string
  name: string
  code: string
  // Reads from a and writes to b. Without a second list, both are the same.
  own: boolean
  step: (a: number[], b: number[], i: number) => void
  safe: boolean
  say: string
}
export const loops: Loop[] = [
  {
    key: 'double',
    name: 'Double',
    code: 'b[i] = a[i] * 2',
    own: true,
    step: (a, b, i) => (b[i] = a[i] * 2),
    safe: true,
    say: 'Each place only needs its own number.',
  },
  {
    key: 'total',
    name: 'Running total',
    code: 'a[i] = a[i] + a[i - 1]',
    own: false,
    step: (a, b, i) => (b[i] = a[i] + (a[i - 1] ?? 0)),
    safe: false,
    say: 'Each place needs the finished total of the place before it.',
  },
  {
    key: 'around',
    name: 'Neighbors',
    code: 'b[i] = a[i - 1] + a[i + 1]',
    own: true,
    step: (a, b, i) => (b[i] = (a[i - 1] ?? 0) + (a[i + 1] ?? 0)),
    safe: true,
    say: 'It looks at the neighbors, but it writes to a new list. So the old numbers stay as they are.',
  },
  {
    key: 'move',
    name: 'Move over',
    code: 'a[i] = a[i + 1]',
    own: false,
    step: (a, b, i) => (b[i] = a[i + 1] ?? 0),
    safe: false,
    say: 'Whoever comes too early overwrites a number that the neighbor still needs.',
  },
  {
    key: 'turn',
    name: 'Turn around',
    code: 'b[7 - i] = a[i]',
    own: true,
    step: (a, b, i) => (b[7 - i] = a[i]),
    safe: true,
    say: 'Everybody has another place to write to, so nobody is in the way.',
  },
]
export function runLoop(loop: Loop, order: number[]) {
  const a = [...start],
    b = loop.own ? Array<number>(8).fill(0) : a
  for (const i of order) loop.step(a, b, i)
  return b
}
export const inOrder = start.map((_, i) => i)
export function mixed(seed: number) {
  const roll = dice(seed * 77 + 5),
    out = [...inOrder]
  for (let i = 7; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// ——— Where the time goes when only one part gets quicker: seconds without a GPU
export const jobs = { load: 5, unpack: 10, compute: 80, save: 5 }
export type Change = 'unpack' | 'overlap' | 'disk'
export function shares(factor: number, on: readonly Change[]) {
  const disk = on.includes('disk') ? 2 : 1,
    load = jobs.load / disk,
    save = jobs.save / disk,
    unpack = on.includes('unpack') ? jobs.unpack / 10 : jobs.unpack,
    compute = jobs.compute / factor,
    inside = unpack + compute,
    outside = load + save,
    // While the crew works on one picture, the office fetches the next one.
    total = on.includes('overlap') ? Math.max(inside, outside) : inside + outside
  return { load, unpack, compute, save, total, times: 100 / total }
}

// ——— The truck: what the trip costs, in microseconds. Every stone has 4 bytes.
export const lorry = { cpu: 200e3, cpuRoad: 50e3, gpu: 10e6, gpuRoad: 1e6, truck: 25e3, wait: 25 }
export function trip(n: number, sums: number, rounds: number) {
  const cpu = rounds * Math.max((n * sums) / lorry.cpu, (n * 8) / lorry.cpuRoad),
    copy = 10 + (n * 4) / lorry.truck,
    work = rounds * (5 + Math.max((n * sums) / lorry.gpu, (n * 8) / lorry.gpuRoad)),
    gpu = 2 * copy + work
  return { cpu, copy, work, gpu, win: gpu < cpu }
}
export const time = (us: number) =>
  us >= 1e6
    ? `${+(us / 1e6).toPrecision(3)} s`
    : us >= 1000
      ? `${+(us / 1000).toPrecision(3)} ms`
      : `${+us.toPrecision(3)} µs`

// ——— Six orders, in milliseconds for the office and for the crew with its truck
export type Order = { name: string; short: string; cpu: number; gpu: number; why: string }
export const orders: Order[] = [
  {
    name: 'Write a letter to the mayor',
    short: 'Letter',
    cpu: 2,
    gpu: 90,
    why: 'Every sentence follows from the one before. A crowd can’t help here.',
  },
  {
    name: 'Brighten all 8 million stones',
    short: 'Brighten',
    cpu: 24,
    gpu: 5,
    why: 'Each stone only needs itself. That’s what the crew is for.',
  },
  {
    name: 'Color 500 spare stones',
    short: 'Spare',
    cpu: 1,
    gpu: 3,
    why: 'It could be shared out, but the truck takes longer than the work.',
  },
  {
    name: 'Soften the wall fifty times',
    short: 'Soften',
    cpu: 900,
    gpu: 20,
    why: 'Eight million stones, fifty rounds, and the wall stays in the hall all the time.',
  },
  {
    name: 'Follow the trail of a lost delivery',
    short: 'Trail',
    cpu: 8,
    gpu: 120,
    why: 'Each note only tells you where the next one is. That’s one step after the other.',
  },
  {
    name: 'Multiply two tables of numbers',
    short: 'Tables',
    cpu: 200,
    gpu: 6,
    why: 'Four million results, and none of them needs another one.',
  },
]
// Office and hall work at the same time, each on one order after the other.
export function plan(at: ('cpu' | 'gpu')[]) {
  const rows = { cpu: 0, gpu: 0 }
  const bars = at.map((k, i) => {
    const from = rows[k]
    rows[k] += orders[i][k]
    return { k, from, to: rows[k], i }
  })
  return { bars, ...rows, time: Math.max(rows.cpu, rows.gpu) }
}
