import {
  cluster,
  c,
  docker,
  flow,
  gpu,
  hall,
  html,
  js,
  minnow,
  python,
  shapes,
  shell,
  sql,
  steps,
  threads,
  yaml,
  type Run,
} from './model.ts'

// Starting points for the playground. The lessons have their own examples.
export const samples: [title: string, run: Run][] = [
  [
    'Money that grows',
    python(
      `
savings = 100
interest = 0.05  # try 0.10
history = []

for year in range(20):
    savings = savings * (1 + interest)
    history.append(savings)

print("After 20 years:", round(savings))
chart(history, "Savings per year")`,
      'Double the interest to `0.10`. Does the money double too?',
      '0.05 ~> 0.10',
      'After 20 years: 673',
    ),
  ],
  [
    'Count words',
    python(
      `
text = "the cat saw the dog and the bird"

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

chart(counts, "How often each word appears")
print("Most common:", max(counts, key=counts.get))`,
      'Change the text so that `cat` becomes the most common word.',
      'saw the dog ~> cat cat cat',
      'Most common: cat',
    ),
  ],
  [
    'Sort a shopping cart',
    js(
      `
const cart = [
  { item: 'bread', price: 3 },
  { item: 'cheese', price: 9 },
  { item: 'apples', price: 4 },
]

// a - b puts the smallest first. Try b - a.
cart.sort((a, b) => a.price - b.price)

console.table(cart)
const total = cart.reduce((sum, x) => sum + x.price, 0)
console.log('Total:', total)`,
      'Put the most expensive item first.',
      'a.price - b.price ~> b.price - a.price',
      '0 | cheese | 9',
    ),
  ],
  [
    'Who finishes first?',
    js(
      `
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function cook(dish, ms) {
  await wait(ms) // the others keep cooking meanwhile
  console.log(dish, 'is ready')
}

cook('pasta', 600) // try 100
cook('salad', 200)
cook('soup', 400)
console.log('Everything is on the stove')`,
      'Make the pasta the first dish that is ready.',
      "'pasta', 600 ~> 'pasta', 100",
      '/stove\npasta/',
    ),
  ],
  [
    'Ask a database',
    sql(
      `
SELECT city, COUNT(*) AS orders, SUM(price) AS income
FROM orders
WHERE price > 10   -- try 0
GROUP BY city
ORDER BY income DESC;`,
      'Count every order, including the cheap ones.',
      'price > 10 ~> price > 0',
      'Lima | 3 | 57',
      `orders(id, city, price): 1, Lima, 12; 2, Oslo, 30; 3, Lima, 5; 4, Oslo, 8; 5, Lima, 40; 6, Rome, 25`,
    ),
  ],
  [
    'A counter on a page',
    html(
      `
<style>
  button { padding: 12px 20px; border-radius: 10px }
</style>
<p>You pressed it <b id="count">0</b> times.</p>
<button id="more">Press me</button>

<script>
  let presses = 0
  more.onclick = () => {
    presses += 1 // try += 5
    count.textContent = presses
  }
</script>`,
      'Run it and press the button. Then make every press count five times.',
      'presses += 1 // try += 5 ~> presses += 5',
      '',
    ),
  ],
  [
    'A number that overflows',
    c(
      `
#include <stdio.h>

int main() {
  unsigned char score = 250; // one byte holds 0 to 255
  for (int i = 0; i < 4; i++) {
    score += 2; // try 1
    printf("score = %d\\n", score);
  }
  return 0;
}`,
      'After 254 the byte starts over at 0. Add less, so that it never does.',
      '+= 2; // try 1 ~> += 1;',
      'score = 253',
    ),
  ],
  [
    'Search a log file',
    shell(
      `
# Which pages failed most often?
grep ERROR server.log
grep ERROR server.log | cut -d ' ' -f 2 | sort | uniq -c`,
      'Look for the pages that worked instead, with `OK`.',
      'grep ERROR server.log | cut ~> grep OK server.log | cut',
      '      3 /home',
      `server.log=OK /home 12ms\\nERROR /cart 90ms\\nOK /home 15ms\\nERROR /pay 88ms\\nERROR /cart 97ms\\nOK /home 11ms`,
    ),
  ],
  [
    'Pack a small website',
    docker(
      `
FROM node:24-alpine
WORKDIR /app
COPY site.js .
# try another town
ENV TOWN=Lima
CMD ["node", "site.js"]`,
      'Give the container another `TOWN`, and see the page change.',
      'TOWN=Lima ~> TOWN=Oslo',
      'Hello from Oslo',
      `@docker
site.js=page('/', () => 'Hello from ' + env.TOWN)\\nlisten(3000)
> docker build -t site .
> docker run -d --name site -p 8080:3000 site
> curl localhost:8080
> docker images site`,
    ),
  ],
  [
    'Keep copies running',
    yaml(
      `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: site
spec:
  replicas: 2 # try 5
  selector:
    matchLabels: { app: site }
  template:
    metadata:
      labels: { app: site }
    spec:
      containers:
        - name: site
          image: site:1`,
      'Ask for 5 copies. The cluster starts the ones that are missing.',
      'replicas: 2 # try 5 ~> replicas: 5',
      'site   5/5',
      `@kube
site.js=page('/', () => 'Hello')\\nlisten(3000)
@image site:1 site.js
@save site.yaml
> kubectl apply -f site.yaml
> sleep 5
> kubectl get deployment site
> kubectl get pods`,
    ),
  ],
  [
    'Watch a compiler work',
    minnow(
      `
let beats = 2 * 3
let pause = 1

repeat 4 {
  flash(beats)
  dark(pause)
  beats = beats - 1  // try beats - 2
}`,
      'Let the light get shorter by `2` each time, and see how the machine’s words change.',
      'beats = beats - 1  // try beats - 2 ~> beats = beats - 2',
      '/sub (r\\d), \\1, 2/',
      '@see machine cost',
    ),
  ],
  [
    'Two threads, every order',
    threads(
      `
import threading
visitors = 0

def count_one():
    global visitors
    seen = visitors
    visitors = seen + 1  # try visitors + 1

left = threading.Thread(target=count_one, name="Left door")
right = threading.Thread(target=count_one, name="Right door")
left.start()
right.start()
left.join()
right.join()
print("Visitors:", visitors)`,
      'Two people come in, but often only one is counted. Does `visitors + 1` help?',
      'seen + 1  # try visitors + 1 ~> visitors + 1',
      'Visitors: 1: 12 of 20',
      '@orders\n@good Visitors: 2',
    ),
  ],
  [
    'A kernel for a thousand threads',
    gpu(
      `
__global__ void paint(int* wall, int wide, int high) {
  int x = blockIdx.x * blockDim.x + threadIdx.x;
  int y = blockIdx.y * blockDim.y + threadIdx.y;
  float a = x - wide / 2, b = y - high / 2;

  int color = 0x3f7de8;
  if (a * a + b * b < 100) color = 0xffcf4a;  // try 200
  wall[y * wide + x] = color;
}

int main() {
  int *wall, here[40 * 32];
  cudaMalloc(&wall, sizeof(int) * 40 * 32);
  paint<<<dim3(5, 4), dim3(8, 8)>>>(wall, 40, 32);
  cudaMemcpy(here, wall, sizeof(int) * 40 * 32, cudaMemcpyDeviceToHost);
  show(here, 40, 32, "Sun over the sea");
}`,
      'Every thread works out the color of one stone. Make the sun larger.',
      '100) color = 0xffcf4a;  // try 200 ~> 200) color = 0xffcf4a;',
      '621 #ffcf4a',
      '@meter threads lanes time',
    ),
  ],
  [
    'A robot that tests every push',
    flow(
      `
name: CI
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install -q pytest
      - run: pytest
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - run: echo "Up it goes"
      - run: sleep 5  # try sleep 30`,
      'A push starts a fresh machine that runs the tests, and only then the deployment. Let the last step take 30 seconds.',
      'sleep 5  # try sleep 30 ~> sleep 30',
      '✓ Run sleep 30 30s',
      `cable.py=def may_run(wind):\\n    return wind <= 60
test_cable.py=from cable import may_run\\n\\ndef test_calm():\\n    assert may_run(20)\\n\\ndef test_storm():\\n    assert not may_run(90)
@push main`,
    ),
  ],
  [
    'Three servers, and one goes down',
    cluster(
      `
class Server(Node):
    def start(self):
        self.song = "none"

    def save(self, song):
        self.song = song
        self.tell("copy", song)  # to both others

    def on_copy(self, sender, song):
        self.song = song

machines(Server, "A B C")
watch("song")
at(0, "A", "save", "Blue Moon")
at(100, "A", "save", "Moon River")
crash("C", at=50)  # try at=200
delay(20, 40)`,
      'Server A saves two songs and sends a copy to the others. Let C crash only after 200 ms, when it has both.',
      'crash("C", at=50)  # try at=200 ~> crash("C", at=200)',
      'C: copy Moon River',
    ),
  ],
  [
    'A tree that grows while you watch',
    shapes(
      `
class Node:
    def __init__(self, number):
        self.number = number
        self.left = self.right = None

def put(node, number):
    if node is None:
        return Node(number)
    if number < node.number:
        node.left = put(node.left, number)
    else:
        node.right = put(node.right, number)
    return node

tree = None
for number in [10, 20, 30, 40, 50, 60, 70]:  # change the order
    tree = put(tree, number)
    show(tree)`,
      'Numbers in order make a long chain. Start with 40, then 20 and 60, and it turns into a wide tree.',
      '[10, 20, 30, 40, 50, 60, 70] ~> [40, 20, 60, 10, 30, 50, 70]',
      '(40 (20 10 30) (60 50 70))',
    ),
  ],
  [
    'Two ways to sort, step by step',
    steps(
      `
def sort(cards):
    for end in range(len(cards) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if cards[i] > cards[i + 1]:
                cards[i], cards[i + 1] = cards[i + 1], cards[i]
                swapped = True
        # if not swapped: break

cards = [2, 1, 3, 4, 5, 6, 7, 8]
sort(cards)
print(cards)`,
      'Only two cards are in the wrong place, and it still takes seven rounds. Take away the `# ` in front of `if not swapped`, and it stops as soon as a round changes nothing.',
      '# if not swapped: break ~> if not swapped: break',
      'line 2 ran 2×',
    ),
  ],
  [
    'Somebody listens in the hallway',
    hall(
      `
key = new_key()

send("Ana", "Ben", "Dinner at eight?")

# The key goes through the hallway, too.
send("Ana", "Ben", key)  # try: (take this line out)
send("Ana", "Ben", lock("Room 214, and be quiet", key))`,
      'The second message is locked, and the listener opens it anyway. Take out the line that sends the key.',
      'send("Ana", "Ben", key)  # try: (take this line out) ~> # Ana gave Ben the key at breakfast.',
      '/^The listener knows: “Dinner at eight\\?”$/',
    ),
  ],
]
