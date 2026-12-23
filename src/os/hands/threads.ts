import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  433: [
    hands(
      'What’s shared, and what isn’t',
      'Two threads of one process look at the same memory. The local variables inside a function are different: each thread has its own.',
      js(
        `const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const order = [] // shared: both of them can see it

async function worker(name, ms) {
  let mine = 0 // private: every call gets its own
  mine += ms
  await sleep(mine * 10)
  order.push(name) // writes to the shared list
  console.log(name, 'waited', mine)
}

await Promise.all([worker('A', 5), worker('B', 9)]) // try 1 for B
console.log('order:', order.join(', '))`,
        'Let the second one wait less: `sleep(1)`.',
        "worker('B', 9) ~> worker('B', 1)",
        'order: B, A',
      ),
    ),
    hands(
      'Close it for everybody',
      'An open file belongs to the process, and not to the thread that opened it. If one thread closes it, it’s closed for all.',
      python(
        `same_process = True  # try False

files_a = {3: "notes.txt"}
# Threads share the table. A second process has its own.
files_b = files_a if same_process else dict(files_a)

del files_a[3]  # thread A closes the file

if 3 in files_b:
    print("B reads: line 1")
else:
    print("B: error, file 3 is closed")`,
        'Let B use a process of its own: set `same_process` to `False`.',
        'same_process = True ~> same_process = False',
        'B reads: line 1',
      ),
    ),
  ],
  434: [
    hands(
      'Two piles of notes',
      'Each thread is in the middle of its own functions. If both used one pile, B would take away the note that A needs next.',
      python(
        `own = True  # try False

pile_a = []
pile_b = [] if own else pile_a

pile_a.append("A's note")  # A calls a function
pile_b.append("B's note")  # B gets its turn and calls one, too

# A is done and takes the top note to find its way back.
print("A goes back to:", pile_a.pop())`,
        'Use one pile for both: set `own` to `False`.',
        'own = True ~> own = False',
        "A goes back to: B's note",
      ),
    ),
    hands(
      'Both in the same room',
      'Both stacks grow in their own areas, and the space is limited. A has already used three pieces.',
      lab('Let B go as deep as the space allows.'),
    ),
  ],
  435: [
    hands(
      'Every possible order',
      'A and B each read the counter, then write it plus one. The program tries all six ways in which these steps can mix.',
      python(
        `from itertools import permutations

steps = ["A", "A", "B", "B"]  # try ["AA", "BB"]

wrong = 0
for order in sorted(set(permutations(steps))):
    counter, note = 5, {}
    for who in "".join(order):
        if who not in note:
            note[who] = counter  # first step: read
        else:
            counter = note[who] + 1  # second step: write
    print("".join(order), "->", counter)
    wrong += counter != 7
print("wrong results:", wrong)`,
        'Make the step unbreakable: use `["AA", "BB"]`.',
        'steps = ["A", "A", "B", "B"] ~> steps = ["AA", "BB"]',
        'wrong results: 0',
      ),
    ),
    hands(
      'Reading the same number',
      'A and B add one each. If both read before anyone writes, one of the two gets lost.',
      lab('Pick an order in which both read the same number.'),
    ),
  ],
  436: [
    hands(
      'Two sales, one count',
      'Both cash registers read 4 sold tickets. Both write 5. Two tickets are gone, but the count only went up by one.',
      python(
        `sold = 4
note = {}
steps = ["A reads", "B reads", "A writes", "B writes"]
# Try: A reads, A writes, B reads, B writes

for step in steps:
    who, action = step.split()
    if action == "reads":
        note[who] = sold
    else:
        # Writes its own note plus one, whatever happened since
        sold = note[who] + 1
    print(step + ":", "note", note[who], "| sold", sold)
print("sold:", sold, "(should be 6)")`,
        'Let B read after A is done: `["A reads", "A writes", "B reads", "B writes"]`.',
        '["A reads", "B reads", "A writes", "B writes"] ~> ["A reads", "A writes", "B reads", "B writes"]',
        'sold: 6',
      ),
    ),
    hands(
      'The first one lands',
      'Go through the two additions one step at a time. The damage is done long before you can see it.',
      lab('Stop right after the first result reaches the shared memory.'),
    ),
  ],
  437: [
    hands(
      'The gap between look and take',
      'One seat is left. You look, it’s free, and you reach for it. What happens in between decides who gets it.',
      js(
        `const lock = false // try true
const pause = () => new Promise((done) => setTimeout(done, 5))
let seats = 1
let sold = 0

async function buy(name) {
  if (seats > 0) {
    if (!lock) await pause() // someone else gets a turn here
    seats--
    sold++
    console.log(name, 'got a seat')
  } else console.log(name, 'is too late')
}
await Promise.all([buy('Ann'), buy('Ben')])
console.log('sold:', sold, 'left:', seats)`,
        'Close the gap: set `lock` to `true`.',
        'const lock = false ~> const lock = true',
        'sold: 1',
      ),
    ),
    hands(
      'How much to lock?',
      'Too little leaves the gap open. The lock has to cover everything that belongs together.',
      lab('Find the smallest lock that covers looking and taking.'),
    ),
  ],
  438: [
    hands(
      'Wait until it’s there',
      'You sent somebody to get the result. If you look too early, there’s nothing on the table yet.',
      js(
        `const join = false // try true
let result

function worker() {
  return new Promise((done) =>
    setTimeout(() => {
      result = 42
      done()
    }, 20),
  )
}
const running = worker() // it has started, but isn't done
if (join) await running

console.log('the result is', result)`,
        'Wait for it: set `join` to `true`.',
        'const join = false ~> const join = true',
        'the result is 42',
      ),
    ),
    hands(
      'Is a nap good enough?',
      'Some programs just sleep for a while and hope the other one is done by then. It works until the day it doesn’t.',
      js(
        `const workerTakes = 20 // ms, try 90
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let result = 'nothing yet'

const running = sleep(workerTakes).then(() => {
  result = 'ready'
})

await sleep(50) // should be enough, right?
console.log('hoped:', result)
await running // waits exactly as long as it takes
console.log('joined:', result)`,
        'The worker has a bad day. Let it take `90`.',
        'const workerTakes = 20 ~> const workerTakes = 90',
        'hoped: nothing yet',
      ),
    ),
  ],
  439: [
    hands(
      'A team of a fixed size',
      'Six jobs, and a few workers who take one after another from the pile. More workers help until something else runs out.',
      python(
        `size = 1  # try 3
jobs = [2, 2, 2, 2, 2, 2]  # minutes

free_at = [0] * size
rows = [[] for _ in range(size)]
for n, minutes in enumerate(jobs):
    # The next job goes to whoever is free first.
    who = free_at.index(min(free_at))
    free_at[who] += minutes
    rows[who] += [str(n + 1)] * minutes

grid(rows, "One row for each worker")
print("done after", max(free_at))`,
        'Hire `3` workers.',
        'size = 1 ~> size = 3',
        'done after 4',
      ),
    ),
    hands(
      'As many as fit',
      'Each worker needs memory for its own stack, and there are only 10 MB for all of them.',
      lab('Start as many jobs as the memory allows.'),
    ),
  ],
  440: [
    hands(
      'Count alone, add up once',
      'Eight friends count cars. If all of them write on one board, they stand in each other’s way. If each counts alone, they meet only once.',
      python(
        `own = False  # try True
friends, cars = 8, 1000

board, trips = 0, 0
for friend in range(friends):
    mine = 0
    for car in range(cars):
        if own:
            mine += 1  # nobody else touches this one
        else:
            board, trips = board + 1, trips + 1
    if own:
        board, trips = board + mine, trips + 1

print("cars:", board)
print("trips to the board:", trips)`,
        'Let everyone count alone: set `own` to `True`.',
        'own = False ~> own = True',
        '/board: 8$/',
      ),
    ),
    hands(
      'Add up only when all are done',
      'The parts are counted at the same time. The sum may only be taken after the last one is finished.',
      js(
        `const parts = [40, 25, 35]
const counts = [0, 0, 0]
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

const workers = parts.map(async (size, i) => {
  await sleep(size) // larger parts take longer
  counts[i] = size
})
// Try it without the next line.
await Promise.all(workers) // everybody has to be done

console.log('counts:', counts.join(' '))
console.log('total:', counts.reduce((a, b) => a + b, 0))`,
        'Don’t wait for them: remove `await Promise.all(workers)`.',
        'await Promise.all(workers) // everybody has to be done ~>',
        'total: 0',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
