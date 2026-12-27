import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1869: [
    hands(
      'One line, 128 people',
      'All of them read the same line, and each one puts in their own number for `i`. Move the three numbers until the wall looks like the plan. Then take the next plan.',
      sim('onesheet', {}, 'Lay all *three* plans, and only change the numbers in the line.', 'plans>=3'),
    ),
    hands(
      'Say hello, everybody',
      'Four blocks with two threads each, and they all run the same line. Run it, and look at the order of the blocks. Nobody has promised that block 0 goes first.',
      gpu(
        `__global__ void hello() {
  printf("Hello from block %d, thread %d\\n",
         blockIdx.x, threadIdx.x);
}

int main() {
  hello<<<4, 2>>>();           // try 3 threads per block
}`,
        'Start 3 threads in every block instead of 2.',
        '<<<4, 2>>> ~> <<<4, 3>>>',
        'block 3, thread 2',
        '@shuffle 5',
      ),
      'There’s one `printf` in the recipe, and a line from everybody comes out. That’s the whole idea of a kernel.',
    ),
  ],
  1870: [
    hands(
      'Whose stone is this?',
      'The wall is cut into blocks, and each block into places. Tap a stone, and two pairs of numbers tell you who lays it. Below, you can see how they make x and y again.',
      sim(
        'whereami',
        {},
        'With blocks of 8 × 8, find the stone that thread *5, 2* of block *3, 1* lays.',
        'size=8 bx=3 by=1 tx=5 ty=2',
      ),
    ),
    hands(
      'Ten blocks on top of each other',
      'Ten blocks with 64 threads each: that should be enough for 640 stones. But all ten blocks lay the first row, because every thread only looks at its number inside the block.',
      gpu(
        `__global__ void lay(int* wall) {
  // Try: blockIdx.x * blockDim.x + threadIdx.x
  int i = threadIdx.x;
  wall[i] = blockIdx.x % 2 ? CORAL : SAND;
}

int main() {
  int* wall = on_gpu(64 * 10);
  lay<<<10, 64>>>(wall);
  look(wall, 64, 10, "Ten blocks");
}`,
        'Give everybody a number that’s unique on the whole wall.',
        'int i = threadIdx.x; ~> int i = blockIdx.x * blockDim.x + threadIdx.x;',
        '640 of 640',
        tools + '@meter threads',
      ),
      'You’ll write this line at the start of nearly every kernel: skip the blocks in front of me, then count on inside my own.',
    ),
  ],
  1871: [
    hands(
      'Cut 200 stones into crews',
      'With crews of 64, it never comes out even. Too few crews forget the last stones. One more crew lays stones where there’s no wall.',
      sim(
        'cutcrews',
        {},
        'Lay all *200* stones, forget *0* and put *0* beyond the wall.',
        'stones=200 missing=0 outside=0',
      ),
    ),
    hands(
      'Round up, please',
      'Dividing whole numbers in C cuts off the rest: 200 / 64 is 3. The kernel already checks whether a place exists. Only the number of blocks is still wrong.',
      gpu(
        `__global__ void lay(int* wall, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) wall[i] = LEAF;   // nobody beyond the wall
}

int main() {
  const int n = 200;
  int* wall = on_gpu(n);

  lay<<<n / 64, 64>>>(wall, n);   // try (n + 63) / 64
  look(wall, 40, 5, "200 stones");
}`,
        'Round up: `(n + 63) / 64` blocks.',
        '<<<n / 64 ~> <<<(n + 63) / 64',
        '200 of 200',
        tools + '@meter threads',
      ),
    ),
  ],
  1872: [
    hands(
      'Four numbers on a trip',
      'The numbers 1, 2, 3, 4 lie in the office. A crew in the hall should double them, and the office wants to read the result. Six steps are possible. In which order do they work?',
      sim(
        'twohouses',
        {},
        'Read the right result in the office, with only *5* steps.',
        'right=1 steps<=5',
      ),
    ),
    hands(
      'Something is missing',
      'Everything seems right: a room on the GPU, the numbers are brought over, the kernel runs. And the program still prints the old numbers. The last trip is only a comment.',
      gpu(
        `int main() {
  int here[4] = {1, 2, 3, 4};
  int* there;
  cudaMalloc(&there, 16);

  cudaMemcpy(there, here, 16, cudaMemcpyHostToDevice);
  twice<<<1, 4>>>(there);

  // Try it without the two slashes:
  // cudaMemcpy(here, there, 16, cudaMemcpyDeviceToHost);

  for (int i = 0; i < 4; i++) printf("%d ", here[i]);
}`,
        'Let the truck drive back: take away the two slashes in front of the last `cudaMemcpy`.',
        '// cudaMemcpy ~> cudaMemcpy',
        '2 4 6 8',
        `
__global__ void twice(int* a) {
  a[threadIdx.x] = a[threadIdx.x] * 2;
}`,
      ),
      'No error and no warning. The result was there all the time, only in the other house.',
    ),
  ],
  1873: [
    hands(
      'When should the office look?',
      'The slip is handed over in a moment, and the crew needs 60 microseconds. In the meantime, the office has 40 microseconds of other work. Find a plan that’s right and quick.',
      sim(
        'orderslip',
        {},
        'See the finished wall, and be done within *70* microseconds.',
        'right=1 time<=70',
      ),
    ),
    hands(
      'Too early at the wall',
      'This copy is asynchronous: the truck is ordered, and the program goes on at once. So the office looks at a wall that hasn’t arrived yet.',
      gpu(
        `void office(int* wall, int* here) {
  lay<<<30, 48>>>(wall);
  cudaMemcpyAsync(here, wall, 5760, cudaMemcpyDeviceToHost);

  // Try it without the two slashes:
  // cudaDeviceSynchronize();

  show(here, 48, 30, "What the office sees");
}`,
        'Wait until the GPU has done everything: take away the two slashes.',
        '// cudaDeviceSynchronize ~> cudaDeviceSynchronize',
        '1440 of 1440',
        tools +
          `
__global__ void lay(int* wall) {
  int x = threadIdx.x, y = blockIdx.x;
  int far = (x - 24) * (x - 24) + (y - 15) * (y - 15);
  wall[y * 48 + x] = far < 90 ? SUN : y < 22 ? SKY : BLUE;
}
int main() {
  int *here, *wall = on_gpu(1440);
  cudaMallocHost(&here, 5760);
  for (int i = 0; i < 1440; i++) here[i] = 0;
  office(wall, here);
}
@timeline`,
      ),
    ),
  ],
  1874: [
    hands(
      'Which number is wrong?',
      'The fish is 48 stones wide, and in memory, its rows stand in one long line. Here, somebody has written the wrong width into the formula. Programmers see such pictures all the time.',
      sim('shear', {}, 'Get the fish straight again. It’s off by *0* stones.', 'off=0'),
    ),
    hands(
      'Look into the mirror',
      'Every thread takes one stone from the old wall and lays it on the new one. So far, it takes the same place. In the mirror, the stone at the far left comes from the far right.',
      gpu(
        `__global__ void turn(int* old, int* wall) {
  int x = blockIdx.x * 8 + threadIdx.x;
  int y = blockIdx.y * 8 + threadIdx.y;

  int from = x;                // try WIDE - 1 - x
  wall[y * WIDE + x] = old[y * WIDE + from];
}`,
        'Take the stone from the other side: `WIDE - 1 - x`.',
        'from = x; ~> from = WIDE - 1 - x;',
        '/eye is in column 3\\d/',
        tools +
          `
const int WIDE = 48, HIGH = 32;
int main() {
  int here[1536], eye = 0, n = 0;
  int* old = picture_on_gpu(WIDE, HIGH, "fish");
  int* wall = on_gpu(WIDE * HIGH);
  turn<<<dim3(6, 4), dim3(8, 8)>>>(old, wall);
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  show(here, WIDE, HIGH, "The new wall");
  for (int i = 0; i < WIDE * HIGH; i++)
    if (here[i] == INK) { eye += i % WIDE; n++; }
  printf("The eye is in column %d\\n", eye / n);
}`,
      ),
      'Only the place to read from has changed. That’s what most work on pictures comes down to: which stone do I take, and where do I lay it?',
    ),
  ],
  1875: [
    hands(
      'The same kernel six times',
      'It adds one list to another. Go through the languages, and look for the part that you know. Then ask for a word.',
      sim(
        'phrasebook',
        {},
        'Look up *four* words in at least *three* languages other than CUDA.',
        'words>=4 tongues>=3',
      ),
    ),
    hands(
      'A chip with crews of 64',
      'On many cards by AMD, a crew has 64 people. This program was written for crews of 32, and it runs there without any change. But half of the crew has nothing to do.',
      gpu(
        `__global__ void lay(int* wall) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  wall[i] = i / 64 % 2 ? BLUE : SKY;
}

int main() {
  int* wall = on_gpu(64 * 16);
  lay<<<32, 32>>>(wall);       // try 16 blocks of 64
}`,
        'Fill the crews: 16 blocks with 64 threads.',
        '<<<32, 32>>> ~> <<<16, 64>>>',
        'Lanes busy 100%',
        tools + '@warp 64\n@meter threads steps lanes',
      ),
      'The result is the same with both. That’s the difference between a program that’s correct on every chip and one that’s also quick there.',
    ),
  ],
  1876: [
    hands(
      'Soften the edges',
      'Each stone adds up itself and its eight neighbors and takes the average. At the edge of the wall, some neighbors are missing, and if you count them as black, a dark frame grows.',
      sim(
        'softedges',
        {},
        'Soften the wall in *3* rounds, without a dark edge.',
        'rounds>=3 dark<=0 soft=1',
      ),
    ),
    hands(
      'Write the blur',
      'Two loops walk over the neighbors, and the `if` skips the ones that don’t exist. `R` says how far a stone looks. With 1, that’s nine stones. How many are there with 3?',
      gpu(
        `const int R = 1;               // try 3

__global__ void soften(float* old, float* wall) {
  int x = threadIdx.x, y = blockIdx.x;
  float sum = 0, count = 0;

  for (int j = y - R; j <= y + R; j++)
    for (int i = x - R; i <= x + R; i++)
      if (i >= 0 && i < 48 && j >= 0 && j < 30) {
        sum += old[j * 48 + i];
        count++;
      }
  wall[y * 48 + x] = sum / count;
}`,
        'Let every stone look 3 places far.',
        'R = 1; ~> R = 3;',
        '/Largest step: 0\\.[01]/',
        tools +
          `
int main() {
  int color[1440];
  float here[1440], most = 0;
  load_picture(color, 48, 30, "fish");
  for (int i = 0; i < 1440; i++) here[i] = ((color[i] >> 8) & 255) / 255.0f;
  float *old = floats_on_gpu(1440), *wall = floats_on_gpu(1440);
  cudaMemcpy(old, here, sizeof(here), cudaMemcpyHostToDevice);
  soften<<<30, 48>>>(old, wall);
  cudaMemcpy(here, wall, sizeof(here), cudaMemcpyDeviceToHost);
  show(here, 48, 30, "Softened");
  for (int i = 1; i < 1440; i++)
    if (i % 48) most = fmaxf(most, fabsf(here[i] - here[i - 1]));
  printf("Largest step: %.2f\\n", most);
}
@meter steps time`,
      ),
      '49 stones instead of 9, and you can see it in the number of instructions. Blurring is easy to share out, but it isn’t free.',
    ),
  ],
} as Record<number, [Page, Page]>
