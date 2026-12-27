import { hands, sim, type Page } from '../../read/model.ts'
import { gpu, python } from '../../run/model.ts'
import { tools } from '../made.ts'

export default {
  1885: [
    hands(
      'Where does it belong?',
      'At the start, everything lies in the warehouse, and each look at it costs 500 beats. The shelf costs 30, a pocket costs 1. Put things closer, but look at how much space there is.',
      sim(
        'placeit',
        {},
        'Get below *4,000* beats, with everything in a place where it fits.',
        'fits=1 beats<4000',
      ),
    ),
    hands(
      'Keep the total in your pocket',
      'This kernel adds up 16 numbers per thread, and after each one, it carries the total back to the warehouse. Below, there’s the same loop with a variable. Variables live in the pocket.',
      gpu(
        `__global__ void add_up(float* stones, float* total) {
  int i = blockIdx.x * 32 + threadIdx.x;

  for (int k = 0; k < 16; k++)
    total[i] += stones[k * 1024 + i];

  // Try this loop instead:
  // float sum = 0;
  // for (int k = 0; k < 16; k++)
  //   sum += stones[k * 1024 + i];
  // total[i] = sum;
}`,
        'Use the second loop, which keeps the total in a variable.',
        '  for (int k = 0; k < 16; k++)\\n    total[i] += stones[k * 1024 + i];\\n\\n ~> \n  // Try this loop instead:\\n ~> \n// float ~> float\n// for ~> for\n//   sum ~>   sum\n// total ~> total',
        'Bytes moved 69,632',
        tools +
          `
int main() {
  float *stones = floats_on_gpu(16 * 1024), *total = floats_on_gpu(1024);
  add_up<<<32, 32>>>(stones, total);
}
@meter lines bytes time`,
      ),
      'The compiler can’t do this for you here. For all it knows, `total` and `stones` might be the same place.',
    ),
  ],
  1886: [
    hands(
      'Send for the trolleys',
      'Each trolley carries 32 stones on four trays, and it always comes with full trays. Choose which stones the 32 people take, and see how many trolleys have to set off.',
      sim(
        'trolleys',
        {},
        'Serve everybody with *one* trolley, with nothing on it that nobody wants.',
        'trips<=1 used>=100',
      ),
    ),
    hands(
      'Count what’s on the trolley',
      'With `STEP`, you decide how far apart the stones are that the crew reads. Look at two numbers: how much is moved, and how full the trolleys are.',
      gpu(
        `const int STEP = 8;            // try 2, then 1

__global__ void add(float* stones, float* wall) {
  int i = blockIdx.x * 32 + threadIdx.x;
  wall[i] = stones[i * STEP] + 1;
}`,
        'Read stones that lie side by side.',
        'STEP = 8; ~> STEP = 1;',
        'Bytes moved 8,192',
        tools +
          `
int main() {
  float *stones = floats_on_gpu(8192), *wall = floats_on_gpu(1024);
  add<<<32, 32>>>(stones, wall);
}
@trays stones
@meter bytes lines`,
      ),
      'The number of sums is the same every time. Only the way to the warehouse gets longer or shorter.',
    ),
  ],
  1887: [
    hands(
      'What do you want to know?',
      'The warehouse knows eight things about every stone. Choose which of them the crew needs, and how they’re packed. Bright places are needed, and pale ones only ride along.',
      sim(
        'boxup',
        {},
        'Find the way to pack that’s good for *red* alone, and also for *all eight* facts.',
        'one=1 all=1',
      ),
    ),
    hands(
      'Only the red, please',
      'Each stone has eight numbers, and this kernel needs one of them. In the first formula, the eight numbers of a stone lie together. In the second one, all the reds do.',
      gpu(
        `__global__ void redder(float* data) {
  int i = blockIdx.x * 32 + threadIdx.x;

  int red = i * 8 + 3;        // try 3 * N + i
  data[red] = data[red] * 1.2f;
}`,
        'Pack all the reds side by side: `3 * N + i`.',
        'red = i * 8 + 3; ~> red = 3 * N + i;',
        'Bytes moved 32,768',
        tools +
          `
const int N = 4096;
int main() {
  float* data = floats_on_gpu(N * 8);
  redder<<<N / 32, 32>>>(data);
}
@trays data
@meter bytes lines time`,
      ),
      'One formula, and an eighth of the traffic. The kernel does the same work in both cases.',
    ),
  ],
  1888: [
    hands(
      'One person or thirty-two?',
      'Let them walk, and count what the warehouse has to bring. First one quick person alone, then a crew. For both, there’s a good way and a bad one, but it’s not the same way.',
      sim(
        'rowcolumn',
        {},
        'Find the best way for *one* person and the best way for the *crew*.',
        'one=1 crew=1',
      ),
    ),
    hands(
      'Whose stone is next?',
      'Every thread adds up 64 numbers. In this version, each one has a row of its own, which is what you’d do in C on a normal computer. Swap the two, so that neighbors read neighbors.',
      gpu(
        `__global__ void add_up(float* table, float* total) {
  int me = blockIdx.x * 32 + threadIdx.x;
  float sum = 0;

  for (int k = 0; k < 64; k++)
    sum += table[me * 64 + k];     // try k * 1024 + me

  total[me] = sum;
}`,
        'Turn the table around: `k * 1024 + me`.',
        'me * 64 + k ~> k * 1024 + me',
        'Bytes moved 266,240',
        tools +
          `
int main() {
  float *table = floats_on_gpu(64 * 1024), *total = floats_on_gpu(1024);
  add_up<<<32, 32>>>(table, total);
}
@trays table
@meter bytes lines time`,
      ),
      'Of course, the table has to be filled in this order, too. Decide it once at the start, and every kernel after that benefits.',
    ),
  ],
  1889: [
    hands(
      'Share what you’ve fetched',
      'Every stone looks at its neighbors, and so do the people next to it. So the same stone is fetched again and again. Bring a whole tile onto the shelf, with an edge around it.',
      sim(
        'shelfonce',
        {},
        'With stones that look *3* places far, fetch no more than *1.5* per stone.',
        'reach>=3 per<=1.5',
      ),
    ),
    hands(
      'Put it on the shelf',
      'The block has already brought its row to the shelf, and everybody has waited for that. But the loop still takes its stones from the warehouse, 17 for each person.',
      gpu(
        `__global__ void smooth(float* row, float* wall) {
  __shared__ float shelf[64 + 16];
  int me = threadIdx.x, first = blockIdx.x * 64;

  if (me < 16) shelf[64 + me] = row[first + 64 + me];
  shelf[me] = row[first + me];
  __syncthreads();

  float sum = 0;
  for (int k = 0; k < 17; k++)
    sum += row[first + me + k];    // try shelf[me + k]
  wall[first + me] = sum / 17;
}`,
        'Take the stones from the shelf.',
        'row[first + me + k] ~> shelf[me + k]',
        'Bytes moved 36,864',
        tools +
          `
int main() {
  float *row = floats_on_gpu(4096 + 64), *wall = floats_on_gpu(4096);
  smooth<<<64, 64>>>(row, wall);
}
@meter lines bytes time`,
      ),
    ),
  ],
  1890: [
    hands(
      'An empty highway',
      'The road of an H100 can carry 3,350 GB per second. But each trip takes a third of a microsecond, and each thread only asks for one number. How many have to ask at once?',
      sim('wideroad', {}, 'Fill the road of an *H100* to at least *95%*.', 'road=2 full>=95'),
    ),
    hands(
      'Trip time and loading time',
      'Every order costs one trip, no matter how small it is. After that, only the width of the road counts. Change how many stones you order and look at what one of them costs.',
      python(
        `trip = 330            # nanoseconds
width = 3350          # bytes per nanosecond

stones = 1            # try 1000, then 1_000_000

load = stones * 4 / width
total = trip + load

print(f"The trip:    {trip} ns")
print(f"The loading: {load:.3f} ns")
print(f"Per stone:   {total / stones:.4f} ns")`,
        'Order a million stones at once.',
        'stones = 1  ~> stones = 1_000_000  ',
        'Per stone:   0.0015 ns',
      ),
      'One stone costs 330 nanoseconds, and with a million, it’s next to nothing. That’s why you ask for a lot at once, and never for one number after the other.',
    ),
  ],
  1891: [
    hands(
      'Four coats of paint',
      'Each of the 24 trolleys is needed four times. The shelf holds eight, and it always throws out what hasn’t been used for the longest time. Cut the work into pieces.',
      sim('forgets', {}, 'Find *75%* of the trolleys on the shelf.', 'hits>=75'),
    ),
    hands(
      'Build a shelf that forgets',
      'A few lines of Python are enough for a cache. The list `shelf` holds what’s there, with the oldest at the front. Two rounds over ten trolleys, and a shelf for eight: how often does it help?',
      python(
        `room = 8              # try 9, then 10
shelf, found = [], 0

for coat in range(2):
    for trolley in range(10):
        if trolley in shelf:
            found += 1
            shelf.remove(trolley)
        shelf.append(trolley)
        if len(shelf) > room:
            shelf.pop(0)      # out goes the oldest

print("Found on the shelf:", found, "of 20")`,
        'Make room for all ten.',
        'room = 8 ~> room = 10',
        '10 of 20',
      ),
      'With 8 or 9 places, you find nothing at all, and with 10, everything. Caches often don’t get gradually worse. They tip over.',
    ),
  ],
  1892: [
    hands(
      'Lay it on its side',
      'A row on the left becomes a column on the right. So the trays are full on one side and nearly empty on the other. With small square tiles, both sides can be happy.',
      sim('turnit', {}, 'Waste nothing, with the *smallest* tile that can do it.', 'waste=1 tile<=8'),
    ),
    hands(
      'Turn the picture yourself',
      'The kernel swaps x and y. That’s all it takes. But the blocks are long, thin strips, 64 stones wide and one high. Try square blocks in their place.',
      gpu(
        `__global__ void turn(int* old, int* wall) {
  int x = blockIdx.x * blockDim.x + threadIdx.x;
  int y = blockIdx.y * blockDim.y + threadIdx.y;

  wall[x * 64 + y] = old[y * 64 + x];
}

int main() {
  int* old = picture_on_gpu(64, 64, "fish");
  int* wall = on_gpu(64 * 64);

  // try dim3(8, 8), dim3(8, 8)
  turn<<<dim3(1, 64), dim3(64, 1)>>>(old, wall);
  look(wall, 64, 64, "On its side");
}`,
        'Work with 8 × 8 blocks of 8 × 8 threads.',
        '<<<dim3(1, 64), dim3(64, 1)>>> ~> <<<dim3(8, 8), dim3(8, 8)>>>',
        'Bytes moved 49,152',
        tools + '@meter lines bytes time',
      ),
      'The picture is the same, and only a third of the data is moved. In the libraries, there’s one more step over the shelf, and then nothing at all is wasted.',
    ),
  ],
} as Record<number, [Page, Page]>
