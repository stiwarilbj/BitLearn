import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1925: [
    hands(
      'Six walls, one ramp',
      'Each wall is unloaded, laid, and loaded again. The ramp for unloading, the hall, and the ramp for loading can all work at the same time. But they only do it if you let them.',
      sim('threelines', {}, 'Finish *6* walls within *45* milliseconds.', 'time<=45'),
    ),
    hands(
      'One line, or three',
      'Everything in the same stream happens one after the other. Different streams may overtake each other. Here, six walls go through one single stream. Look at the timeline, and then add more.',
      gpu(
        `const int LINES = 1;                 // try 2, then 3

void lay_all_walls() {
  for (int wall = 0; wall < 6; wall++) {
    int s = wall % LINES;

    cudaMemcpyAsync(hall[s], sketch, BYTES,
                    cudaMemcpyHostToDevice, line[s]);
    polish<<<256, 256, 0, line[s]>>>(hall[s]);
    cudaMemcpyAsync(done, hall[s], BYTES,
                    cudaMemcpyDeviceToHost, line[s]);
  }
}`,
        'Use three streams.',
        'LINES = 1; ~> LINES = 3;',
        '3 streams: done after',
        `const int N = 65536, BYTES = N * 4;
${tools}
int* hall[3];
int *sketch, *done;
cudaStream_t line[3];
__global__ void polish(int* wall) {
  int i = blockIdx.x * 256 + threadIdx.x;
  int stone = wall[i];
  for (int k = 0; k < 8; k++) stone = (stone * 5 + k) % 4096;
  wall[i] = stone;
}
void lay_all_walls();
int main() {
  cudaMallocHost(&sketch, BYTES);
  cudaMallocHost(&done, BYTES);
  for (int s = 0; s < 3; s++) {
    cudaMalloc(&hall[s], BYTES);
    cudaStreamCreate(&line[s]);
  }
  double start = microseconds();
  lay_all_walls();
  cudaDeviceSynchronize();
  printf("%d streams: done after %.0f microseconds\\n", LINES, microseconds() - start);
}
@timeline`,
      ),
      'The third line doesn’t bring much more than the second one if one of the three jobs takes a lot longer than the others. That one is the brake.',
    ),
  ],
  1926: [
    hands(
      'Which way do the stones go?',
      'Here are two buildings with four halls each. Tap a hall where the stones are and one where they should go. Then look at which roads they take and how long 10 GB need for them.',
      sim(
        'neighborhall',
        {},
        'Bring *10 GB* from one hall to another in at most *30* milliseconds.',
        'ms<=30 gb>=10',
      ),
    ),
    hands(
      'Over the yard',
      'This wall lies on GPU 0 and is needed on GPU 1. At the moment, it takes the way through the office: down with one truck, up with another. But there’s a direct road between the halls.',
      gpu(
        `const bool DIRECT = false;             // try true

void bring_over(int* there, int* here) {
  if (DIRECT) {
    cudaMemcpyPeer(there, 1, here, 0, BYTES);
  } else {
    cudaMemcpy(office, here, BYTES, cudaMemcpyDeviceToHost);
    cudaMemcpy(there, office, BYTES, cudaMemcpyHostToDevice);
  }
}`,
        'Take the direct road.',
        'DIRECT = false; ~> DIRECT = true;',
        '/0 sends/',
        `const int WIDE = 256, HIGH = 144, N = WIDE * HIGH, BYTES = N * 4;
int office[N];
void bring_over(int* there, int* here);
int main() {
  int *here, *there;
  cudaMalloc(&here, BYTES);
  cudaSetDevice(1);
  cudaMalloc(&there, BYTES);
  load_picture(office, WIDE, HIGH, "bird");
  cudaSetDevice(0);
  cudaMemcpy(here, office, BYTES, cudaMemcpyHostToDevice);
  double start = microseconds();
  bring_over(there, here);
  cudaSetDevice(1);
  cudaDeviceSynchronize();
  printf("GPU 1 has it after %.0f microseconds\\n", microseconds() - start);
}
@timeline`,
      ),
      'On a real H100, the direct road is about seven times as wide as the one to the office. And the office gets to do something else in the meantime.',
    ),
  ],
  1927: [
    hands(
      'Watch the seam',
      'A picture is softened in 12 rounds, and several halls share it. Each of them also needs some rows from its neighbors. If these rows are missing or too old, you’ll see it right at the seam.',
      sim(
        'splitwall',
        {},
        'Get *0* wrong stones with at most *3* trips to the neighbors.',
        'wrong=0 trips<=3',
      ),
    ),
    hands(
      'Two GPUs, one picture',
      'Each GPU has 16 rows of its own and a spare row for its neighbor’s. Before each round, they send each other their outermost row. Or rather, they should: at the moment, they send zero rows.',
      gpu(
        `const int ROWS = 0;                     // try 1

void swap_edges(float* top, float* bottom) {
  // the last row of GPU 0 goes above the first one of GPU 1
  cudaMemcpyPeer(bottom, 1, top + 16 * WIDE, 0, ROWS * WIDE * 4);

  // and the first row of GPU 1 goes below the last one of GPU 0
  cudaMemcpyPeer(top + 17 * WIDE, 0, bottom + WIDE, 1,
                 ROWS * WIDE * 4);
}`,
        'Send one row in each direction.',
        'ROWS = 0; ~> ROWS = 1;',
        '/^0 stones/',
        `const int WIDE = 48, PART = 18 * WIDE;
void swap_edges(float* top, float* bottom);
__global__ void soften(float* now, float* next) {
  int x = threadIdx.x, y = blockIdx.x + 1;
  float sum = 0;
  int many = 0;
  for (int dy = -1; dy <= 1; dy++)
    for (int dx = -1; dx <= 1; dx++)
      if (x + dx >= 0 && x + dx < 48) {
        sum += now[(y + dy) * 48 + x + dx];
        many++;
      }
  next[y * 48 + x] = sum / many;
}
float whole[34 * 48], other[34 * 48], here[34 * 48], piece[864];
int main() {
  for (int y = 0; y < 34; y++)
    for (int x = 0; x < 48; x++) {
      float dx = x - 24, dy = y - 17, far = sqrtf(dx * dx + dy * dy);
      whole[y * 48 + x] = y == 0 || y == 33 ? 0 : far < 11 ? 1 : 0.25f;
    }
  float* now[2];
  float* next[2];
  for (int g = 0; g < 2; g++) {
    cudaSetDevice(g);
    cudaMalloc(&now[g], PART * 4);
    cudaMalloc(&next[g], PART * 4);
    cudaMemset(now[g], 0, PART * 4);
    cudaMemset(next[g], 0, PART * 4);
    for (int i = 0; i < 16 * 48; i++) piece[48 + i] = whole[(g * 16 + 1) * 48 + i];
    for (int i = 0; i < 48; i++) { piece[i] = 0; piece[17 * 48 + i] = 0; }
    cudaMemcpy(now[g], piece, PART * 4, cudaMemcpyHostToDevice);
  }
  for (int round = 0; round < 6; round++) {
    swap_edges(now[0], now[1]);
    for (int g = 0; g < 2; g++) {
      cudaSetDevice(g);
      soften<<<16, 48>>>(now[g], next[g]);
      float* t = now[g];
      now[g] = next[g];
      next[g] = t;
    }
    for (int y = 1; y <= 32; y++)
      for (int x = 0; x < 48; x++) {
        float sum = 0;
        int many = 0;
        for (int dy = -1; dy <= 1; dy++)
          for (int dx = -1; dx <= 1; dx++)
            if (x + dx >= 0 && x + dx < 48) { sum += whole[(y + dy) * 48 + x + dx]; many++; }
        other[y * 48 + x] = sum / many;
      }
    for (int i = 48; i < 33 * 48; i++) whole[i] = other[i];
  }
  int wrong = 0;
  for (int g = 0; g < 2; g++) {
    cudaSetDevice(g);
    cudaMemcpy(piece, now[g], PART * 4, cudaMemcpyDeviceToHost);
    for (int i = 0; i < 16 * 48; i++) {
      here[g * 16 * 48 + i] = piece[48 + i];
      wrong += fabsf(piece[48 + i] - whole[(g * 16 + 1) * 48 + i]) > 0.001f;
    }
  }
  printf("%d stones are wrong\\n", wrong);
  show(here, 48, 32, "After six rounds on two GPUs");
}`,
      ),
      'Each round only looks one row further. So one row per round is enough, no matter how tall the wall is.',
    ),
  ],
  1928: [
    hands(
      'Around in a circle',
      'Every hall has its own list of numbers, and in the end, all of them need the sum. The simple way is to send everything to one hall. In the ring, everybody only talks to the next one.',
      sim(
        'ringsum',
        {},
        'Give *all* halls the whole sum, without any of them sending more than *2* lists.',
        'done=1 most<=2',
      ),
    ),
    hands(
      'A ring of four GPUs',
      'GPU 0 brings ones, GPU 1 tens, GPU 2 hundreds, and GPU 3 thousands. So a finished field says 1111. In each round, everybody sends a different piece to the next one. One round isn’t enough.',
      gpu(
        `const int ROUNDS = 1;                  // try 2, then 3

void send_around(int** sum, int** inbox) {
  for (int round = 0; round < ROUNDS; round++)
    for (int g = 0; g < 4; g++) {
      int next = (g + 1) % 4;
      int piece = (g - round + 4) % 4;

      cudaMemcpyPeer(inbox[next], next, sum[g] + piece, g, 4);
      cudaSetDevice(next);
      add<<<1, 1>>>(sum[next] + piece, inbox[next]);
    }
}`,
        'Go around until every piece has been everywhere.',
        'ROUNDS = 1; ~> ROUNDS = 3;',
        '/GPU 3: 1111 1111 1111 1111/',
        `${tools}
__global__ void fill(int* sum, int mine) { sum[threadIdx.x] = mine; }
__global__ void add(int* piece, int* inbox) { *piece += *inbox; }
void send_around(int** sum, int** inbox);
void look_at(int** sum, const char* when) {
  int here[4];
  printf("%s\\n", when);
  for (int g = 0; g < 4; g++) {
    cudaSetDevice(g);
    cudaMemcpy(here, sum[g], 16, cudaMemcpyDeviceToHost);
    printf("GPU %d: %04d %04d %04d %04d\\n", g, here[0], here[1], here[2], here[3]);
  }
}
int main() {
  int* sum[4];
  int* inbox[4];
  int mine = 1;
  for (int g = 0; g < 4; g++) {
    cudaSetDevice(g);
    sum[g] = on_gpu(4);
    inbox[g] = on_gpu(1);
    fill<<<1, 4>>>(sum[g], mine);
    mine *= 10;
  }
  send_around(sum, inbox);
  look_at(sum, "After the first lap, everyone has one finished piece:");
  for (int round = 0; round < 3; round++)
    for (int g = 0; g < 4; g++) {
      int next = (g + 1) % 4, piece = (g + 1 - round + 4) % 4;
      cudaMemcpyPeer(sum[next] + piece, next, sum[g] + piece, g, 4);
    }
  look_at(sum, "\\nAfter the second lap, everyone has all of them:");
}`,
      ),
      'With four GPUs, it takes three rounds. After that, each one owns a finished piece, and a second lap hands those out to everybody.',
    ),
  ],
  1929: [
    hands(
      'Copy, floor, or slice?',
      'A model with many layers has to run on several cards. You can give every card a whole copy, or a few floors of it, or a slice of each floor. Every way has its own weak spot.',
      sim(
        'cutmodel',
        {},
        'Train a model of at least *200 GB* so that it fits and the cards are busy at least *85%* of the time.',
        'fits=1 size>=200 busy>=85',
      ),
    ),
    hands(
      'A slice for each card',
      'This layer has a table of weights with 2,048 rows. With one card, it has to hold all of them. With several cards, each one only gets some of the rows, and it works out only those numbers.',
      gpu(
        `const int CARDS = 1;                   // try 2 or 4

void layer(float** weights, float** input, float** output) {
  int rows = 2048 / CARDS;

  for (int card = 0; card < CARDS; card++) {
    cudaSetDevice(card);
    multiply<<<rows / 32, 32>>>(weights[card], input[card],
                                output[card]);
  }
}`,
        'Cut the table into four slices.',
        'CARDS = 1; ~> CARDS = 4;',
        '4 cards with 256 KB',
        `${tools}
const int WIDE = 128, ROWS = 2048;
__global__ void multiply(float* weights, float* input, float* output) {
  int row = blockIdx.x * 32 + threadIdx.x;
  float sum = 0;
  for (int i = 0; i < WIDE; i++) sum += weights[row * WIDE + i] * input[i];
  output[row] = sum;
}
void layer(float** weights, float** input, float** output);
int main() {
  float* weights[4];
  float* input[4];
  float* output[4];
  float ones[WIDE], out[ROWS];
  int rows = ROWS / CARDS;
  float* all = (float*)malloc(ROWS * WIDE * 4);
  for (int i = 0; i < ROWS * WIDE; i++) all[i] = i / WIDE + 1;
  for (int i = 0; i < WIDE; i++) ones[i] = 1;
  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    weights[c] = floats_on_gpu(rows * WIDE);
    input[c] = floats_on_gpu(WIDE);
    output[c] = floats_on_gpu(rows);
    cudaMemcpy(weights[c], all + c * rows * WIDE, rows * WIDE * 4, cudaMemcpyHostToDevice);
    cudaMemcpy(input[c], ones, WIDE * 4, cudaMemcpyHostToDevice);
  }
  double start = microseconds();
  layer(weights, input, output);
  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    cudaDeviceSynchronize();
  }
  double took = microseconds() - start;
  int right = 0;
  for (int c = 0; c < CARDS; c++) {
    cudaMemcpy(out, output[c], rows * 4, cudaMemcpyDeviceToHost);
    for (int i = 0; i < rows; i++) right += out[i] == (c * rows + i + 1) * WIDE;
  }
  printf("%d card%s with %d KB of weights each\\n", CARDS, CARDS > 1 ? "s" : "", rows * WIDE / 256);
  printf("%d of 2048 numbers are right, after %.0f microseconds\\n", right, took);
}`,
      ),
      'Now every card has only a part of the result. Before the next layer, they have to tell each other. For slices, you need the fastest road you can get.',
    ),
  ],
  1930: [
    hands(
      'The loud customer',
      'Seven customers share one workshop. Six of them want a small answer now and then. Number seven sends huge jobs all day long. Try three ways of sharing, and let something go wrong too.',
      sim(
        'shareshop',
        {},
        'With a customer at least *10* times as loud, answer the others within *40 ms*. And if one of them crashes, nobody else may go down.',
        'loud>=10 quiet<=40 down<=1',
      ),
    ),
    hands(
      'Let the small one in between',
      'A long job is on its way, and right behind it, a short one. A GPU doesn’t normally interrupt a kernel that’s running. But if the long job comes in several pieces, there are gaps.',
      gpu(
        `const int PIECES = 1;                    // try 4 or 16

void work_through() {
  for (int piece = 0; piece < PIECES; piece++) {
    long_job<<<1024 / PIECES, 256>>>(wall, piece);

    if (piece == 0) {                    // somebody else asks
      short_job<<<1, 32>>>(answer);
      cudaEventRecord(answered);
    }
  }
}`,
        'Cut the long job into 16 pieces.',
        'PIECES = 1; ~> PIECES = 16;',
        '/after \\d\\d? micro/',
        `${tools}
int *wall, *answer;
cudaEvent_t started, answered;
__global__ void long_job(int* wall, int piece) {
  int i = (blockIdx.x * 256 + threadIdx.x) % 8192;
  int stone = wall[i];
  for (int k = 0; k < 12; k++) stone = (stone * 5 + piece) % 4096;
  wall[i] = stone;
}
__global__ void short_job(int* answer) { answer[threadIdx.x] = 1; }
void work_through();
int main() {
  wall = on_gpu(8192);
  answer = on_gpu(32);
  cudaEventCreate(&started);
  cudaEventCreate(&answered);
  cudaEventRecord(started);
  work_through();
  cudaDeviceSynchronize();
  float ms;
  cudaEventElapsedTime(&ms, started, answered);
  printf("The short job had its answer after %.0f microseconds\\n", ms * 1000);
}
@timeline`,
      ),
      'The whole thing takes a bit longer now, because each piece costs a slip. The short job doesn’t mind at all.',
    ),
  ],
  1931: [
    hands(
      'How often should you save?',
      'One hall breaks down every few years. But if you have 16,000 of them, it happens every few hours, and all the work since the last save is gone. Saving takes time too.',
      sim(
        'darkhall',
        {},
        'With at least *16,000* halls, spend at least *90%* of the time on real work.',
        'halls>=16000 useful>=90',
      ),
    ),
    hands(
      'And then the power fails',
      'This kernel should do 100 steps. After 57 of them, the GPU goes dark once, and everything in its memory is lost. At the moment, the only copy is from the very beginning.',
      gpu(
        `const int SAVE_EVERY = 100;            // try 10

void train() {
  int step = 0;
  while (step < 100) {
    if (step % SAVE_EVERY == 0)
      saved_step = save(weights, step);

    one_step<<<1, 256>>>(weights);
    step++;
    if (++worked == 57)
      step = goes_dark(weights);       // back to the last copy
  }
}`,
        'Save after every 10 steps.',
        'SAVE_EVERY = 100; ~> SAVE_EVERY = 10;',
        '/^107 steps/',
        `${tools}
int worked = 0, saved_step = 0, saves = 0;
int *weights;
int safe[256];
__global__ void one_step(int* w) { w[threadIdx.x] += 1; }
int save(int* w, int step) {
  cudaMemcpy(safe, w, 1024, cudaMemcpyDeviceToHost);
  saves++;
  return step;
}
int goes_dark(int* w) {
  cudaMemset(w, 0, 1024);
  cudaMemcpy(w, safe, 1024, cudaMemcpyHostToDevice);
  return saved_step;
}
void train();
int main() {
  weights = on_gpu(256);
  cudaMemset(weights, 0, 1024);
  train();
  int here[256];
  cudaMemcpy(here, weights, 1024, cudaMemcpyDeviceToHost);
  printf("%d steps of work for a model with %d steps\\n", worked, here[0]);
  printf("Saved %d times\\n", saves);
}`,
      ),
      'Of the 57 steps, only seven had to be done again. For that, you’ve paid with a few more copies.',
    ),
  ],
  1932: [
    hands(
      'Plan the big hall',
      'You’re supposed to train a language model. You decide how large it gets, how much it reads, how many cards you rent, how good the roads are, and how often you save. The bill is on you.',
      sim(
        'bighall',
        {},
        'Train at least *70 billion* weights on *15 trillion* words within *30 days*, for at most *$15 million*.',
        'billions>=70 words>=15 days<=30 cost<=15',
      ),
    ),
    hands(
      'Learn together',
      'This is a real little training run. Every card looks at its share of the examples and works out in which direction the two weights should move. Then they add up what they’ve found, and all of them take the same step.',
      gpu(
        `const int CARDS = 1;                     // try 2 or 4

void one_step() {
  int share = 65536 / CARDS;

  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    find_slopes<<<share / 256, 256>>>(examples[c], weights[c],
                                      slopes[c]);
  }
  add_up_and_spread(slopes);             // the ring
  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    learn<<<1, 2>>>(weights[c], slopes[c]);
  }
}`,
        'Let four cards learn together.',
        'CARDS = 1; ~> CARDS = 4;',
        'with 4 cards',
        `struct Example { float x; float y; };
Example* examples[4];
float* weights[4];
float* slopes[4];
float* inbox[4];
__global__ void find_slopes(Example* all, float* w, float* slope) {
  Example e = all[blockIdx.x * 256 + threadIdx.x];
  float off = w[0] * e.x + w[1] - e.y;
  atomicAdd(&slope[0], off * e.x);
  atomicAdd(&slope[1], off);
}
__global__ void learn(float* w, float* slope) {
  int i = threadIdx.x;
  w[i] -= slope[i] / 65536 * (i ? 0.6f : 1.8f);
  slope[i] = 0;
}
__global__ void add(float* sum, float* more) { sum[threadIdx.x] += more[threadIdx.x]; }
void add_up_and_spread(float** s) {
  for (int c = 1; c < CARDS; c++) {
    cudaMemcpyPeer(inbox[c], c, s[c - 1], c - 1, 8);
    cudaSetDevice(c);
    add<<<1, 2>>>(s[c], inbox[c]);
  }
  for (int c = 0; c < CARDS - 1; c++) {
    int from = c ? c - 1 : CARDS - 1;
    cudaMemcpyPeer(s[c], c, s[from], from, 8);
  }
}
void one_step();
int main() {
  int share = 65536 / CARDS;
  Example* list = (Example*)malloc(65536 * sizeof(Example));
  for (int i = 0; i < 65536; i++) {
    float x = (i % 257) / 128.0f - 1;
    list[i].x = x;
    list[i].y = 3 * x + 2;
  }
  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    cudaMalloc(&examples[c], share * sizeof(Example));
    cudaMalloc(&weights[c], 8);
    cudaMalloc(&slopes[c], 8);
    cudaMalloc(&inbox[c], 8);
    cudaMemset(weights[c], 0, 8);
    cudaMemset(slopes[c], 0, 8);
    cudaMemcpy(examples[c], list + c * share, share * sizeof(Example), cudaMemcpyHostToDevice);
  }
  double start = microseconds();
  for (int step = 0; step < 8; step++) one_step();
  for (int c = 0; c < CARDS; c++) {
    cudaSetDevice(c);
    cudaDeviceSynchronize();
  }
  double took = microseconds() - start;
  float w[2];
  cudaSetDevice(0);
  cudaMemcpy(w, weights[0], 8, cudaMemcpyDeviceToHost);
  printf("The examples follow y = 3 x + 2\\n");
  printf("Learned:            y = %.2f x + %.2f\\n", w[0], w[1]);
  printf("%.0f microseconds with %d card%s\\n", took, CARDS, CARDS > 1 ? "s" : "");
}`,
      ),
      'Four cards aren’t quite four times as fast, because adding up takes time as well. The learned line is the same, and that’s how you know that nothing got lost on the way.',
    ),
  ],
} as Record<number, [Page, Page]>
