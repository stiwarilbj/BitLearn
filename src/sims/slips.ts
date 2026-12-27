import { lay } from '../run/gpu/pictures.ts'
import { soften } from '../read/stones.ts'

// The numbers behind the simulators of “One Recipe, Many Hands”

// ——— One line for everybody: (i / a) % b < c, on a wall of 16 by 8 stones
export const wide = 16,
  all = 128
export const sheetRule = (a: number, b: number, c: number) =>
  Array.from({ length: all }, (_, i) => Math.floor(i / a) % b < c)
export const plans: { name: string; rule: [number, number, number] }[] = [
  { name: 'Stripes', rule: [2, 2, 1] },
  { name: 'Rows', rule: [16, 2, 1] },
  { name: 'Slants', rule: [1, 5, 1] },
]
export const matches = (one: boolean[], two: boolean[]) => one.filter((v, i) => v === two[i]).length

// ——— Which thread of which block lays this stone?
export const field = { wide: 48, high: 32 }
export const whoLays = (x: number, y: number, size: number) => ({
  bx: Math.floor(x / size),
  by: Math.floor(y / size),
  tx: x % size,
  ty: y % size,
})

// ——— Cut n stones into crews of the same size.
export function cut(n: number, size: number, up: boolean, check: boolean) {
  const crews = up ? Math.ceil(n / size) : Math.floor(n / size),
    hands = crews * size,
    laid = Math.min(n, hands)
  return {
    crews,
    hands,
    laid,
    missing: n - laid,
    over: hands - laid,
    // Without a check, everybody who’s too many writes behind the end of the wall.
    outside: check ? 0 : hands - laid,
  }
}

// ——— Two memories and one road: what happens with each step
export type Step = 'room' | 'there' | 'work' | 'back' | 'print' | 'free'
export type Houses = {
  office: number[]
  hall?: (number | null)[]
  given: boolean
  log: { say: string; ok: boolean }[]
  right: boolean
  steps: number
}
export const fresh = (): Houses => ({
  office: [1, 2, 3, 4],
  given: false,
  log: [],
  right: false,
  steps: 0,
})
export function act(h: Houses, step: Step): Houses {
  const tell = (say: string, ok = true, more: Partial<Houses> = {}): Houses => ({
    ...h,
    ...more,
    steps: h.steps + 1,
    log: [...h.log, { say, ok }],
  })
  if (step === 'room')
    return h.hall
      ? tell('A second room? The address of the first one is lost now.', false, {
          hall: [null, null, null, null],
        })
      : tell(
          'Four empty places in the hall. Nobody has swept them, so old numbers may lie around.',
          true,
          {
            hall: [null, null, null, null],
            given: false,
          },
        )
  if (step === 'print')
    return h.office[3] === 8
      ? tell('The office reads 2, 4, 6, 8. That’s right.', true, { right: true })
      : tell(`The office reads ${h.office.join(', ')}. Those are still the old numbers.`, false)
  if (!h.hall)
    return tell(
      h.given
        ? 'This room has been given back. Nobody may go in anymore.'
        : 'There’s no room in the hall yet, so this has nowhere to go.',
      false,
    )
  if (step === 'there')
    return tell('The truck brings a copy. The office keeps its own.', true, { hall: [...h.office] })
  if (step === 'work')
    return h.hall[0] === null
      ? tell('The crew doubles whatever is lying there. That’s garbage times two.', false)
      : tell('The crew doubles every number in the hall. The office doesn’t notice.', true, {
          hall: h.hall.map((v) => v! * 2),
        })
  if (step === 'back')
    return h.hall[0] === null
      ? tell('The truck brings garbage back, and the good numbers are gone.', false, {
          office: [-7, 301, 0, 44],
        })
      : tell('The truck brings a copy back to the office.', true, { office: h.hall as number[] })
  return tell('The room in the hall is given back.', true, { hall: undefined, given: true })
}

// ——— The slip: the office goes on while the crew works. Times are in microseconds.
export const slip = { start: 5, crew: 60, other: 40, look: 5 }
export type Wait = 'never' | 'early' | 'late'
export function slipDay(wait: Wait, lookFirst: boolean) {
  const { start, crew, other, look } = slip,
    done = start + crew,
    bars: { from: number; to: number; say: string; kind?: 'wait' | 'bad' | 'hot' }[] = [
      { from: 0, to: start, say: '' },
    ]
  let now = start
  const add = (long: number, say: string, kind?: 'wait' | 'bad' | 'hot') => {
    if (long <= 0) return
    bars.push({ from: now, to: now + long, say, kind })
    now += long
  }
  if (wait === 'early') add(done - now, 'waits', 'wait')
  const seen = () => now >= done
  let right = true
  const peek = () => {
    right = seen()
    add(look, 'look', right ? 'hot' : 'bad')
  }
  if (lookFirst) {
    if (wait === 'late') add(done - now, 'waits', 'wait')
    peek()
    add(other, 'other work')
  } else {
    add(other, 'other work')
    if (wait === 'late') add(done - now, 'waits', 'wait')
    peek()
  }
  return { bars, time: Math.max(now, done), right, done }
}

// ——— The wrong width in the formula shears the picture.
export const sheared = (w: number) => {
  const [real, high] = [48, 30],
    line = lay('fish', real, high)
  return Array.from({ length: real * high }, (_, i) => {
    const x = i % real,
      y = Math.floor(i / real),
      at = y * w + x
    return at < line.length ? line[at] : null
  })
}

// ——— One idea, six languages
export const words = ['Thread', 'Block', 'Warp', 'Shared memory', 'Barrier'] as const
export type Tongue = { name: string; made: string; said: string[]; code: string }
export const tongues: Tongue[] = [
  {
    name: 'CUDA',
    made: 'NVIDIA cards',
    said: ['thread', 'block', 'warp, 32 wide', '__shared__', '__syncthreads()'],
    code: `__global__ void add(float* a, float* b) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  a[i] += b[i];
}
add<<<blocks, 64>>>(a, b);`,
  },
  {
    name: 'HIP',
    made: 'AMD and NVIDIA cards',
    said: ['thread', 'block', 'wavefront, 32 or 64 wide', '__shared__', '__syncthreads()'],
    code: `__global__ void add(float* a, float* b) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  a[i] += b[i];
}
add<<<blocks, 64>>>(a, b);`,
  },
  {
    name: 'OpenCL',
    made: 'nearly everything, phones too',
    said: ['work-item', 'work-group', 'sub-group', '__local', 'barrier(CLK_LOCAL_MEM_FENCE)'],
    code: `__kernel void add(__global float* a,
                  __global float* b) {
  int i = get_global_id(0);
  a[i] += b[i];
}`,
  },
  {
    name: 'Metal',
    made: 'Macs, iPhones and iPads',
    said: [
      'thread',
      'threadgroup',
      'SIMD-group',
      'threadgroup',
      'threadgroup_barrier(mem_flags::mem_threadgroup)',
    ],
    code: `kernel void add(device float* a [[buffer(0)]],
                device float* b [[buffer(1)]],
                uint i [[thread_position_in_grid]]) {
  a[i] += b[i];
}`,
  },
  {
    name: 'WebGPU',
    made: 'the browser',
    said: ['invocation', 'workgroup', 'subgroup', 'var<workgroup>', 'workgroupBarrier()'],
    code: `@group(0) @binding(0) var<storage, read_write> a: array<f32>;
@group(0) @binding(1) var<storage, read> b: array<f32>;

@compute @workgroup_size(64)
fn add(@builtin(global_invocation_id) id: vec3u) {
  a[id.x] += b[id.x];
}`,
  },
  {
    name: 'SYCL',
    made: 'Intel cards and others',
    said: ['work-item', 'work-group', 'sub-group', 'local_accessor', 'group_barrier(it.get_group())'],
    code: `queue.parallel_for(nd_range<1>(total, 64),
                   [=](nd_item<1> it) {
  size_t i = it.get_global_id(0);
  a[i] += b[i];
});`,
  },
]

// ——— Every stone looks at its neighbors. Weights are for the center, the four sides and the four corners.
export const room = { wide: 48, high: 30 }
export const looksLike: Record<string, [number, number, number]> = {
  Soft: [1, 1, 1],
  Sharp: [9, -1, -1],
  Edges: [8, -1, -1],
  Nothing: [1, 0, 0],
}
const split = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255]
export function around(
  colors: number[],
  [center, side, corner]: [number, number, number],
  careful: boolean,
) {
  const { wide: w, high: h } = room
  return colors.map((_, i) => {
    const x = i % w,
      y = Math.floor(i / w),
      sum = [0, 0, 0]
    let weight = 0
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const k = a && b ? corner : a || b ? side : center,
          inside = x + a >= 0 && x + a < w && y + b >= 0 && y + b < h
        if (!inside && careful) continue
        weight += k
        if (inside) split(colors[(y + b) * w + x + a]).forEach((v, j) => (sum[j] += k * v))
      }
    // Weights that add up to nothing stay as they are, so that only edges are left.
    const [r, g, bl] = sum.map((v) =>
      Math.min(255, Math.max(0, Math.round(weight > 0 ? v / weight : Math.abs(v)))),
    )
    return (r << 16) | (g << 8) | bl
  })
}
export function treat(weights: [number, number, number], rounds: number, careful: boolean) {
  let c = lay('fish', room.wide, room.high)
  for (let k = 0; k < rounds; k++) c = around(c, weights, careful)
  return c
}
// How much darker the outermost ring is than it should be, in percent
export function darkEdge(weights: [number, number, number], rounds: number) {
  const ring = (c: number[]) =>
    c.reduce((n, v, i) => {
      const x = i % room.wide,
        y = Math.floor(i / room.wide)
      return x && y && x < room.wide - 1 && y < room.high - 1 ? n : n + split(v).reduce((a, b) => a + b)
    }, 0)
  const good = ring(treat(weights, rounds, true))
  return good ? Math.max(0, Math.round(100 * (1 - ring(treat(weights, rounds, false)) / good))) : 0
}
export { soften }
