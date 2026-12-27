import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1893: [
    hands(
      'Somebody reaches too early',
      'Eight people each put a stone on the shelf. Then each takes the one that the neighbor has put there. They don’t arrive together, so they need a place to wait. But where?',
      sim(
        'tablewait',
        {},
        'Nobody may reach into an empty place, with a slider setting of at least *2*.',
        'wrong<=0 spread>=2',
      ),
    ),
    hands(
      'The most important line',
      'Each thread puts its number on the shelf and then reads the one of its right-hand neighbor. The line that waits is only a comment here. Watch what some of them find.',
      gpu(
        `__global__ void pass_on(int* wall) {
  __shared__ int shelf[64];
  int me = threadIdx.x;

  shelf[me] = me + 1;
  // __syncthreads();          // try it without the first //

  wall[me] = shelf[(me + 1) % 64];
}`,
        'Let all threads wait before anybody reads.',
        '// __syncthreads(); ~> __syncthreads();',
        'Found the right number: 64 of 64',
        `${tools}
int main() {
  int here[64], right = 0;
  int* wall = on_gpu(64);
  pass_on<<<1, 64>>>(wall);
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 0; i < 64; i++) right += here[i] == (i + 1) % 64 + 1;
  printf("Found the right number: %d of 64\\n", right);
}
@races`,
      ),
      'Without the line, it depends on which crew was quicker. That’s the kind of mistake that hides for weeks.',
    ),
  ],
  1894: [
    hands(
      'Eight stones, one counted',
      'Everybody reads the bowl, adds one in their head and writes down the result. Because they do it at the same call, they all write the same number. Give the calls and see it happen.',
      sim(
        'onebowl',
        {},
        'Count all *8* stones, *without* the special command.',
        'total>=8 atomic=0 ran=1',
      ),
    ),
    hands(
      'Two thousand people count',
      'Each of the 2,048 threads adds 1 to the same number. `total[0] += 1` looks like one step, but it’s three: read, add, write. Between them, the others are at work.',
      gpu(
        `__global__ void count(int* total) {
  total[0] += 1;     // try atomicAdd(&total[0], 1);
}

int main() {
  int here = 0;
  int* total = on_gpu(1);
  count<<<64, 32>>>(total);

  cudaMemcpy(&here, total, 4, cudaMemcpyDeviceToHost);
  printf("Counted: %d of 2048\\n", here);
}`,
        'Use the command that nobody can interrupt.',
        'total[0] += 1; ~> atomicAdd(&total[0], 1);',
        'Counted: 2048 of 2048',
        tools,
      ),
      'The wrong version counts about one per crew, since the 32 of them always write the same number.',
    ),
  ],
  1895: [
    hands(
      'Shorter lines',
      'There are 65,536 stones of the same color, and each bowl can only take one at a time. More bowls make the lines shorter. But in the end, somebody has to add them all up.',
      sim('linebowl', {}, 'Get it done in at most *3,100* beats.', 'beats<=3100'),
    ),
    hands(
      'A bowl in every room',
      'So far, all threads stand in line at one bowl in the warehouse. The other version counts in the room first, and only one person per block goes across the yard.',
      gpu(
        `__global__ void count(int* total) {
  // Try "if (0)" for the slow way and "if (1)" for the other.
  if (0) {
    __shared__ int bowl;
    if (threadIdx.x == 0) bowl = 0;
    __syncthreads();
    atomicAdd(&bowl, 1);
    __syncthreads();
    if (threadIdx.x == 0) atomicAdd(total, bowl);
  } else
    atomicAdd(total, 1);
}`,
        'Switch to the bowl in the room.',
        'if (0) { ~> if (1) {',
        'Memory lines 64',
        `${tools}
int main() {
  int here;
  int* total = on_gpu(1);
  count<<<64, 256>>>(total);
  cudaMemcpy(&here, total, 4, cudaMemcpyDeviceToHost);
  printf("Counted: %d\\n", here);
}
@meter lines time`,
      ),
      'Both count 16,384. One of them crosses the yard 64 times, the other one with every single stone.',
    ),
  ],
  1896: [
    hands(
      'Three words are enough',
      'Each person knows one number and would like to know the total. With each call, everybody asks the person a few seats to the right and adds what they hear. After the last seat, it starts again at the first.',
      sim('whisper', {}, 'Let everybody know the total after *3* calls.', 'done=1 calls<=3'),
    ),
    hands(
      'Ask 16 seats further',
      'This is how a crew adds up its 32 numbers without the shelf. In each round, the distance is cut in half. But the loop starts too late, so some numbers are never heard.',
      gpu(
        `__global__ void add_up(int* total) {
  int sum = threadIdx.x + 1;        // 1, 2, 3 … 32

  for (int far = 4; far > 0; far /= 2)    // try 16
    sum += __shfl_down_sync(0xffffffff, sum, far);

  if (threadIdx.x == 0) total[0] = sum;
}`,
        'Start with a distance of 16.',
        'far = 4; ~> far = 16;',
        'Person 0 knows 528',
        `${tools}
int main() {
  int here;
  int* total = on_gpu(1);
  add_up<<<1, 32>>>(total);
  cudaMemcpy(&here, total, 4, cudaMemcpyDeviceToHost);
  printf("Person 0 knows %d\\n", here);
}
@meter steps`,
      ),
      'With 4, person 0 only hears the first 8. With 16, it’s all 32, and that takes just two more rounds.',
    ),
  ],
  1897: [
    hands(
      'Who has the key?',
      'Four people want to put a stone in the bowl, one after the other. On a CPU, you’d take a lock for that. Try what a crew with one caller makes of it.',
      sim('nokey', {}, 'Get all four stones into the bowl with at most *3* calls.', 'calls<=3'),
    ),
    hands(
      'The largest stone wins',
      'Everybody compares their stone with the best one so far and writes it down if it’s larger. Between looking and writing, somebody else may have been there. No lock is needed to fix this.',
      gpu(
        `__global__ void largest(int* stones, int* best) {
  int mine = stones[blockIdx.x * 32 + threadIdx.x];

  if (mine > *best)        // try atomicMax(best, mine);
    *best = mine;
}`,
        'Replace the `if` and the line below it with `atomicMax(best, mine);`.',
        '  if (mine > *best)        // try atomicMax(best, mine);\\n    *best = mine; ~>   atomicMax(best, mine);',
        'The largest is 9973',
        `${tools}
int main() {
  int here[2048], best;
  for (int i = 0; i < 2048; i++) here[i] = i * 7919 % 9000;
  here[163] = 9973;
  int *stones = on_gpu(2048), *top = on_gpu(1);
  cudaMemcpy(stones, here, sizeof(here), cudaMemcpyHostToDevice);
  largest<<<64, 32>>>(stones, top);
  cudaMemcpy(&best, top, 4, cudaMemcpyDeviceToHost);
  printf("The largest is %d\\n", best);
}`,
      ),
      'For adding, the largest, the smallest and a few more, there’s a ready-made command. Look for it before you even think about a lock.',
    ),
  ],
  1898: [
    hands(
      'Six blocks, three rooms',
      'Each block does the first half of its work. If it then waits for another one, it keeps its room. Get the hall stuck once, and then find the way out.',
      sim(
        'nochat',
        {},
        'Make it hang, and then solve it for blocks that wait for the *very last* one.',
        'stuck=1 solved=1',
      ),
    ),
    hands(
      'One kernel too few',
      'The crew looks for the brightest stone and then makes all the others relative to it. But a block that’s done early doesn’t know yet what the later ones will find.',
      gpu(
        `int main() {
  float *wall = load_wall(), *best = floats_on_gpu(1);

  both<<<64, 32>>>(wall, best);

  // Try these two lines instead:
  // find<<<64, 32>>>(wall, best);
  // scale<<<64, 32>>>(wall, best);

  count_wrong(wall);
}`,
        'Use the two kernels in place of the one.',
        '  both<<<64, 32>>>(wall, best);\\n\\n ~> \n// find ~> find\n// scale ~> scale',
        'Wrong stones: 0 of 2048',
        `${tools}
__global__ void find(float* wall, float* best) {
  atomicMax(best, wall[blockIdx.x * 32 + threadIdx.x]);
}
__global__ void scale(float* wall, float* best) {
  wall[blockIdx.x * 32 + threadIdx.x] /= *best;
}
__global__ void both(float* wall, float* best) {
  int i = blockIdx.x * 32 + threadIdx.x;
  atomicMax(best, wall[i]);
  __syncthreads();
  wall[i] /= *best;
}
float first(int i) { return 1 + i % 700 / 10.0f + (i == 1500 ? 90 : 0); }
float* load_wall() {
  float here[2048];
  for (int i = 0; i < 2048; i++) here[i] = first(i);
  float* wall = floats_on_gpu(2048);
  cudaMemcpy(wall, here, sizeof(here), cudaMemcpyHostToDevice);
  return wall;
}
void count_wrong(float* wall) {
  float here[2048];
  int wrong = 0;
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 0; i < 2048; i++) wrong += fabsf(here[i] - first(i) / first(1500)) > 0.001f;
  printf("Wrong stones: %d of 2048\\n", wrong);
}`,
      ),
      '`__syncthreads()` only waits for the people in the same room. If all rooms have to be done, that’s the end of a kernel.',
    ),
  ],
  1899: [
    hands(
      'Same numbers, other order',
      'This crew can only write four digits per number, so it rounds after each step. Add the 16 numbers from left to right, shuffle them a few times, and try the other two ways.',
      sim(
        'othersum',
        {},
        'Collect *3* different sums, and find an order that’s off by less than *0.5*.',
        'sums>=3 off<0.5',
      ),
    ),
    hands(
      'Where have the small ones gone?',
      'One large number and 1,000 ones. A `float` has room for about seven digits. If the sum is already at 100 million, adding 1 doesn’t change a thing, a thousand times in a row.',
      gpu(
        `__global__ void add_up(float* parts, int n, float* total) {
  float sum = 0;

  for (int i = 0; i < n; i++)
    sum += parts[i];            // try parts[n - 1 - i]

  *total = sum;
}`,
        'Go through the list from the other end, so that the small ones come first.',
        'parts[i] ~> parts[n - 1 - i]',
        'The sum is 100001000',
        `${tools}
int main() {
  float here[1001], sum;
  here[0] = 100000000;
  for (int i = 1; i < 1001; i++) here[i] = 1;
  float *parts = floats_on_gpu(1001), *total = floats_on_gpu(1);
  cudaMemcpy(parts, here, sizeof(here), cudaMemcpyHostToDevice);
  add_up<<<1, 1>>>(parts, 1001, total);
  cudaMemcpy(&sum, total, 4, cudaMemcpyDeviceToHost);
  printf("The sum is %.0f\\n", sum);
}`,
      ),
      'Neither the GPU nor the CPU has made a mistake here. They’ve rounded exactly as the standard says.',
    ),
  ],
  1900: [
    hands(
      'The bill for the supplier',
      'How many stones of each color are on the wall? There are six bowls and three ways to fill them. The marks show what would be right.',
      sim('colorcount', {}, 'Count *every* stone, in at most *800* beats.', 'right=1 beats<=800'),
    ),
    hands(
      'Write the histogram',
      'Each block counts on its own shelf, and at the end, it adds its eight bowls to the large ones. One line still counts in the way that loses stones.',
      gpu(
        `__global__ void tally(int* kind, int* bowls) {
  __shared__ int mine[8];
  int me = threadIdx.x;
  if (me < 8) mine[me] = 0;
  __syncthreads();

  int k = kind[blockIdx.x * 256 + me];
  mine[k]++;                 // try atomicAdd(&mine[k], 1);
  __syncthreads();

  if (me < 8) atomicAdd(&bowls[me], mine[me]);
}`,
        'Count with a command that nobody can interrupt.',
        'mine[k]++; ~> atomicAdd(&mine[k], 1);',
        'Counted: 8192 of 8192',
        `${tools}
int main() {
  int here[8192], bills[8], all = 0;
  for (int i = 0; i < 8192; i++) here[i] = i * i % 97 % 11 % 8;
  int *kind = on_gpu(8192), *bowls = on_gpu(8);
  cudaMemcpy(kind, here, sizeof(here), cudaMemcpyHostToDevice);
  tally<<<32, 256>>>(kind, bowls);
  cudaMemcpy(bills, bowls, sizeof(bills), cudaMemcpyDeviceToHost);
  bars(bills, 8, "Stones of each kind");
  for (int k = 0; k < 8; k++) all += bills[k];
  printf("Counted: %d of 8192\\n", all);
}
@meter time`,
      ),
      'This little pattern is in photo editors, in databases and in the first step of many sorting programs.',
    ),
  ],
} as Record<number, [Page, Page]>
