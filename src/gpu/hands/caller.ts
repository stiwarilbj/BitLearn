import { hands, sim, type Page } from '../../read/model.ts'
import { c, gpu, python } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1877: [
    hands(
      'Nuri has one voice',
      'Eight people hold the numbers 0 to 7. Every call goes to all of them, and all of them do it at the same moment. Reach the row at the top, with as few calls as you can.',
      sim('caller', {}, 'Reach all *three* rows.', 'rows>=3'),
    ),
    hands(
      'Twenty people for a crew of 32',
      'The hall always sends whole crews. If a block has 20 threads, the crew comes with 32 people anyway, and 12 of them only stand there. The number at the bottom shows how many hands are busy.',
      gpu(
        `__global__ void lay(int* wall) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  wall[i] = blockIdx.x % 2 ? CORAL : SKY;
}

int main() {
  int* wall = on_gpu(640);
  lay<<<32, 20>>>(wall);        // try <<<20, 32>>>
  look(wall, 40, 16, "640 stones");
}`,
        'Turn it around: 20 blocks with 32 threads each.',
        '<<<32, 20>>> ~> <<<20, 32>>>',
        'Lanes busy 100%',
        tools + '@meter threads steps lanes',
      ),
      'The same 640 stones and the same threads, only cut differently. So block sizes are nearly always a multiple of 32.',
    ),
  ],
  1878: [
    hands(
      'Sort out the colors',
      'Red stones need five calls, blue ones five others, and two are for everybody. While Nuri speaks to the red ones, the blue ones wait. Let stones change places, and watch the calls.',
      sim('halfwait', {}, 'Get both crews through with *14* calls in total.', 'calls<=14'),
    ),
    hands(
      'Every other one is different',
      'In this kernel, even places get a costly pattern and odd ones a different one. So every single crew hears both. If you decide by block instead, each crew only needs one of the two.',
      gpu(
        `__global__ void lay(int* wall) {
  int i = blockIdx.x * 32 + threadIdx.x;

  if (i % 2)                   // try blockIdx.x % 2
    wall[i] = press(i, CORAL);
  else
    wall[i] = polish(i, BLUE);
}`,
        'Decide by the number of the block: `blockIdx.x % 2`.',
        'if (i % 2) ~> if (blockIdx.x % 2)',
        'Lanes busy 100%',
        tools +
          `
__device__ int press(int i, int color) {
  int sum = i;
  for (int k = 0; k < 20; k++) sum = sum * 3 + k;
  return sum == 7 ? SUN : color;
}
__device__ int polish(int i, int color) {
  int sum = i;
  for (int k = 0; k < 20; k++) sum = sum * 5 + k;
  return sum == 7 ? SUN : color;
}
int main() {
  int* wall = on_gpu(32 * 16);
  lay<<<16, 32>>>(wall);
  look(wall, 32, 16, "The wall");
}
@meter steps lanes time`,
      ),
      'An `if` alone isn’t the problem. It only costs you something when people of the same crew give different answers.',
    ),
  ],
  1879: [
    hands(
      'The hardest stone sets the pace',
      'For each stone of this picture, you repeat a small sum until it gets too large. Far outside, that takes one round, and in the dark middle 64. Cut the wall into crews and look at who waits.',
      sim('fractal', {}, 'Get the whole picture done in less than *2,000* calls.', 'whole=1 calls<2000'),
    ),
    hands(
      'Draw the famous picture',
      'This is the kernel behind it. Each stone adds up on its own, and `LIMIT` says after how many rounds you give up. More rounds make the edge finer, but the crews get longer, too.',
      gpu(
        `const int LIMIT = 40;          // try 12

__global__ void lay(int* wall) {
  int px = threadIdx.x, py = blockIdx.x;
  float cx = px / 24.0f - 2.0f, cy = py / 24.0f - 0.83f;
  float x = 0, y = 0;
  int n = 0;

  while (n < LIMIT && x * x + y * y < 4) {
    float next = x * x - y * y + cx;
    y = 2 * x * y + cy;
    x = next;
    n++;
  }
  wall[py * 64 + px] = n == LIMIT ? INK : shade(n);
}`,
        'Give up after 12 rounds, and compare the edge and the number of instructions.',
        'LIMIT = 40; ~> LIMIT = 12;',
        'Stones that gave up: 1096',
        tools +
          `
__device__ int shade(int n) {
  return n < 3 ? 0xdcecff : n < 5 ? SKY : n < 8 ? BLUE : n < 14 ? SUN : CORAL;
}
int main() {
  int here[2560], dark = 0;
  int* wall = on_gpu(2560);
  lay<<<40, 64>>>(wall);
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  show(here, 64, 40, "Mandelbrot");
  for (int i = 0; i < 2560; i++) dark += here[i] == INK;
  printf("Stones that gave up: %d\\n", dark);
}
@meter steps lanes`,
      ),
    ),
  ],
  1880: [
    hands(
      'Tidy up the two branches',
      'Both branches measure, mix glue and press the stone. Only the line in between is different. Move the shared lines out, but be careful: a stone can’t be pressed before it’s there.',
      sim('meetagain', {}, 'Get it done in *30* calls, and keep it right.', 'beats<=30 right=1'),
    ),
    hands(
      'The same call twice',
      'Look at the two branches: both call `bake`, only with another color. A mixed crew bakes twice. Choose the color first, and then bake once for everybody.',
      gpu(
        `__global__ void lay(int* wall) {
  int i = blockIdx.x * 32 + threadIdx.x;

  if (i % 3 == 0)
    wall[i] = bake(i, CORAL);
  else
    wall[i] = bake(i, SAND);

  // Try only this instead of the if and the else:
  // wall[i] = bake(i, i % 3 == 0 ? CORAL : SAND);
}`,
        'Use the last line in place of the `if` and the `else`.',
        '  if (i % 3 == 0)\\n    wall[i] = bake(i, CORAL);\\n  else\\n    wall[i] = bake(i, SAND);\\n ~> \n// wall[i] = ~> wall[i] =',
        'Lanes busy 100%',
        tools +
          `
__device__ int bake(int i, int color) {
  int heat = i;
  for (int k = 0; k < 30; k++) heat = heat * 3 % 1009 + k;
  return heat < 0 ? INK : color;
}
int main() {
  int* wall = on_gpu(32 * 12);
  lay<<<12, 32>>>(wall);
  look(wall, 32, 12, "The wall");
}
@meter steps lanes time`,
      ),
      'Compilers can do that on their own in simple cases. With long branches, they often can’t, and then it’s up to you.',
    ),
  ],
  1881: [
    hands(
      'A crew inside the processor',
      'An ordinary processor also has commands that take several numbers at once. Choose how many, and look at what happens to the rest that doesn’t fill a command.',
      sim('cpuvectors', {}, 'Get through *100* numbers with *7* commands.', 'numbers=100 commands<=7'),
    ),
    hands(
      'An if without an if',
      'This is C for a normal processor. The mask is 1 or 0 for each number, and it chooses between two results. There’s no branch at all, so a vector command can do eight of them at once.',
      c(
        `#include <stdio.h>

int main(void) {
  int price[8] = {12, 45, 30, 8, 60, 22, 51, 5};
  int limit = 40;                 // try 20

  for (int i = 0; i < 8; i++) {
    int mask = price[i] > limit;
    int half = price[i] / 2;
    price[i] = mask * half + (1 - mask) * price[i];
    printf("%d ", price[i]);
  }
}`,
        'Halve every price above 20.',
        'limit = 40; ~> limit = 20;',
        '12 22 15 8 30 11 25 5',
      ),
      'Every number does both sums, and the mask throws one away. A warp does exactly the same, only that the hardware keeps the mask for you.',
    ),
  ],
  1882: [
    hands(
      'Never a silent moment',
      'A crew hears four calls, and then it needs stones from the warehouse. That takes 20 beats. Nuri could wait. Or Nuri could turn to another crew that already has its stones.',
      sim(
        'nextcrew',
        {},
        'Keep Nuri busy at least *95%* of the time, with at most *6* crews.',
        'busy>=95 crews<=6 wait>=20',
      ),
    ),
    hands(
      'Sixteen times the work for free',
      'Each block here is one crew that has to fetch a lot from the warehouse. One crew needs a certain time. How long do 16 crews need? Don’t calculate, just try it.',
      gpu(
        `__global__ void fetch(float* wall) {
  int i = blockIdx.x * 32 + threadIdx.x;
  float sum = 0;
  for (int k = 0; k < 8; k++)
    sum += wall[(i + k * 4096) % N];
  wall[i] = sum;
}

int main() {
  float* wall = floats_on_gpu(N);
  fetch<<<1, 32>>>(wall);       // try 16 blocks
}`,
        'Start 16 crews instead of 1, and compare the time.',
        '<<<1, 32>>> ~> <<<16, 32>>>',
        'Threads 512',
        tools + '\nconst int N = 65536;\n@cores 1\n@meter threads time',
      ),
      'Most of the time was waiting, and now others are using it. That’s why a GPU wants far more work than it has hands.',
    ),
  ],
  1883: [
    hands(
      'Fill the room',
      'A room of an H100 has seats for 64 crews, but also a limited number of registers, and one shelf for everybody. Whatever runs out first decides how many crews may come in.',
      sim(
        'roomfor',
        {},
        'Get all *64* crews in, and keep the *16* KB of shared memory for each block.',
        'crews>=64 shelf=16',
      ),
    ),
    hands(
      'Do the sum yourself',
      'NVIDIA’s compiler tells you how many registers a thread needs. With that number, a few lines are enough to see how full the room gets. This kernel needs 60 registers, which is a lot.',
      python(
        `registers = 60        # try 40, then 32
threads = 256

per_block = registers * threads
blocks = 65536 // per_block
blocks = min(blocks, 32)

crews = min(blocks * threads // 32, 64)
print("Blocks in the room:", blocks)
print("Crews in the room: ", crews, "of 64")`,
        'Find out what happens with 32 registers per thread.',
        'registers = 60 ~> registers = 32',
        '64 of 64',
      ),
      'With 40, there’s room for 48 crews. That’s often good enough: more crews only help as long as Nuri still has silent moments.',
    ),
  ],
  1884: [
    hands(
      'Three ways to hand out work',
      'There are 64 stones for eight crews, and some are harder than others. Hand them out as they come, sort them first, or give everybody a new one as soon as they’re done.',
      sim(
        'sortfirst',
        {},
        'Find a case where a plan saves *two thirds* of the time, and one where it saves *nothing*.',
        'much=1 none=1',
      ),
    ),
    hands(
      'An index is enough',
      'The stones don’t have to move. There’s a second list called `order`, and it says which stone comes next. It’s already sorted by effort. So far, the kernel doesn’t use it.',
      gpu(
        `__global__ void lay(int* effort, int* order, int* wall) {
  int i = blockIdx.x * 32 + threadIdx.x;
  int stone = i;               // try order[i]
  int rounds = effort[stone];

  int glue = 0;
  for (int k = 0; k < rounds; k++) glue += k;

  wall[stone] = rounds > 9 ? CORAL : SAND;
}`,
        'Take the stone from the sorted list: `order[i]`.',
        'stone = i; ~> stone = order[i];',
        'Lanes busy 100%',
        tools +
          `
int main() {
  int effort[512], order[512], at = 0;
  for (int i = 0; i < 512; i++) effort[i] = i * 37 % 64 < 16 ? 300 : 4;
  for (int hard = 0; hard < 2; hard++)
    for (int i = 0; i < 512; i++)
      if ((effort[i] > 9) == hard) order[at++] = i;
  int *e = on_gpu(512), *o = on_gpu(512), *wall = on_gpu(512);
  cudaMemcpy(e, effort, sizeof(effort), cudaMemcpyHostToDevice);
  cudaMemcpy(o, order, sizeof(order), cudaMemcpyHostToDevice);
  lay<<<16, 32>>>(e, o, wall);
  look(wall, 32, 16, "Hard ones in coral");
}
@cores 1
@meter steps lanes time`,
      ),
      'The wall looks exactly the same, with a quarter of the calls and less than half the time. To be fair, you’d have to count the sorting as well.',
    ),
  ],
} as Record<number, [Page, Page]>
