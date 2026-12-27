import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { printed } from '../src/run/model.ts'
import { build } from '../src/run/threads/steps.ts'
import { boot, over, ready, step } from '../src/run/threads/machine.ts'
import { copy, explore, replay, sign } from '../src/run/threads/orders.ts'
import { once, threads } from '../src/run/threads/run.ts'

// The practice Python with threads: src/run/threads
const real = JSON.parse(readFileSync(new URL('./threads.json', import.meta.url), 'utf8'))
const run = async (code, before = '') => {
  const list = []
  await threads(code, before, (e) => list.push(e))
  return list
}
const text = (code, before) => run(code, before).then(printed)
// Starts functions as threads, waits for them, and prints something at the end
const crew = (top, names, last = '') =>
  `import threading, time, queue\n${top}\nall = [threading.Thread(target=f, name=f.__name__) for f in [${names}]]\nfor t in all: t.start()\nfor t in all: t.join()\n${last}`
const ends = (o) =>
  Object.fromEntries(o.outcomes.map((x) => [x.text, x.count === null ? null : Number(x.count)]))

test('programs print the same as in real Python', async () => {
  assert(real.programs.length >= 18)
  for (const { name, code, out } of real.programs)
    for (const seed of [1, 2, 3])
      assert.equal(await text(code, '@seed ' + seed), out, name + ' in ' + real.python)
})
test('two threads that count together have 6 orders, and 4 of them lose one', () => {
  const both = (body) =>
    crew(`n = 0\ndef a():\n  global n\n  ${body}\ndef b():\n  global n\n  ${body}`, 'a, b', 'print(n)')
  assert.deepEqual(ends(explore(both('n = n + 1'))), { 1: 4, 2: 2 })
  assert.deepEqual(ends(explore(both('n += 1'))), { 1: 4, 2: 2 })
  const o = explore(both('for i in range(2): n += 1'))
  assert.equal(o.total, 70n)
  assert.deepEqual(Object.keys(ends(o)).sort(), ['2', '3', '4'])
  // Ten steps each: 184,756 orders, but far fewer situations
  const ten = explore(
    crew(
      'n = 0\ndef a():\n  global n\n  for i in range(5): n += 1\ndef b():\n  global n\n  for i in range(5): n += 1',
      'a, b',
      'print(n)',
    ),
  )
  assert.equal(ten.total, 184756n)
  assert(ten.states < 2000)
  // The same number, with one thread that only prints
  assert.equal(
    explore(
      crew(
        'def a():\n  for i in range(4): print("a")\ndef b():\n  for i in range(4): print("b")',
        'a, b',
      ),
    ).total,
    70n,
  )
})
test('a lock leaves only right results', () => {
  const o = explore(
    crew(
      'n = 0\ncrown = threading.Lock()\ndef a():\n  global n\n  with crown:\n    n += 1\ndef b():\n  global n\n  with crown:\n    n += 1',
      'a, b',
      'print(n)',
    ),
  )
  assert.deepEqual(ends(o), { 2: Number(o.total) })
})
test('two locks in different orders can get stuck, and the search says who waits for whom', () => {
  const take = (x, y) => `  with ${x}:\n    with ${y}:\n      pass`
  const code = (second) =>
    crew(
      `crown = threading.Lock()\nsword = threading.Lock()\ndef Ivo():\n${take('crown', 'sword')}\ndef Mara():\n${second}`,
      'Ivo, Mara',
      'print("done")',
    )
  const o = explore(code(take('sword', 'crown')))
  const stuck = o.outcomes.find((x) => x.kind === 'stuck')
  assert.match(stuck.text, /Ivo waits for sword, which Mara has/)
  assert.match(stuck.text, /Mara waits for crown, which Ivo has/)
  // Its order really leads there.
  assert.deepEqual(
    explore(code(take('crown', 'sword'))).outcomes.map((x) => x.text),
    ['done'],
  )
  const program = build(code(take('sword', 'crown')))
  const { w, said } = replay(program, stuck.way)
  assert(!w.threads.some((t) => ready(w, t)) && !over(w))
  assert.deepEqual(
    said
      .filter((s) => s.kind === 'take')
      .map((s) => s.name)
      .sort(),
    ['crown', 'sword'],
  )
})
test('a call that comes too early is lost', () => {
  const o = explore(
    crew(
      'cue = threading.Condition()\ndef wait():\n  with cue:\n    cue.wait()\n    print("go")\ndef call():\n  with cue:\n    cue.notify()',
      'wait, call',
    ),
  )
  assert.deepEqual(new Set(o.outcomes.map((x) => x.kind)), new Set(['end', 'stuck']))
  const safe = explore(
    crew(
      'cue = threading.Condition()\nready = False\ndef wait():\n  with cue:\n    while not ready: cue.wait()\n    print("go")\ndef call():\n  global ready\n  with cue:\n    ready = True\n    cue.notify()',
      'wait, call',
    ),
  )
  assert.deepEqual(
    safe.outcomes.map((x) => x.text),
    ['go'],
  )
})
test('waiting in circles is seen as something that may never end', () => {
  // Both put their first one down again when the second one is taken.
  const polite = (a, b) => `  while True:
    ${a}.acquire()
    if ${b}.acquire(blocking=False):
      break
    ${a}.release()
  ${b}.release()
  ${a}.release()`
  const o = explore(
    crew(
      `x = threading.Lock()\ny = threading.Lock()\ndef a():\n${polite('x', 'y')}\ndef b():\n${polite('y', 'x')}`,
      'a, b',
      'print("done")',
    ),
  )
  assert(o.endless && o.total === null)
  assert.deepEqual(
    o.outcomes.map((x) => x.text),
    ['done'],
  )
  // A thread that only waits for another one is slow, but fair turns always end it.
  const spin = explore(
    crew(
      'go = False\ndef a():\n  while not go: pass\n  print("in")\ndef b():\n  global go\n  go = True',
      'a, b',
    ),
  )
  assert(!spin.endless)
  assert.deepEqual(
    spin.outcomes.map((x) => x.text),
    ['in'],
  )
})
test('sleeping only looks like a fix', async () => {
  const code = crew(
    'n = []\ndef slow():\n  time.sleep(0.1)\n  n.append("slow")\ndef quick():\n  n.append("quick")',
    'slow, quick',
    'print(n)',
  )
  for (let i = 0; i < 5; i++) assert.equal(await text(code), "['quick', 'slow']")
  assert.equal(explore(code).outcomes.length, 2)
})
test('fewer interruptions leave fewer orders', () => {
  const code = build(
    crew(
      'n = 0\ndef a():\n  global n\n  for i in range(3): n += 1\ndef b():\n  global n\n  for i in range(3): n += 1',
      'a, b',
      'print(n)',
    ),
  )
  const few = [0, 1, 2].map((switches) => explore(code, {}, { switches }))
  assert.deepEqual(ends(few[0]), { 6: 2 })
  assert(
    few[0].total < few[1].total && few[1].total < few[2].total && few[2].total < explore(code).total,
  )
  // One interruption is enough to lose an update.
  assert(Object.keys(ends(few[1])).length > 1)
})
test('the search for races needs an unlucky program, not an unlucky run', async () => {
  const code = (lock) =>
    crew(
      `n = 0\ncrown = threading.Lock()\ndef a():\n  global n\n  ${lock ? 'with crown: ' : ''}n += 1\ndef b():\n  global n\n  ${lock ? 'with crown: ' : ''}n += 1`,
      'a, b',
      'print(n)',
    )
  for (let seed = 0; seed < 8; seed++) {
    assert.match(
      await text(code(false), '@races\n@seed ' + seed),
      /Data race on n: \w in line \d+ and \w in line \d+/,
    )
    assert.match(await text(code(true), '@races\n@seed ' + seed), /No data race/)
  }
  // Setting a flag through an event puts things in order, a plain sleep doesn’t.
  const flag = (how) =>
    crew(
      `n = 0\nready = threading.Event()\ndef a():\n  global n\n  n = 5\n  ready.set()\ndef b():\n  ${how}\n  print(n)`,
      'a, b',
    )
  assert.match(await text(flag('ready.wait()'), '@races'), /No data race/)
  assert.match(await text(flag('time.sleep(1)'), '@races'), /Data race on n/)
})
test('a copy of a running program goes its own way', () => {
  const program = build(
    crew('n = []\ndef a():\n  n.append(1)\n  n.append(2)\ndef b():\n  n.append(3)', 'a, b', 'print(n)'),
  )
  const w = boot(program, { loose: true }),
    twin = copy(w)
  assert.equal(sign(w), sign(twin))
  step(w, w.threads[1])
  assert.notEqual(sign(w), sign(twin))
  assert.equal(twin.vars.get('n').v.length, 0)
  step(twin, twin.threads[1])
  assert.equal(sign(w), sign(twin))
})
test('time jumps ahead when everybody sleeps', () => {
  const { w } = once(build(crew('def a(): time.sleep(3600)', 'a')), { seed: 1 })
  assert.equal(w.now, 3600)
})
test('hidden lines ask for more than one plain run', async () => {
  const code = crew(
    'n = 0\ndef a():\n  global n\n  n += 1\ndef b():\n  global n\n  n += 1',
    'a, b',
    'print("Sold:", n)',
  )
  const out = await run(code, '@orders\n@good Sold: 2\n@lanes\n@runs 200\n@switch 0.02\nspare = 1')
  assert.equal(out.filter((e) => e.orders).length, 2)
  const all = out.findLast((e) => e.orders).orders
  assert.deepEqual(
    all.rows.map((r) => [r.say, r.count, !!r.bad]),
    [
      ['Sold: 1', '4', true],
      ['Sold: 2', '2', false],
    ],
  )
  assert(out.find((e) => e.lanes).lanes.steps.length > 3)
  assert.match(printed(out), /Every order: 6\nSold: 1: 4 of 6\nSold: 2: 2 of 6/)
  // Rare interruptions hide the mistake most of the time.
  const [good] = out.find((e) => e.orders?.runs).orders.rows
  assert(good.say === 'Sold: 2' && good.share > 85)
})
test('several endings can be right, and they may have several lines', async () => {
  const code = crew('def a(): print("one")\ndef b(): print("two")\ndef c(): print("three")', 'a, b, c')
  const good = async (marks) =>
    (await run(code, '@orders\n@quiet\n' + marks))
      .find((e) => e.orders)
      .orders.rows.filter((r) => !r.bad)
      .map((r) => r.say.replace(/\s*·\s*/g, ' '))
      .sort()
  assert.equal((await good('')).length, 6)
  assert.deepEqual(await good('@good one\\ntwo\\nthree'), ['one two three'])
  assert.deepEqual(await good('@good one\\ntwo\\nthree\n@good three\\ntwo\\none'), [
    'one two three',
    'three two one',
  ])
  assert.deepEqual(await good('@good /^one\\n(two|three)/'), ['one three two', 'one two three'])
})
test('notepads show what real processors allow: a laptop keeps notes in order, and a phone doesn’t', () => {
  const seen = (a, b, pads) => {
    const code = crew(
      `left = right = 0\none = two = 0\ndef a():\n  global left, right, one, two\n${a}\ndef b():\n  global left, right, one, two\n${b}`,
      'a, b',
      'print(one, two)',
    )
    return explore(code, { pads })
      .outcomes.map((x) => x.text)
      .sort()
  }
  // Both write one thing and look for the other.
  const both = (mark = '') => [`  left = 1${mark}\n  one = right`, `  right = 1${mark}\n  two = left`]
  assert.deepEqual(seen(...both()), ['0 1', '1 0', '1 1'])
  for (const pads of ['line', 'loose']) {
    assert.deepEqual(seen(...both(), pads), ['0 0', '0 1', '1 0', '1 1'])
    assert.deepEqual(seen(...both('\n  fence()'), pads), ['0 1', '1 0', '1 1'])
  }
  // A message on one side and a flag on the other: “1 0” is the flag without the message.
  const post = (mark = '') => [`  left = 1${mark}\n  right = 1`, '  one = right\n  two = left']
  assert(!seen(...post()).includes('1 0'))
  assert(!seen(...post(), 'line').includes('1 0'))
  assert(seen(...post(), 'loose').includes('1 0'))
  assert(!seen(...post('\n  fence()'), 'loose').includes('1 0'))
})
test('mistakes get a clear message and the right line', async () => {
  for (const [code, line, say] of [
    ['x = 1\nif x = 2:\n  pass', 2, /There should be a “:”/],
    ['def f():\nreturn 1', 2, /indented/],
    ['print("a)', 1, /doesn’t end/],
    ['x = (1,\n2', 2, /never closed/],
    ['import numpy', 1, /doesn’t have “numpy”/],
    ['import time\ntime.now()', 2, /doesn’t know “time.now”/],
    ['x = 1\nprint(y)', 2, /NameError: name 'y' is not defined/],
    ['def f(a): pass\nf()', 2, /missing 1 required/],
    ['while True: pass', 1, /around in circles/],
    [
      'import threading\nl = threading.Lock()\nl.acquire()\nl.acquire()',
      undefined,
      /main waits for l, which it has itself/,
    ],
  ]) {
    const { error } = (await run(code)).find((e) => e.error)
    assert.match(error.text, say, code)
    assert.equal(error.line, line, code)
  }
  // Lines that run first aren’t counted.
  assert.equal((await run('a = b0\nprint(c)', 'b0 = 1\nd = 2')).find((e) => e.error).error.line, 2)
  // An error stops only its own thread.
  assert.equal(
    await text(crew('def bad(): return [][1]', 'bad', 'print("still here")')),
    'still here\nbad stops with IndexError: list index out of range, line 2',
  )
})
test('async tasks change places only where they wait', () => {
  const code = (wait) => `import asyncio
n = 0
async def add():
    global n
    old = n
    ${wait}
    n = old + 1
async def main():
    await asyncio.gather(add(), add())
    print(n)
asyncio.run(main())`
  assert.deepEqual(ends(explore(code('old += 0'))), { 2: 1 })
  assert.deepEqual(ends(explore(code('await asyncio.sleep(0)'))), { 1: 1 })
  assert.deepEqual(
    new Set(explore(code('await asyncio.sleep(1)')).outcomes.map((o) => o.text)),
    new Set(['1']),
  )
})

test('whoever waits without await holds up the whole event loop, as in Python', async () => {
  const code = (nap) => `import asyncio, time
async def puppet(name):
    print(round(time.perf_counter() - begin), "glue", name)
    ${nap}
    print(round(time.perf_counter() - begin), "paint", name)
async def main():
    await asyncio.gather(puppet("fox"), puppet("king"))
begin = time.perf_counter()
asyncio.run(main())`
  assert.equal(
    await text(code('time.sleep(10)')),
    '0 glue fox\n10 paint fox\n10 glue king\n20 paint king',
  )
  assert.equal(
    await text(code('await asyncio.sleep(10)')),
    '0 glue fox\n0 glue king\n10 paint fox\n10 paint king',
  )
  // A lock from the world of threads, held over an await: nobody can ever go on.
  const door = `import asyncio, threading
door = threading.Lock()
async def visit(name):
    with door:
        print(name, "is in")
        await asyncio.sleep(1)
async def main():
    await asyncio.gather(visit("Ivo"), visit("Mara"))
asyncio.run(main())`
  assert.match(await text(door), /^Ivo is in\n.*Nobody can go on/s)
  assert.deepEqual(
    explore(door).outcomes.map((o) => o.kind),
    ['stuck'],
  )
  assert.match(
    await text(
      door.replaceAll('threading.Lock', 'asyncio.Lock').replace('with door', 'async with door'),
    ),
    /Mara is in/,
  )
})
