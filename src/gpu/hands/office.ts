import { hands, sim, type Page } from '../../read/model.ts'
import { gpu, python } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1861: [
    hands(
      'How many people for one day?',
      'Everybody here is slow. One stone takes them twenty seconds, because it has to be found, turned and pressed into the mortar. How many people do you need to get the wall done by tomorrow?',
      sim(
        'stonelaying',
        {},
        'Finish the wall within *1* day, although everyone needs *20* seconds for a stone.',
        'days<=1 slow>=20',
      ),
    ),
    hands(
      'Your first crew',
      'This is the code that every worker gets. `threadIdx.x` is the number on their back, and `blockIdx.x` is the number of their crew. Right now, only one crew of 40 has come to work.',
      gpu(
        `__global__ void lay(int* wall) {
  int stone = blockIdx.x * 40 + threadIdx.x;
  wall[stone] = blockIdx.x < 11 ? BLUE : SAND;
}

int main() {
  int* wall = on_gpu(40 * 15);
  lay<<<1, 40>>>(wall);        // try 15 crews
  look(wall, 40, 15, "The wall");
}`,
        'Send 15 crews instead of 1, so that every row gets one.',
        '<<<1, 40>>> ~> <<<15, 40>>>',
        '600 of 600',
        tools + '@meter threads',
      ),
      'You didn’t write a loop. You said how many workers there are, and each of them laid one stone.',
    ),
  ],
  1862: [
    hands(
      'Who gets there first?',
      'The cars are three times as quick as the buses. Try a few people, then a few hundred. Somewhere in between, the winner changes.',
      sim(
        'carsorbuses',
        {},
        'Find the smallest crowd that gets there sooner by bus. It’s below *20* people.',
        'win=1 people<=17',
      ),
    ),
    hands(
      '64 times the work',
      'The first line sends one crew of 32, and so does the second. Send 64 crews with the second line. How much longer will they take?',
      gpu(
        `__global__ void lay(int* wall) {
  int stone = blockIdx.x * 32 + threadIdx.x;
  wall[stone] = SUN;
}

int main() {
  int* wall = on_gpu(32 * 64);
  lay<<<1, 32>>>(wall);
  lay<<<1, 32>>>(wall);        // try 64 crews
}`,
        'Send 64 crews with the second line.',
        'lay<<<1, 32>>>(wall);        // try ~> lay<<<64, 32>>>(wall);        // try',
        '/Threads 2,048, Time 0\\.[45]/',
        tools + '@meter threads time',
      ),
      '64 times as many stones, and it takes about a sixth longer. A single crew leaves most of the GPU empty, just like a bus with one passenger.',
    ),
  ],
  1863: [
    hands(
      'Calculate with a triangle',
      'Two tables with 48 numbers, painted as shades of gray. Lay the pictures on top of each other, and the chip adds them up. But only where a triangle is.',
      sim(
        'pictureadd',
        {},
        'Do all *48* sums with *one* triangle. It may stick out over the edge.',
        'places>=48 triangles<=1',
      ),
    ),
    hands(
      'And without the triangle',
      'The same sum today. No picture, no triangle, no color: eight threads, and each one takes care of one place in the lists.',
      gpu(
        `__global__ void combine(float* a, float* b, float* out) {
  int i = threadIdx.x;
  out[i] = a[i] + b[i];        // try *
}`,
        'Multiply the numbers instead of adding them.',
        'a[i] + b[i];        // try * ~> a[i] * b[i];',
        '8 and 80 make 640',
        tools +
          `
int main() {
  float first[8], second[8], sum[8];
  float *a, *b, *out;
  for (int i = 0; i < 8; i++) { first[i] = i + 1; second[i] = 10 * (i + 1); }
  cudaMalloc(&a, 32); cudaMalloc(&b, 32); cudaMalloc(&out, 32);
  cudaMemcpy(a, first, 32, cudaMemcpyHostToDevice);
  cudaMemcpy(b, second, 32, cudaMemcpyHostToDevice);
  combine<<<1, 8>>>(a, b, out);
  cudaMemcpy(sum, out, 32, cudaMemcpyDeviceToHost);
  for (int i = 0; i < 8; i++) printf("%g and %g make %g\\n", first[i], second[i], sum[i]);
}`,
      ),
      'That’s all that’s left of the trick. You write down what one thread does, and the machine does it for every place.',
    ),
  ],
  1864: [
    hands(
      'Write a line for your own GPU',
      'This isn’t a model. Your line is sent to the graphics chip in the device in front of you, and it’s worked out once for every point. Change a number, or write something of your own.',
      sim(
        'oneformula',
        {},
        'Let more than *1,000,000* stones work out their color, and make them move with the time `t`.',
        'stones>=1000000 moves=1',
      ),
    ),
    hands(
      'Rings from one formula',
      'Every stone measures how far it is from the center, and then it knows whether it’s orange or white. No stone asks another one.',
      gpu(
        `__global__ void paint(int* wall) {
  int x = threadIdx.x - 24, y = blockIdx.x - 15;
  float far = sqrtf(x * x + y * y);
  int ring = far / 3;          // try 6

  int color = ring % 2 ? CORAL : WHITE;
  wall[blockIdx.x * 48 + threadIdx.x] = color;
}`,
        'Make the rings twice as wide: divide by 6.',
        'far / 3;          // try 6 ~> far / 6;',
        '730 #ff7f5c',
        tools +
          `
int main() {
  int* wall = on_gpu(48 * 30);
  paint<<<30, 48>>>(wall);
  look(wall, 48, 30, "Rings");
}
@meter threads lanes`,
      ),
    ),
  ],
  1865: [
    hands(
      'Shake up the order',
      'Eight places, five loops. First, they go one after the other, and that’s always right. Then shake them up. If the result stays the same, a crew can do it.',
      sim(
        'anyorder',
        {},
        'Find *three* loops that stay right in any order, and *two* that don’t.',
        'safe>=3 broken>=2',
      ),
    ),
    hands(
      'Rewrite it, then share it out',
      'Money that grows by half every year. Each year needs the year before, but all ten threads start at once, and the year before isn’t done yet. So most of them multiply zeros.',
      gpu(
        `__global__ void grow(float* money) {
  int year = threadIdx.x;
  if (year == 0) return;       // starts with 100

  // Try this instead: 100 * powf(1.5f, year)
  money[year] = money[year - 1] * 1.5f;
}`,
        'Let every thread work out its own year: `100 * powf(1.5f, year)`.',
        '= money[year - 1] * 1.5f ~> = 100 * powf(1.5f, year)',
        '3844',
        tools +
          `
int main() {
  float *money, start = 100, here[10];
  cudaMalloc(&money, 40);
  cudaMemset(money, 0, 40);
  cudaMemcpy(money, &start, 4, cudaMemcpyHostToDevice);
  grow<<<1, 10>>>(money);
  cudaMemcpy(here, money, 40, cudaMemcpyDeviceToHost);
  for (int i = 0; i < 10; i++) printf("Year %d: %.0f\\n", i, here[i]);
  bars(here, 10, "Money after each year");
}`,
      ),
      'The chain was in the recipe, not in the problem. Often, that’s the most important step: find a way to say it so that nobody has to wait.',
    ),
  ],
  1866: [
    hands(
      'Get ten times as quick',
      'A program takes 100 seconds, and 80 of them are arithmetic. Give that part to a GPU and make it as quick as you like. What happens to the rest?',
      sim(
        'wheretime',
        {},
        'Make the whole program *10* times as quick with at most *2* other changes.',
        'times>=10 changes<=2',
      ),
    ),
    hands(
      'Write it down first',
      'Before anybody rents a GPU, a list like this helps. It says how long each part takes, and which parts get quicker.',
      python(
        `seconds = {"load": 5, "unpack": 10, "compute": 80, "save": 5}
quicker = {"compute": 100}     # try adding "unpack": 10

total = 0
for part, before in seconds.items():
    after = before / quicker.get(part, 1)
    total = total + after
    print(f"{part:8} {before:3} s, then {after:4.1f} s")

times = sum(seconds.values()) / total
print(f"All together: {times:.1f} times as quick")`,
        'Let the GPU do the unpacking too, 10 times as quick.',
        '{"compute": 100}     # try adding "unpack": 10 ~> {"compute": 100, "unpack": 10}',
        '8.5 times',
      ),
      'The big part was already nearly gone. From 4.8 to 8.5 times, just by looking at one of the small ones.',
    ),
  ],
  1867: [
    hands(
      'Load the truck',
      'All stones start in the office. The truck brings them to the crew, and in the end, it brings them back. The office could also do the work itself.',
      sim(
        'truckride',
        {},
        'Make the trip pay off although each stone only needs *10* sums.',
        'win=1 sums<=10',
      ),
    ),
    hands(
      'Leave the stones in the hall',
      'The crew brightens the wall three times. After every round, the wall goes back to the office, and then it comes again. In the picture, you can see who waits for whom.',
      gpu(
        `int main() {
  int* wall = on_gpu(N);
  for (int round = 0; round < 3; round++) {
    // Try "if (round == 0)" in front of this line
    cudaMemcpy(wall, here, BYTES, cudaMemcpyHostToDevice);

    brighten<<<N / 256, 256>>>(wall);

    // and "if (round == 2)" in front of this one
    cudaMemcpy(here, wall, BYTES, cudaMemcpyDeviceToHost);
  }
  printf("%.0f microseconds\\n", microseconds());
}`,
        'Bring the wall only before the first round, and fetch it only after the last.',
        `    cudaMemcpy(wall ~>     if (round == 0) cudaMemcpy(wall
    cudaMemcpy(here ~>     if (round == 2) cudaMemcpy(here`,
        '/^1\\d\\d microseconds/',
        tools +
          `
const int N = 102400, BYTES = 4 * 102400;
int here[102400];
__global__ void brighten(int* wall) {
  int i = blockIdx.x * 256 + threadIdx.x;
  wall[i] = wall[i] + 0x101010;
}
@timeline`,
      ),
      'The crew hasn’t become any quicker. It just doesn’t have to wait for the truck in between anymore.',
    ),
  ],
  1868: [
    hands(
      'Six orders on the desk',
      'The office is quick at everything that has to be done step by step. The crew is quick when there’s enough for everybody. Both can work at the same time.',
      sim('sixorders', {}, 'Get all six orders done within *31* milliseconds.', 'time<=31'),
    ),
    hands(
      'A program that decides for itself',
      'Many real programs do exactly this: they look at the size of the job and then choose. Here, even the smallest one is sent to the GPU.',
      gpu(
        `const int LIMIT = 100;          // try 5000

int main() {
  for (int stones = 1000; stones <= 100000; stones *= 10) {
    double begin = microseconds();

    if (stones < LIMIT) office(stones);
    else crew(stones);

    double time = microseconds() - begin;
    printf("%6d stones: %3.0f microseconds\\n", stones, time);
  }
}`,
        'Let the office do everything below 5,000 stones.',
        '100;          // try 5000 ~> 5000;',
        '/ 1000 stones: +[1-9] micro/',
        tools +
          `
__global__ void add_one(int* wall, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) wall[i] += 1;
}
int here[100000];
void office(int n) {
  for (int i = 0; i < n; i++) here[i] += 1;
}
void crew(int n) {
  int* wall;
  cudaMalloc(&wall, n * sizeof(int));
  cudaMemcpy(wall, here, n * sizeof(int), cudaMemcpyHostToDevice);
  add_one<<<(n + 255) / 256, 256>>>(wall, n);
  cudaMemcpy(here, wall, n * sizeof(int), cudaMemcpyDeviceToHost);
  cudaFree(wall);
}`,
      ),
      'The limit isn’t the same everywhere. You measure it on the machine that will do the work.',
    ),
  ],
} as Record<number, [Page, Page]>
