import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1909: [
    hands(
      'Hit your head on the roof',
      'Every kernel needs sums and stones. The sloping roof is the road: it only brings so many stones per second. The flat one is the crews. Move your kernel and see which one it hits.',
      sim(
        'roofwalk',
        {},
        'Find the corner: both the crews and the road at least *80%* busy.',
        'sums>=0.8 road>=0.8',
      ),
    ),
    hands(
      'Sums for free',
      'This kernel fetches a stone, does one small sum and puts it back. Most of the time, the crews wait for trolleys. So what happens if they do eight times as many sums while they’re at it?',
      gpu(
        `const int SUMS = 1;                 // try 8, then 200

__global__ void polish(float* wall) {
  int me = blockIdx.x * 32 + threadIdx.x;
  float stone = wall[me];

  for (int k = 0; k < SUMS; k++)
    stone = stone * 0.9f + 0.1f;

  wall[me] = stone;
}`,
        'Do *8* times the sums and compare the time.',
        'SUMS = 1; ~> SUMS = 8;',
        '8 sums for each stone',
        `${tools}
int main() {
  float* wall = floats_on_gpu(65536);
  polish<<<2048, 32>>>(wall);
  cudaDeviceSynchronize();
  printf("%d sum%s for each stone\\n", SUMS, SUMS == 1 ? "" : "s");
}
@meter time`,
      ),
      'Eight times the work, and it hardly takes longer. With 200, you’ve reached the flat part of the roof, and now each sum counts.',
    ),
  ],
  1910: [
    hands(
      'Nine out of eighty-two',
      'An RTX 4090 can do 82.6 trillion sums per second. Lio’s kernel gets nine. Check off what might be true for it, and see how the big number melts.',
      sim(
        'labelread',
        {},
        'Get down to about *9* trillion, with at least *2* things checked.',
        'got>=8.5 got<=9.5 reasons>=2',
      ),
    ),
    hands(
      'Two sums in one',
      'The number on the box counts “times, then plus” as two sums, because the hardware does both in one go. That only works if you write it like this. Here, they’re two separate steps.',
      gpu(
        `__global__ void price(float* wall) {
  float sum = threadIdx.x;

  for (int k = 0; k < 256; k++) {
    float part = sum * 0.5f;       // try fmaf(sum, 0.5f, 1.0f)
    sum = part + 1.0f;             // and then only sum = part;
  }
  wall[blockIdx.x * 32 + threadIdx.x] = sum;
}`,
        'Do both in one step: `fmaf(sum, 0.5f, 1.0f)`, and then `sum = part;`.',
        'sum * 0.5f; ~> fmaf(sum, 0.5f, 1.0f);\nsum = part + 1.0f; ~> sum = part;',
        'Instructions 49,408',
        `${tools}
int main() {
  float here;
  float* wall = floats_on_gpu(2048);
  price<<<64, 32>>>(wall);
  cudaMemcpy(&here, wall, 4, cudaMemcpyDeviceToHost);
  printf("Same result: %.2f\\n", here);
}
@meter steps time`,
      ),
      'Real compilers do this for you, as long as you let them round once in place of twice.',
    ),
  ],
  1911: [
    hands(
      'What did the clock see?',
      'The kernel takes 8 milliseconds. But what you write down depends on when you stop the clock, how often you measure, and what you make of the numbers.',
      sim('stopclock', {}, 'Get within *2%* of the truth, with at least *5* runs.', 'off<=2 runs>=5'),
    ),
    hands(
      'A kernel in five microseconds?',
      'Lio measures the kernel, and it’s incredibly fast. But the line with the three brackets only hands over the slip and goes on at once. The hall is still at work when the clock stops.',
      gpu(
        `int main() {
  float* wall = floats_on_gpu(131072);

  double start = microseconds();
  polish<<<1024, 128>>>(wall);
  // cudaDeviceSynchronize();       // try it without the first //
  double stop = microseconds();

  printf("The clock says %.0f microseconds\\n", stop - start);
}`,
        'Wait for the GPU before you stop the clock.',
        '// cudaDeviceSynchronize(); ~> cudaDeviceSynchronize();',
        '/says [1-9]\\d\\d+ micro/',
        `${tools}
__global__ void polish(float* wall) {
  int me = blockIdx.x * 128 + threadIdx.x;
  float stone = wall[me];
  for (int k = 0; k < 20; k++) stone = sqrtf(stone + k);
  wall[me] = stone;
}
@timeline`,
      ),
      'This mistake is in countless blog posts. If a result looks too good, look for the line that waits.',
    ),
  ],
  1912: [
    hands(
      'Do you see a difference?',
      'The upper strip shows the real values, and the lower one what’s left after storing them. Take fewer bits and look for the point where it goes wrong. Then store prices.',
      sim(
        'fewdigits',
        {},
        'Store the *prices* in *16* bits or fewer, with a mistake below *0.5%*.',
        'prices=1 bits<=16 off<=0.5',
      ),
    ),
    hands(
      'One byte is enough',
      'There are only six kinds of stones on this wall, but every one is stored in an `int`. That’s 4 bytes for a number below 6. Use a type that fits, and watch the trolleys.',
      gpu(
        `typedef int kind_t;               // try unsigned char

__global__ void next_kind(kind_t* wall) {
  int me = blockIdx.x * 32 + threadIdx.x;
  wall[me] = (wall[me] + 1) % 6;
}

int main() {
  kind_t* wall;
  cudaMalloc(&wall, 65536 * sizeof(kind_t));
  cudaMemset(wall, 0, 65536 * sizeof(kind_t));

  next_kind<<<2048, 32>>>(wall);
  cudaDeviceSynchronize();
  printf("%d byte(s) for each stone\\n", (int)sizeof(kind_t));
}`,
        'Store each stone in one byte.',
        'typedef int kind_t; ~> typedef unsigned char kind_t;',
        '1 byte(s) for each stone',
        `@meter bytes`,
      ),
      'A quarter of the bytes. A kernel that mostly waits for trolleys can get nearly four times faster like this, without any other change.',
    ),
  ],
  1913: [
    hands(
      'Five steps, ten walks',
      'Each of the five steps is a kernel of its own: fetch the picture, do one small thing, bring it back. Join steps, so that a stone stays in the pocket in between. One of them is special, though.',
      sim('onetrip', {}, 'Get by with *2* kernels, and keep the picture *right*.', 'kernels<=2 right=1'),
    ),
    hands(
      'Join two kernels',
      'First, every stone gets brighter. Then each one is clamped, so that nothing is above 255. That’s two kernels and twice the way. Do both while you have the stone in your hand.',
      gpu(
        `__global__ void brighten(int* wall) {
  int me = blockIdx.x * 32 + threadIdx.x;
  int stone = wall[me] + 80;
  // stone = min(stone, 255);      // try it without the first //
  wall[me] = stone;
}

void change(int* wall) {
  brighten<<<2048, 32>>>(wall);
  clamp<<<2048, 32>>>(wall);       // then you don’t need this one
}`,
        'Clamp in the first kernel and delete the call of the second one.',
        '// stone = min ~> stone = min\n  clamp<<<2048, 32>>>(wall); ~> ',
        '/right after 1 kernel\\b/',
        `${tools}
int kernels = 1;
__global__ void clamp(int* wall) {
  int me = blockIdx.x * 32 + threadIdx.x;
  wall[me] = min(wall[me], 255);
}
void change(int* wall);
int main() {
  static int here[65536];
  int most = 0;
  for (int i = 0; i < 65536; i++) here[i] = i % 256;
  int* wall = on_gpu(65536);
  cudaMemcpy(wall, here, sizeof(here), cudaMemcpyHostToDevice);
  cudaDeviceSynchronize();
  double start = microseconds();
  change(wall);
  cudaDeviceSynchronize();
  double took = microseconds() - start;
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 0; i < 65536; i++) most = max(most, here[i]);
  printf("The picture is %s after %d kernel%s\\n",
         most == 255 ? "right" : "too bright", took < 45 ? 1 : 2, took < 45 ? "" : "s");
  printf("Time: %.0f microseconds\\n", took);
}
@timeline`,
      ),
      'PyTorch, XLA and others do this by themselves when they compile a model. It’s called fusion.',
    ),
  ],
  1914: [
    hands(
      'A hundred percent of what?',
      'The upper bar is what the usual display shows. The lower one counts who’s really at work. Try to fool the display first. Then fill the hall.',
      sim(
        'busylight',
        {},
        'Get the display to *100%* with less than *1%* at work, and then have at least *80%* really at work.',
        'fooled=1 real>=80',
      ),
    ),
    hands(
      'One person sweeps the hall',
      'The kernel runs the whole time, so the display says 100%. But look at the three brackets: one block with one single thread takes care of 16,384 stones. Send a crowd.',
      gpu(
        `__global__ void sweep(int* wall, int n) {
  int people = gridDim.x * blockDim.x;
  int me = blockIdx.x * blockDim.x + threadIdx.x;

  for (int i = me; i < n; i += people)
    wall[i] = wall[i] * 3 + 1;
}

int main() {
  int* wall = on_gpu(16384);
  sweep<<<1, 1>>>(wall, 16384);         // try <<<128, 128>>>
  report();
}`,
        'Send 128 blocks with 128 people each.',
        '<<<1, 1>>> ~> <<<128, 128>>>',
        'Lanes busy 100%',
        `${tools}
void report() {
  double start = microseconds();
  cudaDeviceSynchronize();
  printf("Display: 100%%, for %.0f microseconds\\n", microseconds() - start);
}
@meter lanes time`,
      ),
      'The display says the same in both cases. Only the time, and the share of busy lanes, show what’s going on.',
    ),
  ],
  1915: [
    hands(
      'Slower, and no later',
      'The hall may draw 700 watts. A higher clock needs more power for each beat, not only more beats. Turn it down for both kernels and compare what it costs you.',
      sim(
        'warmhall',
        {},
        'Save at least *25%* energy for the kernel that mostly fetches, with at most *2%* more time.',
        'saved>=25 longer<=2',
      ),
    ),
    hands(
      'Look it up or work it out?',
      'The square roots are in a table in the warehouse, so that nobody has to work them out. On an old computer, that was clever. Here, the way to the table costs more than the sum.',
      gpu(
        `__global__ void roots(float* table, int* wall, float* out) {
  int me = blockIdx.x * 32 + threadIdx.x;
  int stone = wall[me];

  float root = table[stone];         // try sqrtf(stone)

  out[me] = root * 2;
}`,
        'Work it out with `sqrtf(stone)`.',
        'table[stone]; ~> sqrtf(stone);',
        'Bytes moved 131,072',
        `${tools}
int main() {
  static float t[16384];
  static int here[16384];
  float check;
  for (int i = 0; i < 16384; i++) {
    t[i] = sqrtf(i);
    here[i] = i * 6007 % 16384;
  }
  float *table = floats_on_gpu(16384), *out = floats_on_gpu(16384);
  int* wall = on_gpu(16384);
  cudaMemcpy(table, t, sizeof(t), cudaMemcpyHostToDevice);
  cudaMemcpy(wall, here, sizeof(here), cudaMemcpyHostToDevice);
  roots<<<512, 32>>>(table, wall, out);
  cudaMemcpy(&check, out + 5, 4, cudaMemcpyDeviceToHost);
  printf("Stone 5: %.2f\\n", check);
}
@meter bytes time`,
      ),
      'The table saved a few beats and cost a trip across the yard. In energy, the difference is even larger than in time.',
    ),
  ],
  1916: [
    hands(
      'Four suspects',
      'The kernel takes 100 milliseconds, and it should be ten times faster. The profiler shows where the time goes. Each repair costs you a day, so don’t start with the one that’s the most fun.',
      sim(
        'findbrake',
        {},
        'Make it at least *7* times faster with *3* repairs.',
        'faster>=7 repairs<=3',
      ),
    ),
    hands(
      'The slip that’s written 64 times',
      'The meter for this kernel looks fine: all lanes are busy, and the trolleys are full. Still, it takes ages. The brake isn’t in the kernel. It’s in the office, in the last few lines.',
      gpu(
        `__global__ void lay(int* wall, int row) {
  int me = (blockIdx.x + row) * 256 + threadIdx.x;
  wall[me] = wall[me] + 1;
}

void lay_all(int* wall) {
  // Try one call with 64 blocks: lay<<<64, 256>>>(wall, 0);
  for (int row = 0; row < 64; row++)
    lay<<<1, 256>>>(wall, row);
}`,
        'Replace the loop with one single call for all rows.',
        '  for (int row = 0; row < 64; row++)\\n    lay<<<1, 256>>>(wall, row); ~>   lay<<<64, 256>>>(wall, 0);',
        '/Time: \\d\\d micro/',
        `${tools}
void lay_all(int* wall);
int main() {
  int* wall = on_gpu(16384);
  cudaDeviceSynchronize();
  double start = microseconds();
  lay_all(wall);
  cudaDeviceSynchronize();
  printf("Time: %.0f microseconds\\n", microseconds() - start);
}
@timeline`,
      ),
      'Each slip costs a few microseconds, however small the job is. So look at the timeline before you look at the kernel.',
    ),
  ],
} as Record<number, [Page, Page]>
