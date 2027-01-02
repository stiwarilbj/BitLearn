import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, shapes } from '../../run/model.ts'

export default {
  2926: [
    hands(
      'Three waiting rooms',
      'The numbers say how many minutes are left. Let people arrive and serve the most urgent ones. Then choose another room.',
      sim(
        'dsNext',
        {},
        'Serve *eight* with a heap, without a single wait longer than *eight* looks.',
        'heap>=1 served>=8 worst<=8',
      ),
      'The pile is slow when somebody leaves, and the sorted line is slow when somebody joins. The heap is never slow.',
    ),
    hands(
      'Who misses the train?',
      'Each visitor takes five minutes, and each has a train to catch. At the moment, whoever came first is served first.',
      shapes(
        `from heapq import heapify, heappop

waiting = [34, 12, 27, 45, 6, 18]     # minutes until the train leaves
# change this line: heapify(waiting)
clock = 0
missed = 0

while waiting:
    show_heap(waiting, "clock: " + str(clock))
    train = waiting.pop(0)            # change: heappop(waiting)
    clock += 5
    if clock > train:
        missed += 1
        print("train at", train, "has left without somebody")

print("missed:", missed)`,
        'Make it a heap, and take out the most urgent one each time.',
        '# change this line: heapify(waiting) ~> heapify(waiting)\ntrain = waiting.pop(0)            # change: heappop(waiting) ~> train = heappop(waiting)',
        'missed: 0',
      ),
      'The same six people and the same half hour. Only the order has changed, and everybody’s on their train.',
    ),
  ],
  2927: [
    hands(
      'Two pictures of one thing',
      'Tap a number in the tree or in the list. Yellow is the one you’ve chosen, green is below it, and red is above it.',
      sim('dsPlaces', {}, 'Find the one that has only *one* below it.', 'kids>=1 kids<=1 looked>=1'),
      'There’s never more than one like that. It’s where the tree has just stopped growing.',
    ),
    hands(
      'The way to the top',
      'This program jumps from place 14 up to the root. But it uses a formula for lists that start at 1, and C starts at 0.',
      c(
        `#include <stdio.h>

int heap[] = {3, 5, 4, 9, 11, 7, 6, 15, 10, 20, 12, 8, 30, 14, 25};

int above(int i) {
    return i / 2;            /* change this: (i - 1) / 2 */
}

int main() {
    int i = 14, mistakes = 0;
    printf("%d", heap[i]);
    while (i > 0) {
        i = above(i);
        printf(" > %d", heap[i]);
    }
    printf("\\n");
    for (i = 1; i < 15; i++)
        if (heap[above(i)] > heap[i]) mistakes++;
    printf("mistakes: %d\\n", mistakes);
    return 0;
}`,
        'Subtract one first.',
        'return i / 2;            /* change this: (i - 1) / 2 */ ~> return (i - 1) / 2;',
        '25 > 6 > 4 > 3',
      ),
      'There’s no struct and no pointer in it. The whole tree is a list of 15 numbers and one short formula.',
    ),
  ],
  2928: [
    hands(
      'The newcomer climbs',
      'Choose a number for the newcomer and press Play. Watch the tree and the list at the same time.',
      sim('dsClimb', {}, 'Send somebody all the way to the *top*.', 'top>=1'),
      'Three swaps for eleven people. With a million, it would be nineteen at most.',
    ),
    hands(
      'Only one step up',
      'This function lets somebody in. But it compares only once, and then it’s satisfied.',
      shapes(
        `heap = [10, 20, 15, 35, 30, 40, 25]

def join(heap, number):
    heap.append(number)
    i = len(heap) - 1
    show_heap(heap, "at the end", new=i)
    if i > 0 and heap[(i - 1) // 2] > heap[i]:    # try while
        up = (i - 1) // 2
        heap[up], heap[i] = heap[i], heap[up]
        i = up
        show_heap(heap, "one step up", new=i)

join(heap, 5)
print("at the top:", heap[0])`,
        'One small word is enough: `while` instead of `if`.',
        'if i > 0 and heap[(i - 1) // 2] > heap[i]:    # try while ~> while i > 0 and heap[(i - 1) // 2] > heap[i]:',
        'at the top: 5',
      ),
      'The 5 was more urgent than everybody else, and nobody knew. With the loop, it gets to the top in three steps.',
    ),
  ],
  2929: [
    hands(
      'Who moves up?',
      'Serve the one at the top. Then tap whoever should move up, until everybody’s in the right place again.',
      sim(
        'dsSink',
        {},
        'Serve *four* people, and leave everybody in the right place.',
        'served>=4 settled>=1',
      ),
      'It’s always the smaller one of the two. If you take the other one, you get a mistake right next to it.',
    ),
    hands(
      'The left one, always',
      'This program serves everybody in order of urgency. At least, it should. When somebody sinks, it always looks to the left.',
      shapes(
        `heap = [5, 12, 8, 20, 14, 9, 30, 41]

def sink(heap):
    i = 0
    while 2 * i + 1 < len(heap):
        down = 2 * i + 1                 # the left one
        r = down + 1                     # the right one
        # change: if r < len(heap) and heap[r] < heap[down]: down = r
        if heap[i] <= heap[down]:
            break
        heap[i], heap[down] = heap[down], heap[i]
        i = down

served = []
while len(heap) > 1:
    served.append(heap[0])
    heap[0] = heap.pop()
    sink(heap)
    show_heap(heap, "served " + str(served[-1]))
print("order:", *served, heap[0])`,
        'If the right one is smaller, take that one.',
        '# change: if r < len(heap) and heap[r] < heap[down]: down = r ~> if r < len(heap) and heap[r] < heap[down]: down = r',
        'order: 5 8 9 12 14 20 30 41',
      ),
      'And there you have a complete sorting method. Put everything into a heap, and take it out again.',
    ),
  ],
  2930: [
    hands(
      'Climb or sink?',
      'The same pile, and two ways to make a heap out of it. Count the swaps for both.',
      sim(
        'dsPileUp',
        {},
        'Turn the pile with the *largest first* into a heap with fewer than *twelve* swaps.',
        'backward>=1 done>=1 swaps<=11',
      ),
      'It was 34 against 11. For a thousand things, it would be 8,194 against 1,013.',
    ),
    hands(
      'In the right direction',
      'Every number in the upper half sinks to its place. But this loop goes from top to bottom, and then a small number gets stuck.',
      shapes(
        `heap = [40, 35, 28, 30, 25, 20, 18, 15, 12, 10, 8, 7, 5, 4, 3]
steps = 0

def sink(i):
    global steps
    while 2 * i + 1 < len(heap):
        down = 2 * i + 1
        if down + 1 < len(heap) and heap[down + 1] < heap[down]:
            down += 1
        if heap[i] <= heap[down]:
            return
        heap[i], heap[down] = heap[down], heap[i]
        steps += 1
        i = down

for i in range(7):                       # try reversed(range(7))
    sink(i)
    show_heap(heap, "after place " + str(i))

print("smallest:", min(heap), "at the top:", heap[0])
print("steps:", steps)`,
        'Begin with the last one who has anybody below.',
        'for i in range(7):                       # try reversed(range(7)) ~> for i in reversed(range(7)):',
        'smallest: 3 at the top: 3',
      ),
      'When somebody sinks, both branches below have to be heaps already. That’s only true if you come from the bottom.',
    ),
  ],
  2931: [
    hands(
      'Old notes, new notes',
      'Tap a person, and they’re suddenly in a hurry. Their old note stays where it is. Then serve everybody.',
      sim(
        'dsMind',
        {},
        'Make *two* people more urgent, serve all *four*, and throw away the old notes.',
        'changes>=2 served>=4 skipped>=2',
      ),
      'Nobody was served twice, and nobody had to look for anything. The old notes came up by themselves.',
    ),
    hands(
      'Served twice',
      'Ben and Dan called again, so there are two notes for each of them. This loop serves whoever’s on the note, no matter what.',
      python(
        `from heapq import heappush, heappop

heap = []
for note in [(40, "Ada"), (50, "Ben"), (30, "Cleo"), (60, "Dan")]:
    heappush(heap, note)

heappush(heap, (5, "Ben"))           # Ben called
heappush(heap, (35, "Dan"))          # so did Dan

served = []
while heap:
    minutes, name = heappop(heap)
    # change this line: if name in served: continue
    served.append(name)
    print(minutes, name)

print("served:", len(served), "of 4")`,
        'Skip a note if its name has been served already.',
        '# change this line: if name in served: continue ~> if name in served: continue',
        'served: 4 of 4',
      ),
      'One line instead of a second list that has to be kept up to date. That’s how most route planners do it.',
    ),
  ],
  2932: [
    hands(
      'Keep the balance',
      'Let values arrive. If one side gets too many, move one over. Yellow shows the two that matter.',
      sim(
        'dsHalves',
        {},
        'Let *nine* values arrive, and keep both sides balanced.',
        'values>=9 balanced>=1',
      ),
      'You never sorted anything, and you never looked at more than two values. And you still knew the middle each time.',
    ),
    hands(
      'The middle, all the time',
      'Python’s heaps always have the smallest at the top. For the left side, we need the largest, so its numbers go in with a minus.',
      shapes(
        `from heapq import heappush, heappop
low, high = [], []                    # low holds negative numbers

def middle():
    return -low[0] if len(low) > len(high) else (high[0] - low[0]) / 2

for value in [30, 50, 80, 90, 60, 70, 95]:
    if low and value > -low[0]:
        heappush(high, value)
    else:
        heappush(low, -value)
    # change: if len(high) > len(low): heappush(low, -heappop(high))
    if len(low) > len(high) + 1:
        heappush(high, -heappop(low))
    show(smaller=sorted([-n for n in low]), larger=sorted(high))

print("the middle:", middle())`,
        'If the right side has more, one of them has to move over.',
        '# change: if len(high) > len(low): heappush(low, -heappop(high)) ~> if len(high) > len(low): heappush(low, -heappop(high))',
        'the middle: 70',
      ),
      'Without that line, everything piled up on the right. 30, 50 and 60 are smaller than 70, and 80, 90 and 95 are larger.',
    ),
  ],
  2933: [
    hands(
      'Only the best get in',
      'Let things arrive one by one, and then by the hundred. At the top is the one who’ll have to leave next.',
      sim(
        'dsBest',
        {},
        'Find the *ten* best of *2,000* things, with fewer than *1.5* looks for each of them.',
        'k>=10 k<=10 seen>=2000 each<=1.5',
      ),
      'After the first hundred, hardly anybody gets in anymore. Most of the work is a single look at the top.',
    ),
    hands(
      'Look before you let them in',
      'We want the ten best out of 200,000. This program lets everybody in and then throws the smallest one out again.',
      js(
        `const best = new Heap()              // the smallest is at the top

for (const value of values) {
  // change: if (best.size === 10 && value <= best.top()) continue
  best.add(value)
  if (best.size > 10) best.removeTop()
}

console.log('best:', best.all().join(' '))
console.log('looks:', looks.toLocaleString('en-US'))`,
        'If ten are in, and the new one isn’t better than the worst of them, go on with the next.',
        '// change: if (best.size === 10 && value <= best.top()) continue ~> if (best.size === 10 && value <= best.top()) continue',
        '/^looks: 20\\d,\\d{3}$/',
        `let looks = 0
class Heap {
  a = []
  get size() { return this.a.length }
  top() { looks++; return this.a[0] }
  less(i, j) { looks++; return this.a[i] < this.a[j] }
  swap(i, j) { [this.a[i], this.a[j]] = [this.a[j], this.a[i]] }
  add(v) {
    this.a.push(v)
    let i = this.a.length - 1
    while (i > 0 && this.less(i, (i - 1) >> 1)) { this.swap(i, (i - 1) >> 1); i = (i - 1) >> 1 }
  }
  removeTop() {
    const last = this.a.pop()
    if (!this.a.length) return
    this.a[0] = last
    for (let i = 0; 2 * i + 1 < this.a.length;) {
      let d = 2 * i + 1
      if (d + 1 < this.a.length && this.less(d + 1, d)) d++
      if (!this.less(d, i)) break
      this.swap(i, d); i = d
    }
  }
  all() { return [...this.a].sort((x, y) => y - x) }
}
let state = 12345
const values = Array.from({ length: 200000 }, () => (state = (state * 48271) % 2147483647) % 1000000)`,
      ),
      'One look for nearly everybody, and the same ten at the end. That also works if there are more things than fit into memory.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
