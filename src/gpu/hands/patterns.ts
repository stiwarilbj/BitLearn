import { hands, sim, type Page } from '../../read/model.ts'
import { gpu } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1901: [
    hands(
      'Sixteen numbers, one left',
      'Two numbers meet, and one goes on. You choose what they do and who meets whom. Watch how many rounds it takes, and which rule gives you a new result every time.',
      sim(
        'oneleft',
        {},
        'Add up in *4* rounds, and get *2* different results by subtracting.',
        'calls<=4 odd>=2',
      ),
    ),
    hands(
      'Ten small kernels',
      'In each round, the front half takes a number from the back half. After ten rounds, place 0 holds the answer for all 1,024 of them. Now ask another question with the same tournament.',
      gpu(
        `__global__ void round(int* list, int half) {
  int me = blockIdx.x * 32 + threadIdx.x;
  if (me < half)
    // Try max(list[me], list[me + half]) here.
    list[me] = list[me] + list[me + half];
}

int main() {
  int* list = load_numbers();          // 1,024 of them

  for (int half = 512; half > 0; half /= 2)
    round<<<16, 32>>>(list, half);

  print_first(list);
}`,
        'Find the largest number in place of the sum.',
        'list[me] = list[me] + list[me + half]; ~> list[me] = max(list[me], list[me + half]);',
        'One number is left: 1023',
        `${tools}
int* load_numbers() {
  int here[1024];
  for (int i = 0; i < 1024; i++) here[i] = i * 421 % 1024;
  int* list = on_gpu(1024);
  cudaMemcpy(list, here, sizeof(here), cudaMemcpyHostToDevice);
  return list;
}
void print_first(int* list) {
  int first;
  cudaMemcpy(&first, list, 4, cudaMemcpyDeviceToHost);
  printf("One number is left: %d\\n", first);
}
@shuffle 2`,
      ),
      'The rounds stay the same, whatever the rule is. It only has to be one where the order doesn’t matter.',
    ),
  ],
  1902: [
    hands(
      'Ribbons without a gap',
      'Eight people hold ribbons of different lengths. Together, these should make one long band. Everybody can only ask somebody to the left what they’ve added up so far.',
      sim('ribbons', {}, 'Put every ribbon in the right place with *3* calls.', 'wrong<=0 calls<=3'),
    ),
    hands(
      'A scan in four rounds',
      'Every place should hold the sum of all numbers up to it. In each round, the distance doubles: 1, 2, 4, 8. This one stops too early. Look at where the sums go wrong.',
      gpu(
        `__global__ void add_left(int* from, int* to, int far) {
  int me = threadIdx.x;
  to[me] = from[me] + (me >= far ? from[me - far] : 0);
}

int main() {
  int *now = load_ones(16), *then = on_gpu(16);

  for (int far = 1; far < 4; far *= 2) {     // try far < 16
    add_left<<<1, 16>>>(now, then, far);
    copy(now, then, 16);
  }
  print_list(now, 16);
}`,
        'Go on until the last place has heard the first one.',
        'far < 4; ~> far < 16;',
        '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16',
        `${tools}
int* load_ones(int n) {
  int here[64];
  for (int i = 0; i < n; i++) here[i] = 1;
  int* list = on_gpu(n);
  cudaMemcpy(list, here, n * 4, cudaMemcpyHostToDevice);
  return list;
}
void copy(int* to, int* from, int n) {
  cudaMemcpy(to, from, n * 4, cudaMemcpyDeviceToDevice);
}
void print_list(int* list, int n) {
  int here[64];
  cudaMemcpy(here, list, n * 4, cudaMemcpyDeviceToHost);
  for (int i = 0; i < n; i++) printf("%d ", here[i]);
}`,
      ),
      'All 16 numbers are ones here, so a right answer simply counts up. After two rounds, nobody has heard of more than four.',
    ),
  ],
  1903: [
    hands(
      'Sixteen people close the gaps',
      'Some of the stones have too many scratches. The good ones should stand next to each other, in the same order as before. Set your limit and give the three calls.',
      sim('keepgood', {}, 'Make a list of exactly *8* good stones.', 'kept=8 step>=3'),
    ),
    hands(
      'Still in the right order?',
      'With `atomicAdd`, everybody gets a free place, but whoever comes first gets the first one. The scan has already worked out the right place for each stone. Use it.',
      gpu(
        `__global__ void keep(int* stones, int* places, int* list,
                     int* count) {
  int me = blockIdx.x * 32 + threadIdx.x;

  if (stones[me] % 5 == 0) {
    int place = atomicAdd(count, 1);     // try places[me]
    list[place] = stones[me];
  }
}`,
        'Take the place from the scan and not from the counter.',
        'atomicAdd(count, 1); ~> places[me];',
        'In the old order: yes',
        `${tools}
int main() {
  int here[256], place[256], out[256], n = 0, good = 1;
  for (int i = 0; i < 256; i++) {
    here[i] = i;
    place[i] = n;
    n += i % 5 == 0;
  }
  int *stones = on_gpu(256), *places = on_gpu(256);
  int *list = on_gpu(256), *count = on_gpu(1);
  cudaMemcpy(stones, here, sizeof(here), cudaMemcpyHostToDevice);
  cudaMemcpy(places, place, sizeof(place), cudaMemcpyHostToDevice);
  keep<<<8, 32>>>(stones, places, list, count);
  cudaMemcpy(out, list, sizeof(out), cudaMemcpyDeviceToHost);
  for (int i = 1; i < n; i++) good = good && out[i] > out[i - 1];
  for (int i = 0; i < 12; i++) printf("%d ", out[i]);
  printf("... (%d stones)\\nIn the old order: %s\\n", n, good ? "yes" : "no");
}
@shuffle 4`,
      ),
      'If the order doesn’t matter to you, the counter is fine and even shorter. If it does, there’s no way around the scan.',
    ),
  ],
  1904: [
    hands(
      'Warm in the middle',
      'In every step, each field looks at its four neighbors and moves a bit toward them. That’s how heat spreads in a plate of metal. But how much may a neighbor count?',
      sim(
        'neighborheat',
        {},
        'Turn it up until it goes *wild*, and then find a setting that stays calm for *20* steps.',
        'wild=1 calm>=20',
      ),
    ),
    hands(
      'The game of life',
      'Every stone counts its eight neighbors. With three, it lives. With two, nothing changes. Otherwise, it dies. The rule is tiny, and still, small creatures start to walk across the wall.',
      gpu(
        `__global__ void next(int* now, int* then, int w, int h) {
  int x = blockIdx.x * 8 + threadIdx.x;
  int y = blockIdx.y * 8 + threadIdx.y;

  int near = 0;
  for (int b = -1; b <= 1; b++)
    for (int a = -1; a <= 1; a++)
      if (a != 0 || b != 0)
        near += now[(y + b + h) % h * w + (x + a + w) % w];

  int alive = now[y * w + x];
  then[y * w + x] = near == 3 || (near == 2 && alive);
}

const int ROUNDS = 1;              // try 4, 40 or 200`,
        'Let it run for *40* rounds.',
        'ROUNDS = 1; ~> ROUNDS = 40;',
        'Round 40',
        `${tools}
int main() {
  int here[1024], look[1024], w = 32, h = 32, n = 0;
  for (int i = 0; i < 1024; i++) here[i] = 0;
  int ship[5] = {1, 34, 64, 65, 66};
  for (int k = 0; k < 5; k++) {
    here[ship[k] + 2 * w + 2] = 1;
    here[ship[k] + 6 * w + 14] = 1;
  }
  for (int k = 0; k < 6; k++) here[20 * w + 12 + k] = 1;
  here[21 * w + 14] = here[21 * w + 20] = 1;
  int *now = on_gpu(1024), *then = on_gpu(1024);
  cudaMemcpy(now, here, sizeof(here), cudaMemcpyHostToDevice);
  dim3 blocks(4, 4), people(8, 8);
  for (int r = 0; r < ROUNDS; r++) {
    next<<<blocks, people>>>(now, then, w, h);
    int* other = now;
    now = then;
    then = other;
  }
  cudaMemcpy(here, now, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 0; i < 1024; i++) {
    n += here[i];
    look[i] = here[i] ? 0x3f7de8 : 0xf3ecdd;
  }
  printf("Round %d: %d stones are alive\\n", ROUNDS, n);
  show(look, w, h, "The wall");
}`,
      ),
      'Two walls take turns here: read from one, write to the other. Weather models work the same way, only with more numbers per field.',
    ),
  ],
  1905: [
    hands(
      'Eight numbers through a net',
      'A net like this always makes the same comparisons, whatever the numbers are. That’s ideal for a crew. But this one has more of them than it needs.',
      sim('sortnet', {}, 'Take out *3* comparisons without breaking the net.', 'removed>=3 fails<=0'),
    ),
    hands(
      'Sort 64 columns',
      'Each kernel compares pairs that are a certain distance apart. Two loops on the CPU give out the distances. As it stands, only groups of eight get sorted.',
      gpu(
        `__global__ void compare(int* list, int group, int far) {
  int me = threadIdx.x, other = me ^ far;
  if (other < me) return;                 // the partner does it

  bool up = (me & group) == 0;
  if ((list[me] > list[other]) == up) {
    int t = list[me];
    list[me] = list[other];
    list[other] = t;
  }
}

void sort(int* list) {
  for (int group = 2; group <= 8; group *= 2)     // try 64
    for (int far = group / 2; far > 0; far /= 2)
      compare<<<1, 64>>>(list, group, far);
}`,
        'Let the groups grow until all 64 are one.',
        'group <= 8; ~> group <= 64;',
        'Sorted: yes',
        `${tools}
int main() {
  int here[64], good = 1;
  for (int i = 0; i < 64; i++) here[i] = i * 37 % 64 + 1;
  int* list = on_gpu(64);
  cudaMemcpy(list, here, sizeof(here), cudaMemcpyHostToDevice);
  sort(list);
  cudaMemcpy(here, list, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 1; i < 64; i++) good = good && here[i] >= here[i - 1];
  bars(here, 64, "The list");
  printf("Sorted: %s\\n", good ? "yes" : "not yet");
}`,
      ),
      'With 64 numbers, it’s 21 kernels, and each one is over in a moment. The groups go up and down in turns, so that they fit together later.',
    ),
  ],
  1906: [
    hands(
      'Where are the numbers?',
      'Most fields of this table hold a zero. So only the others are stored: where each row starts, which columns they’re in, and the numbers themselves. Look at a few rows.',
      sim(
        'mostlynothing',
        {},
        'Find a table with at most *75* numbers for which the lists need *more* room than the full table.',
        'more=1 filled<=75',
      ),
    ),
    hands(
      'Add up along a row',
      'Each thread takes one row and multiplies its few numbers with the prices. `starts` says where a row begins. The loop stops after the first number, though, and the bills are too low.',
      gpu(
        `// Row 0 has 3 numbers, row 1 has 1, row 2 has none, row 3 has 4.
__global__ void bill(int* starts, int* columns, float* amounts,
                     float* prices, float* sums) {
  int row = threadIdx.x;
  float sum = 0;

  int end = starts[row] + 1;               // try starts[row + 1]
  for (int k = starts[row]; k < end; k++)
    sum += amounts[k] * prices[columns[k]];

  sums[row] = sum;
}`,
        'Go to the point where the next row starts.',
        'starts[row] + 1; ~> starts[row + 1];',
        'Bills: 36 8 0 57',
        `${tools}
int main() {
  int s[5] = {0, 3, 4, 4, 8}, c[8] = {0, 3, 5, 2, 0, 1, 4, 7};
  float a[8] = {2, 1, 4, 1, 3, 5, 2, 1}, p[8] = {5, 4, 8, 6, 7, 5, 9, 8};
  float out[4];
  int *starts = on_gpu(5), *columns = on_gpu(8);
  float *amounts = floats_on_gpu(8), *prices = floats_on_gpu(8);
  float* sums = floats_on_gpu(4);
  cudaMemcpy(starts, s, sizeof(s), cudaMemcpyHostToDevice);
  cudaMemcpy(columns, c, sizeof(c), cudaMemcpyHostToDevice);
  cudaMemcpy(amounts, a, sizeof(a), cudaMemcpyHostToDevice);
  cudaMemcpy(prices, p, sizeof(p), cudaMemcpyHostToDevice);
  bill<<<1, 4>>>(starts, columns, amounts, prices, sums);
  cudaMemcpy(out, sums, sizeof(out), cudaMemcpyDeviceToHost);
  printf("Bills: %.0f %.0f %.0f %.0f\\n", out[0], out[1], out[2], out[3]);
}
@meter lanes`,
      ),
      'Row 2 is empty, and the loop simply doesn’t start. The empty seats come from the fact that the others wait for row 3.',
    ),
  ],
  1907: [
    hands(
      'Who knows it already?',
      'There’s news in one station, and it travels through the tunnels. In each wave, everybody who’s just heard it tells all their neighbors. Pick a good place to start.',
      sim('waves', {}, 'Reach all 18 stations in at most *4* waves.', 'done=1 waves<=4'),
    ),
    hands(
      'Water in the maze',
      'Every free field asks its four neighbors: did the water reach you in the last round? If so, it’s here now. The colors show the round in which it arrived.',
      gpu(
        `__global__ void flood(int* when, int w, int round) {
  int me = blockIdx.x * 32 + threadIdx.x;
  if (when[me] != EMPTY) return;       // a wall, or wet already

  int next_to[4] = {me - 1, me + 1, me - w, me + w};
  for (int k = 0; k < 4; k++)
    if (when[next_to[k]] == round) when[me] = round + 1;
}

void run(int* when, int w) {
  for (int round = 1; round < 12; round++)      // try 120
    flood<<<18, 32>>>(when, w, round);
}`,
        'Keep going until the water has reached every field.',
        'round < 12; ~> round < 120;',
        'Still dry: 0',
        `const int EMPTY = 0, WALL = -1;
${tools}
void run(int* when, int w);
int main() {
  int here[576], look[576], w = 32, h = 18, dry = 0;
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      int edge = x == 0 || y == 0 || x == w - 1 || y == h - 1;
      int bar = x % 5 == 4 && (x / 5 % 2 ? y > 3 : y < h - 4);
      here[y * w + x] = edge || bar ? WALL : EMPTY;
    }
  here[2 * w + 2] = 1;
  int* when = on_gpu(576);
  cudaMemcpy(when, here, sizeof(here), cudaMemcpyHostToDevice);
  run(when, w);
  cudaMemcpy(here, when, sizeof(here), cudaMemcpyDeviceToHost);
  int tones[6] = {0x2450a8, 0x3f7de8, 0x9fd4ff, 0x4cc38a, 0xffcf4a, 0xff7f5c};
  for (int i = 0; i < 576; i++) {
    int v = here[i];
    dry += v == EMPTY;
    look[i] = v == WALL ? 0x15171b : v == EMPTY ? 0xfffdf6 : tones[v / 20 % 6];
  }
  show(look, w, h, "When the water came");
  printf("Still dry: %d\\n", dry);
}`,
      ),
      'This is a breadth-first search with a crowd. The field with the number 40 is exactly 39 steps away from the start.',
    ),
  ],
  1908: [
    hands(
      'Four hundred flakes',
      'If each flake looks at all the others, that’s 159,600 comparisons in every single picture. But a flake can only touch those nearby. Divide the sky into boxes, and find a good size for them.',
      sim(
        'snow',
        {},
        'Miss no pair, and get by with at most *800* comparisons.',
        'missed<=0 checks<=800',
      ),
    ),
    hands(
      'Only ask nearby',
      'The flakes are sorted by box, and `first` says where each box starts. With one box for the whole sky, everybody asks everybody. Make the boxes smaller and look at the clock.',
      gpu(
        `const int BOXES = 1;               // per side: try 4, 16 or 32

__global__ void look_around(float* X, float* Y, int* first,
                            int* hits) {
  int me = blockIdx.x * 64 + threadIdx.x, near = 0;
  int bx = X[me] * BOXES, by = Y[me] * BOXES;

  for (int y = max(by - 1, 0); y <= min(by + 1, BOXES - 1); y++)
    for (int x = max(bx - 1, 0); x <= min(bx + 1, BOXES - 1); x++)
      for (int k = first[y * BOXES + x];
           k < first[y * BOXES + x + 1]; k++) {
        float a = X[k] - X[me], b = Y[k] - Y[me];
        near += a * a + b * b < 0.0004f;
      }
  atomicAdd(hits, near - 1);
}`,
        'Divide the sky into 16 by 16 boxes.',
        'BOXES = 1; ~> BOXES = 16;',
        '/16 by 16 boxes/',
        `${tools}
int main() {
  float x[1024], y[1024], a[1024], b[1024];
  int first[1025], n = 0, hits, seed = 7;
  for (int i = 0; i < 1024; i++) {
    seed = (seed * 1103 + 12345) % 1048576;
    x[i] = seed / 1048576.0f;
    seed = (seed * 1103 + 12345) % 1048576;
    y[i] = seed / 1048576.0f;
  }
  for (int c = 0; c < BOXES * BOXES; c++) first[c] = 0;
  for (int i = 0; i < 1024; i++)
    first[(int)(y[i] * BOXES) * BOXES + (int)(x[i] * BOXES)]++;
  for (int c = 0; c < BOXES * BOXES; c++) {
    int had = first[c];
    first[c] = n;
    n += had;
  }
  int next[1024];
  for (int c = 0; c < BOXES * BOXES; c++) next[c] = first[c];
  first[BOXES * BOXES] = n;
  for (int i = 0; i < 1024; i++) {
    int to = next[(int)(y[i] * BOXES) * BOXES + (int)(x[i] * BOXES)]++;
    a[to] = x[i];
    b[to] = y[i];
  }
  float *X = floats_on_gpu(1024), *Y = floats_on_gpu(1024);
  int *starts = on_gpu(1025), *total = on_gpu(1);
  cudaMemcpy(X, a, sizeof(a), cudaMemcpyHostToDevice);
  cudaMemcpy(Y, b, sizeof(b), cudaMemcpyHostToDevice);
  cudaMemcpy(starts, first, sizeof(first), cudaMemcpyHostToDevice);
  look_around<<<16, 64>>>(X, Y, starts, total);
  cudaMemcpy(&hits, total, 4, cudaMemcpyDeviceToHost);
  printf("%d by %d boxes: %d close pairs\\n", BOXES, BOXES, hits / 2);
}
@meter time`,
      ),
      'The number of close pairs stays the same, and that’s your proof that nobody was forgotten. Only the time changes.',
    ),
  ],
} as Record<number, [Page, Page]>
