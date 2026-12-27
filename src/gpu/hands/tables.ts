import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1917: [
    hands(
      'Four numbers and a fish',
      'Each of the 360 stones has a place: so far across, so far down. A table with only four numbers says where it goes. Move the sliders, and follow the sum for the stone with the black edge.',
      sim('tablefish', {}, 'Let the fish look to the *other* side, without bending it.', 'off<=0.05'),
    ),
    hands(
      'One thread, one field',
      'Each thread works out one field of the result: its own row from the left table, times its own column from the right one. But this program takes a row from both. Look at how the second table is read.',
      gpu(
        `const int N = 2;

__global__ void multiply(int* left, int* right, int* result) {
  int row = threadIdx.x / N, column = threadIdx.x % N;

  int sum = 0;
  for (int k = 0; k < N; k++)
    sum += left[row * N + k]
         * right[column * N + k];     // try k * N + column

  result[row * N + column] = sum;
}`,
        'Walk down the column in the right table.',
        'right[column * N + k]; ~> right[k * N + column];',
        '/19 +22/',
        `const int N = 2;
${tools}
void print_table(int* t) {
  for (int r = 0; r < N; r++) {
    for (int c = 0; c < N; c++) printf("%3d ", t[r * N + c]);
    printf("\\n");
  }
}
int main() {
  int a[4] = {1, 2, 3, 4}, b[4] = {5, 6, 7, 8}, c[4];
  int *left = on_gpu(4), *right = on_gpu(4), *result = on_gpu(4);
  cudaMemcpy(left, a, sizeof(a), cudaMemcpyHostToDevice);
  cudaMemcpy(right, b, sizeof(b), cudaMemcpyHostToDevice);
  multiply<<<1, 4>>>(left, right, result);
  cudaMemcpy(c, result, sizeof(c), cudaMemcpyDeviceToHost);
  printf("1 2  times  5 6  is\\n3 4         7 8\\n\\n");
  print_table(c);
}`,
      ),
      'In the first field, that’s 1 × 5 + 2 × 7, so 19. All four threads do the same thing, each with its own row and column.',
    ),
  ],
  1918: [
    hands(
      'How large may a tile be?',
      'Two tables with 12 by 12 numbers make 1,728 sums. If everybody runs to the warehouse for each of them, that’s 3,600 numbers to carry, together with the results. With tiles, a number is used several times before it goes back.',
      sim(
        'tiled',
        {},
        'With room for *48* numbers, fetch at most *1,100* of them.',
        'fetch<=1100 shelf<=48',
      ),
    ),
    hands(
      'Tiles on the shelf',
      'Each block brings one tile of both tables onto its shelf, and all of its threads use them together. With tiles of 4 by 4, each number is used four times. Try larger ones.',
      gpu(
        `const int T = 4;                       // try 8 or 16

__global__ void multiply(float* A, float* B, float* C) {
  __shared__ float a[T][T], b[T][T];
  int x = threadIdx.x, y = threadIdx.y;
  int row = blockIdx.y * T + y, column = blockIdx.x * T + x;

  float sum = 0;
  for (int t = 0; t < N; t += T) {
    a[y][x] = A[row * N + t + x];
    b[y][x] = B[(t + y) * N + column];
    __syncthreads();
    for (int k = 0; k < T; k++)
      sum += a[y][k] * b[k][x];
    __syncthreads();
  }
  C[row * N + column] = sum;
}`,
        'Use tiles of 16 by 16.',
        'const int T = 4; ~> const int T = 16;',
        'Tiles of 16 by 16',
        `const int N = 64;
${tools}
int main() {
  float a[4096], b[4096], c[4096];
  for (int i = 0; i < 4096; i++) {
    a[i] = i % 7;
    b[i] = i / 64 == i % 64;
  }
  float *A = floats_on_gpu(4096), *B = floats_on_gpu(4096);
  float* C = floats_on_gpu(4096);
  cudaMemcpy(A, a, sizeof(a), cudaMemcpyHostToDevice);
  cudaMemcpy(B, b, sizeof(b), cudaMemcpyHostToDevice);
  dim3 blocks(N / T, N / T), people(T, T);
  multiply<<<blocks, people>>>(A, B, C);
  cudaMemcpy(c, C, sizeof(c), cudaMemcpyDeviceToHost);
  int right = 0;
  for (int i = 0; i < 4096; i++) right += c[i] == a[i];
  printf("Tiles of %d by %d: %d of 4096 fields are right\\n", T, T, right);
}
@meter bytes time`,
      ),
      'The number of sums hasn’t changed at all. Only the trips have become fewer.',
    ),
  ],
  1919: [
    hands(
      'Numbers that march',
      'Every little machine multiplies what comes in from the left and from above, adds it to its total, and passes both on. Nobody runs anywhere. Go through it beat by beat.',
      sim(
        'pulse',
        {},
        'Multiply two tables of *4* by *4* and go all the way to the end.',
        'done=1 size>=4',
      ),
    ),
    hands(
      'Build it with a crew',
      'Sixteen threads stand in a square. In each beat, everybody takes one number from the left neighbor and one from above. That’s a shuffle with a distance of 1 and one with 4. How many beats does it need?',
      gpu(
        `const int BEATS = 4;                   // try 7, then 10

__global__ void march(int* A, int* B, int* result) {
  int me = threadIdx.x, row = me / 4, column = me % 4;
  int a = 0, b = 0, sum = 0;

  for (int t = 0; t < BEATS; t++) {
    a = __shfl_up_sync(0xffffffff, a, 1);      // from the left
    b = __shfl_up_sync(0xffffffff, b, 4);      // from above

    int i = t - row, j = t - column;
    if (column == 0) a = i >= 0 && i < 4 ? A[row * 4 + i] : 0;
    if (row == 0) b = j >= 0 && j < 4 ? B[j * 4 + column] : 0;

    sum += a * b;
  }
  result[me] = sum;
}`,
        'Give the last number enough time to reach the last machine.',
        'BEATS = 4; ~> BEATS = 10;',
        '/Right fields: 16 of 16/',
        `${tools}
int main() {
  int a[16] = {2, 1, 3, 1, 1, 4, 1, 2, 3, 2, 2, 1, 1, 1, 2, 3};
  int b[16] = {1, 2, 1, 3, 3, 1, 2, 1, 2, 2, 1, 1, 1, 3, 2, 2};
  int c[16], right = 0;
  int *A = on_gpu(16), *B = on_gpu(16), *result = on_gpu(16);
  cudaMemcpy(A, a, sizeof(a), cudaMemcpyHostToDevice);
  cudaMemcpy(B, b, sizeof(b), cudaMemcpyHostToDevice);
  march<<<1, 16>>>(A, B, result);
  cudaMemcpy(c, result, sizeof(c), cudaMemcpyDeviceToHost);
  for (int r = 0; r < 4; r++) {
    for (int k = 0; k < 4; k++) {
      int sum = 0;
      for (int i = 0; i < 4; i++) sum += a[r * 4 + i] * b[i * 4 + k];
      right += c[r * 4 + k] == sum;
      printf("%3d ", c[r * 4 + k]);
    }
    printf("\\n");
  }
  printf("Right fields: %d of 16\\n", right);
}`,
      ),
      'The special units in a GPU do such a small table in one single beat. Here, you’ve seen what’s going on inside machines of this kind.',
    ),
  ],
  1920: [
    hands(
      'Is it a plus?',
      'There are three lists with 25 numbers each. Your drawing is multiplied with each of them, field by field, and the largest sum wins. That’s all this little network does.',
      sim(
        'layerlists',
        {},
        'Get a clear answer for all *3* shapes, at least once with your own drawing.',
        'shapes>=3',
      ),
    ),
    hands(
      'One layer of a network',
      'Three neurons, four inputs. Each thread multiplies the inputs with its own row of weights and adds everything up. One small thing is missing: a neuron only fires if its sum is above zero.',
      gpu(
        `__global__ void layer(float* weights, float* input,
                      float* output) {
  int neuron = threadIdx.x;
  float sum = 0;

  for (int i = 0; i < 4; i++)
    sum += weights[neuron * 4 + i] * input[i];

  output[neuron] = sum;         // try fmaxf(sum, 0)
}`,
        'Let nothing below zero through.',
        'output[neuron] = sum; ~> output[neuron] = fmaxf(sum, 0);',
        'Output: 3.0 0.0 5.5',
        `${tools}
int main() {
  float w[12] = {1, 0.5f, 0, 1, -1, 1, -0.5f, 0, 2, 0, 1, 0.5f};
  float in[4] = {1, 2, 3, 1}, out[3];
  in[0] = 1;
  float *weights = floats_on_gpu(12), *input = floats_on_gpu(4);
  float* output = floats_on_gpu(3);
  cudaMemcpy(weights, w, sizeof(w), cudaMemcpyHostToDevice);
  cudaMemcpy(input, in, sizeof(in), cudaMemcpyHostToDevice);
  layer<<<1, 3>>>(weights, input, output);
  cudaMemcpy(out, output, sizeof(out), cudaMemcpyDeviceToHost);
  printf("Input:  1 2 3 1\\n");
  printf("Output: %.1f %.1f %.1f\\n", out[0], out[1], out[2]);
}`,
      ),
      'This step is called ReLU. Without it, ten layers would be no better than a single one, because tables times tables is just another table.',
    ),
  ],
  1921: [
    hands(
      'What’s taking up all the space?',
      'Here’s a model with 7 billion weights and a card with 80 GB. Asking it something is easy. Switch to training and see what else wants to come in.',
      sim(
        'modelfits',
        {},
        'Train a model with at least *7* billion weights on a card with at most *80 GB*.',
        'fits=1 billions>=7 room<=80',
      ),
    ),
    hands(
      'Out of memory',
      'The practice GPU has 64 MB. This program asks for room for the weights, the slopes and the notes of the optimizer, one after the other. Somewhere along the way, it gets a no.',
      gpu(
        `const long WEIGHTS = 6000000;
const int BYTES = 4;                  // per number: try 2

int main() {
  ask_for("weights", WEIGHTS * BYTES);
  ask_for("slopes", WEIGHTS * BYTES);
  ask_for("two notes for each", 2 * WEIGHTS * BYTES);
}`,
        'Store every number in 2 bytes, so that everything fits.',
        'BYTES = 4; ~> BYTES = 2;',
        'two notes for each: 24 MB, fits',
        `void ask_for(const char* what, long bytes) {
  float* p;
  bool ok = cudaMalloc(&p, bytes) == cudaSuccess;
  printf("%s: %d MB, %s\\n", what, (int)(bytes / 1000000), ok ? "fits" : "no room left");
}`,
      ),
      'The weights were only a quarter of it. That’s why “it’s only 24 MB” doesn’t help you when you want to train.',
    ),
  ],
  1922: [
    hands(
      'The weight that won’t move',
      'One weight should go from 1 to 1.05, in 400 tiny steps. With 16 bits, it doesn’t get there, and there are two different reasons for it. You have a remedy for each.',
      sim('smallsteps', {}, 'Bring the weight within *5%* of its goal.', 'off<=5'),
    ),
    hands(
      'A thousand steps, and still 1',
      'Next to 1, a number with 16 bits can only move in steps of about 0.001. Here, 0.0001 is added a thousand times, and it’s rounded away every single time. An exact copy helps.',
      gpu(
        `__global__ void learn(float* result) {
  float weight = 1, exact = 1;

  for (int step = 0; step < 1000; step++) {
    exact += 0.0001f;
    weight = as_half(weight + 0.0001f);     // try as_half(exact)
  }
  *result = weight;
}`,
        'Round the exact copy, and not the last rounded value.',
        'as_half(weight + 0.0001f); ~> as_half(exact);',
        '/steps: 1\\.09/',
        `${tools}
__device__ float as_half(float v) {
  float step = 1.0f / 1024;
  while (fabsf(v) >= 2048 * step) step *= 2;
  return rintf(v / step) * step;
}
int main() {
  float here;
  float* result = floats_on_gpu(1);
  learn<<<1, 1>>>(result);
  cudaMemcpy(&here, result, 4, cudaMemcpyDeviceToHost);
  printf("After 1,000 steps: %.4f\\n", here);
}`,
      ),
      'The copy needs 4 bytes, but it’s only used once per step. All the large tables stay at 2 bytes, and that’s what counts.',
    ),
  ],
  1923: [
    hands(
      'When does the bus leave?',
      'A ride takes 20 milliseconds, and half a millisecond more for each passenger. An empty bus is a waste, but nobody likes to sit in one that’s waiting. There are 800 questions per second.',
      sim(
        'fillbus',
        {},
        'With at least *800* questions per second, answer the slowest one within *100 ms*.',
        'slowest<=100 rate>=800',
      ),
    ),
    hands(
      'One at a time, or together?',
      'There are 128 questions. Each call of the kernel answers a whole group of them. With groups of one, the office writes 128 slips. Change the size and compare both times.',
      gpu(
        `const int GROUP = 1;                // try 8, 32 or 128

void answer_all(float* questions, float* answers) {
  for (int first = 0; first < 128; first += GROUP)
    answer<<<GROUP, 32>>>(questions, answers, first);
}`,
        'Answer 32 questions at a time.',
        'GROUP = 1; ~> GROUP = 32;',
        '/^All 128 done after \\d\\d micro/',
        `${tools}
__global__ void answer(float* questions, float* answers, int first) {
  int q = first + blockIdx.x;
  float x = questions[q];
  for (int k = 0; k < 60; k++) x = x * 0.5f + threadIdx.x;
  answers[q * 32 + threadIdx.x] = x;
}
void answer_all(float* questions, float* answers);
int main() {
  float *questions = floats_on_gpu(128), *answers = floats_on_gpu(4096);
  cudaDeviceSynchronize();
  double start = microseconds();
  answer_all(questions, answers);
  cudaDeviceSynchronize();
  double all = microseconds() - start;
  start = microseconds();
  answer<<<GROUP, 32>>>(questions, answers, 0);
  cudaDeviceSynchronize();
  printf("All 128 done after %.0f microseconds\\n", all);
  printf("One group takes %.0f\\n", microseconds() - start);
}`,
      ),
      'A group of 32 takes hardly longer than a single question. That’s the whole reason for batching.',
    ),
  ],
  1924: [
    hands(
      'Who gets the next seat?',
      'There are 24 questions, and the answers are of very different lengths. Colored bars are answers that are being written, and gray means that a seat is taken but nobody’s writing.',
      sim(
        'chathall',
        {},
        'With at most *2* cards, let nobody wait longer than *3 seconds* for the first word.',
        'wait<=3 cards<=2',
      ),
    ),
    hands(
      'Remember what was said',
      'For each new word, the model looks back at all earlier ones. Without a memory, it has to work out every one of them again, for each new word. With one, it only works out the newest.',
      gpu(
        `const int REMEMBER = 0;              // try 1

__global__ void write_answer(float* note, float* answer) {
  for (int word = 0; word < 64; word++) {
    int from = REMEMBER ? word : 0;
    for (int w = from; w <= word; w++)
      note[w * 32 + threadIdx.x] = think(w, threadIdx.x);

    answer[word * 32 + threadIdx.x] = look_back(note, word);
  }
}`,
        'Keep the notes about the earlier words.',
        'REMEMBER = 0; ~> REMEMBER = 1;',
        '64 words with a memory',
        `${tools}
__device__ float think(int w, int seat) {
  float x = w + 1;
  for (int k = 0; k < 20; k++) x = x * 0.5f + seat;
  return x;
}
__device__ float look_back(float* note, int word) {
  float sum = 0;
  for (int w = 0; w <= word; w++) sum += note[w * 32 + threadIdx.x];
  return sum / (word + 1);
}
int main() {
  float *note = floats_on_gpu(2048), *answer = floats_on_gpu(2048);
  write_answer<<<1, 32>>>(note, answer);
  cudaDeviceSynchronize();
  printf("64 words %s a memory\\n", REMEMBER ? "with" : "without");
}
@meter steps time`,
      ),
      'These notes are the KV cache. It makes chats quick, and it’s also what fills up the memory of the card.',
    ),
  ],
} as Record<number, [Page, Page]>
