import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { kernel } from '../src/run/gpu/run.ts'
import { cycles, practice } from '../src/run/gpu/time.ts'
import { printed } from '../src/run/model.ts'

// The practice GPU of the code editor. The programs in gpu-real.json were compiled with g++ and run with
// one real thread for each thread of the GPU. It has to print the same.
const real = JSON.parse(readFileSync(new URL('./gpu-real.json', import.meta.url)))
const get = (list, kind) => list.find((e) => e[kind])?.[kind]
const fault = (code, before) => get(kernel(code, before), 'error')

test('Programs print the same as with a real C++ compiler', () => {
  assert(Object.keys(real).length >= 18)
  for (const [name, { code, out }] of Object.entries(real))
    assert.equal(printed(kernel(code)).trimEnd(), out, name)
})

const lay = (body, main) => `__global__ void lay(int* wall, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  ${body}
}
int main() {
  const int n = 1024;
  int* wall;
  cudaMalloc(&wall, 32 * n * sizeof(int));
  ${main ?? 'lay<<<n / 32, 32>>>(wall, n);'}
}`
const meter = (code) => {
  const { columns, rows } = get(kernel(code, '@meter steps lanes lines bytes time'), 'meter')
  return rows.map((r) => Object.fromEntries(r.values.map((v, i) => [columns[i], v])))
}
test('Memory lines are counted as on real hardware', () => {
  // 32 neighbors need 128 bytes, which is one line. Every other place needs two, and far places 32.
  const lines = (at) => meter(lay(`wall[${at}] = i;`))[0]['Memory lines'].say
  assert.equal(lines('i'), '32')
  assert.equal(lines('2 * i'), '64')
  assert.equal(lines('32 * i'), '1,024')
  // Not aligned: one line more for every warp
  assert.equal(lines('i + 1'), '64')
  const bytes = (at) => meter(lay(`wall[${at}] = i;`))[0]['Bytes moved'].say
  assert.equal(bytes('i'), '4,096')
  assert.equal(bytes('8 * i'), '32,768')
})
test('A warp walks both sides of an if, and only one side counts for each lane', () => {
  const row = (body) => meter(lay(body))[0]
  const all = row('int a = i * 3; a = a + 1; wall[i] = a;'),
    half = row('int a = i; if (i % 2) a = a * 3; else a = a + 1; wall[i] = a;')
  assert.equal(all['Lanes busy'].say, '100%')
  assert(half['Lanes busy'].share < 0.85 && half['Lanes busy'].share > 0.6)
  const strands = get(kernel(lay('if (i < 8) wall[i] = i;\n  wall[i] = 2;'), '@lanes 0'), 'strands').rows
  assert.deepEqual(
    strands.map((r) => [r.line, r.on.filter(Boolean).length]),
    [
      [2, 32],
      [3, 32],
      [3, 8],
      [4, 32],
    ],
  )
})
test('Everybody waits for the slowest lane, and shared memory is only seen by one block', () => {
  const steps = (body) => +meter(lay(body))[0].Instructions.say.replaceAll(',', '')
  const one = steps('int a = 0; for (int k = 0; k < 40; k++) a += k; wall[i] = a;'),
    mix = steps('int a = 0; for (int k = 0; k < i % 41; k++) a += k; wall[i] = a;')
  assert(mix > one * 0.8, 'the longest loop decides')
  const said = printed(
    kernel(`__global__ void f(int* out) {
  __shared__ int box;
  if (threadIdx.x == 0) box = 10 * blockIdx.x;
  __syncthreads();
  out[blockIdx.x * 40 + threadIdx.x] = box + 1;
}
int main() {
  int here[120], *d;
  cudaMalloc(&d, 480);
  f<<<3, 40>>>(d);
  cudaMemcpy(here, d, 480, cudaMemcpyDeviceToHost);
  printf("%d %d %d", here[5], here[79], here[119]);
}`),
  )
  assert.equal(said, '1 11 21')
})
test('The race finder reports races and nothing else', () => {
  const races = (body, threads = 'f<<<2, 64>>>') =>
    kernel(
      `__global__ void f(int* a) {
  __shared__ int s[64];
  int i = threadIdx.x;
  ${body}
}
int main() { int* a; cudaMalloc(&a, 1024); cudaMemset(a, 0, 1024); ${threads}(a); }`,
      '@races',
    ).filter((e) => e.tone === 'bad').length
  assert.equal(races('a[0] = a[0] + 1;') > 0, true)
  assert.equal(races('a[i] = 1;') > 0, true, 'two blocks')
  assert.equal(races('a[i] = 1;', 'f<<<1, 64>>>'), 0)
  assert.equal(races('atomicAdd(&a[0], 1);'), 0)
  assert.equal(races('s[i] = i; a[blockIdx.x * 64 + i] = s[63 - i];') > 0, true, 'no barrier')
  assert.equal(races('s[i] = i; __syncthreads(); a[blockIdx.x * 64 + i] = s[63 - i];'), 0)
  assert.equal(races('int x = a[0];'), 0, 'only reading')
  // A barrier only works inside a block.
  assert.equal(races('if (blockIdx.x == 0) a[i] = 1; __syncthreads(); int x = a[i];') > 0, true)
})
test('The office waits, or it doesn’t', () => {
  const program = (last) => `__global__ void slow(int* a) {
  for (int k = 0; k < 20000; k++) a[threadIdx.x] += k;
}
int main() {
  int* a;
  cudaMalloc(&a, 128);
  double from = microseconds();
  slow<<<1, 32>>>(a);
  ${last}
  printf("%s", microseconds() - from < 100 ? "at once" : "after the kernel");
}`
  assert.equal(printed(kernel(program(''))), 'at once')
  assert.equal(printed(kernel(program('cudaDeviceSynchronize();'))), 'after the kernel')
  // Two streams overlap, one doesn't.
  const two = (a, b) => `__global__ void f(int* a) { for (int k = 0; k < 500; k++) a[threadIdx.x] += k; }
int main() {
  int n = 1000000;
  int *a, *b, *here;
  cudaMallocHost(&here, 4 * n); cudaMalloc(&a, 4 * n); cudaMalloc(&b, 4 * n);
  cudaStream_t one, two;
  cudaStreamCreate(&one); cudaStreamCreate(&two);
  cudaMemcpyAsync(a, here, 4 * n, cudaMemcpyHostToDevice, one);
  f<<<1, 32, 0, ${b}>>>(b);
  cudaDeviceSynchronize();
}`
  const end = (b) => get(kernel(two(0, b), '@timeline'), 'tracks').end
  assert(end('two') < end('one') - 100, end('two') + ' ' + end('one'))
})
test('Blocks run in any order', () => {
  const code = `__global__ void f(int* a) { int n = atomicAdd(&a[0], 1); a[1 + n] = blockIdx.x; }
int main() {
  int *a, here[9];
  cudaMalloc(&a, 36); cudaMemset(a, 0, 36);
  f<<<8, 1>>>(a);
  cudaMemcpy(here, a, 36, cudaMemcpyDeviceToHost);
  for (int i = 1; i < 9; i++) printf("%d ", here[i]);
}`
  assert.equal(printed(kernel(code)), '0 1 2 3 4 5 6 7 ')
  const three = [1, 2, 3].map((n) => printed(kernel(code, '@shuffle ' + n)))
  assert.equal(new Set(three).size, 3)
  for (const s of three) assert.equal([...s.trim().split(' ')].sort().join(' '), '0 1 2 3 4 5 6 7')
})
test('Errors name their line and say what to do', () => {
  const run = (kernel, main) => `__global__ void f(int* a) {
  ${kernel}
}
int main() {
  int *d, here[8];
  cudaMalloc(&d, 32);
  ${main}
}`
  const all = [
    [run('a[0] = 1;', 'f<<<1, 32>>>(here);'), /in the memory of the CPU/, 2],
    [run('a[threadIdx.x] = 1;', 'f<<<1, 32>>>(d);'), /^d\[8\] doesn’t exist\. There are 8 places/, 2],
    [run('', 'here[0] = d[0];'), /The CPU can’t read d directly/, 7],
    [run('', 'here[8] = 1;'), /here\[8\] doesn’t exist/, 7],
    [run('', 'f<<<1, 2000>>>(d);'), /1,024 threads at most/, 7],
    [run('', 'f(d);'), /<<<blocks, threads>>>/, 7],
    [run('if (threadIdx.x) __syncthreads();', 'f<<<1, 32>>>(d);'), /1 never comes here/, 2],
    [run('int x = 1 / (threadIdx.x - 3);', 'f<<<1, 32>>>(d);'), /divides by zero/, 2],
    [run('while (true) { }', 'f<<<1, 32>>>(d);'), /on and on/, 2],
    [run('int x = 1', 'f<<<1, 32>>>(d);'), /Expected “;”/, 2],
    [run('x = 1;', ''), /There’s no “x” here/, 2],
    [run('', 'cudaMemcpy(here, d, 64, cudaMemcpyDeviceToHost);'), /has 32 bytes/, 7],
    [run('', 'cudaFree(d); cudaMemset(d, 0, 4);'), /already been given back/, 7],
  ]
  for (const [code, say, line] of all) {
    const e = fault(code)
    assert.match(e?.text ?? 'nothing', say)
    assert.equal(e.line, line, code)
  }
  // Lines are counted from the first one that the reader sees.
  assert.equal(fault('int main() {\n  lay(4);\n}', '__global__ void lay(int n) {\n}\n@meter').line, 2)
})
test('The clock follows its rules', () => {
  const far = (n) => Array.from({ length: n }, () => [[['far', 1]]])
  // One line takes 401 cycles, and the next one comes a cycle later.
  assert.equal(cycles(far(1)), 1 + practice.far)
  assert.equal(cycles(far(64)), 64 + practice.far)
  // 64 warps fit at once. The others have to wait for a free place.
  assert(cycles(far(128)) > 2 * practice.far)
  // One warp waits for its own result. Four warps on a core fill the gap.
  const work = [['work', 100]]
  assert.equal(cycles([[work]]), 400)
  assert.equal(cycles([[work, work, work, work]]), 700)
  // Everybody leaves a barrier together with the last one.
  const wait = (n) => [
    ['work', n],
    ['wait', 1],
    ['near', 1],
  ]
  assert.equal(cycles([[wait(1), wait(100)]]) >= 400 + practice.near, true)
})
test('Types with a new name, the size of an array, and a no from cudaMalloc', () => {
  const says = (code) => printed(kernel(code))
  assert.match(
    says(`typedef unsigned char stone_t;
int main() {
  stone_t wall[12];
  wall[0] = 257;
  float here[5];
  printf("%d %d %d", (int)sizeof(wall), wall[0], (int)sizeof(here));
}`),
    /12 1 20/,
  )
  // Who asks gets an answer. Who doesn’t ask gets a message and no memory.
  const ask = (n) => `int main() {
  float *a, *b;
  int one = cudaMalloc(&a, 40000000), two = cudaMalloc(&b, ${n});
  printf("%d %d %d", one, two${n > 3e7 ? ' == cudaErrorMemoryAllocation' : ' == cudaSuccess'}, b == NULL);
}`
  assert.match(says(ask(20000000)), /0 1 0/)
  assert.match(says(ask(40000000)), /0 1 1/)
  // rintf goes to the even number if it’s exactly in the middle, roundf away from zero.
  assert.match(
    says(`int main() {
  printf("%.0f %.0f %.0f %.0f", rintf(2.5f), rintf(3.5f), rintf(-2.5f), roundf(2.5f));
}`),
    /2 4 -2 3/,
  )
})
test('Four GPUs with their own memory, and a road between them', () => {
  const says = (code) => printed(kernel(code)).trim()
  const twice = `__global__ void twice(int* a) { a[threadIdx.x] *= 2; }\n`
  // GPU 0 starts, GPU 1 goes on, and the office reads the result there.
  const pass = (road) => `${twice}int main() {
  int here[4] = {1, 2, 3, 4}, *a, *b, n;
  cudaGetDeviceCount(&n);
  cudaMalloc(&a, 16);
  cudaMemcpy(a, here, 16, cudaMemcpyHostToDevice);
  twice<<<1, 4>>>(a);
  cudaSetDevice(1);
  cudaMalloc(&b, 16);
  ${road}
  cudaMemcpy(here, b, 16, cudaMemcpyDeviceToHost);
  printf("%d GPUs: %d %d %d %d", n, here[0], here[1], here[2], here[3]);
}`
  assert.equal(says(pass('cudaMemcpyPeer(b, 1, a, 0, 16);\n  twice<<<1, 4>>>(b);')), '4 GPUs: 4 8 12 16')
  // A kernel can’t reach into the memory of another GPU.
  assert.match(fault(pass('twice<<<1, 4>>>(a);')).text, /memory of GPU 0, but the kernel runs on GPU 1/)
  assert.match(fault('int main() { cudaSetDevice(4); }').text, /GPU 4|0 to 3/)
  // Each GPU has 64 MB of its own.
  const fill = (move) => `int main() {
  float *a, *b;
  cudaMalloc(&a, 40000000);
  ${move}
  cudaMalloc(&b, 40000000);
  printf("fine");
}`
  assert.match(fault(fill('')).text, /b would need 38 MB, but this GPU has only 26 MB left/)
  assert.equal(says(fill('cudaSetDevice(2);')), 'fine')
})
test('Two GPUs work at the same time, and the timeline has a row for each', () => {
  const run = (second) => `__global__ void work(float* a) {
  float x = a[threadIdx.x];
  for (int i = 0; i < 500; i++) x = x * 1.01f + 0.1f;
  a[threadIdx.x] = x;
}
int main() {
  float *a, *b;
  cudaMalloc(&a, 128);
  work<<<64, 32>>>(a);
  ${second}
  cudaMalloc(&b, 128);
  work<<<64, 32>>>(b);
  cudaDeviceSynchronize();
  cudaSetDevice(0);
  cudaDeviceSynchronize();
}`
  const tracks = (second) => get(kernel(run(second), '@timeline'), 'tracks').rows
  const [one, two] = [tracks(''), tracks('cudaSetDevice(1);')]
  const bars = (l) => l.flatMap((t) => t.bars).filter((b) => b.kind === 'work')
  const end = (l) => Math.max(...bars(l).map((b) => b.to))
  assert(two.some((t) => t.name === 'GPU 0') && two.some((t) => t.name === 'GPU 1'))
  assert(end(two) < end(one) * 0.65, end(two) + ' and ' + end(one))
})
test('A variable outside of all functions can change, a const can’t', () => {
  const says = (code) => printed(kernel(code)).trim()
  assert.equal(
    says(`int trips = 0;
const int seats = 32;
void drive() { trips = trips + 1; }
int main() {
  for (int i = 0; i < 3; i++) drive();
  printf("%d trips, %d seats", trips, trips * seats);
}`),
    '3 trips, 96 seats',
  )
  assert(fault('const int seats = 32;\nint main() { seats = 4; }'))
})
