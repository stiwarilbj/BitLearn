import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { run } from './engines.mjs'

// Python on servers: src/run/cluster. The file runs in the browser’s small Python and in CPython, and what
// CPython made of these programs is in cluster-real.json.
const real = JSON.parse(readFileSync(new URL('./cluster-real.json', import.meta.url), 'utf8'))
const play = async (code, before = '', seed = 7) =>
  (await run({ lang: 'cluster', code: code.trim(), before, seed })).filter((e) => !e.started && !e.done)
const net = async (code, before) => (await play(code, before)).find((e) => e.net).net
// All that a machine printed, with the time
const said = (n) =>
  n.rows.flatMap(([t, who, , , say]) => say.map((s) => t + ' ' + n.names[who] + ' ' + s))

test('every message, delay, crash and draw of the dice is the same as in real Python', async () => {
  assert(real.programs.length >= 15 && real.python.startsWith('CPython 3'))
  for (const { name, code, before, says } of real.programs) {
    const got = await play(code, before, real.seed)
    assert.equal(got.length, says.length, name + ' ' + JSON.stringify(got.slice(0, 2)))
    for (const [i, want] of says.entries()) {
      if (want.net) assert.deepEqual(got[i].net, want.net, name)
      else if (want.orders)
        assert.deepEqual(
          got[i].orders.rows.map((r) => [r.say, r.count, !!r.bad]),
          want.orders.rows.map(([say, n, bad]) => [say, String(n), !!bad]),
          name,
        )
      else assert.equal(got[i].out, want.out, name)
    }
  }
})
const post = (scene) => `
class S(Node):
    def go(self, what):
        self.tell(what)
    def on_hi(self, sender):
        print("hi from", sender)
        self.send(sender, "back")
    def on_back(self, sender):
        print("back from", sender)
machines(S, "A B C")
at(0, "A", "go", "hi")
${scene}`
test('a message takes its time, and an answer takes it again', async () => {
  assert.deepEqual(said(await net(post('delay(30)'))), [
    '30 B hi from A',
    '30 C hi from A',
    '60 A back from B',
    '60 A back from C',
  ])
  // One way can be slower than all the others.
  assert.deepEqual(
    said(await net(post('delay(30)\ndelay(100, 100, "B>A")'))).at(-1),
    '130 A back from B',
  )
})
test('lost, doubled and cut off', async () => {
  const lost = await net(post('lose("A>B")'))
  assert.deepEqual(said(lost), ['20 C hi from A', '40 A back from C'])
  assert.equal(lost.links.filter((l) => l[5] === 'lost' && l[3] === -1).length, 1)
  assert.equal(said(await net(post('twice("A>B")'))).filter((s) => s.endsWith('B hi from A')).length, 2)
  // The wall also stops what’s already on its way.
  const cut = await net(post('split("A", at=10)'))
  assert.deepEqual(said(cut), [])
  assert.deepEqual(
    cut.links.map((l) => l[5]),
    ['cut', 'cut'],
  )
  const healed = await net(post('split("A", at=10)\nheal(at=50)\nat(60, "A", "go", "hi")'))
  assert.equal(said(healed).length, 4)
})
test('a crash takes the memory and leaves the disk', async () => {
  const n = await net(`
class S(Node):
    def start(self):
        self.memory = "empty"
        print(self.memory, self.disk.get("note", "nothing"))
    def write(self):
        self.memory = self.disk["note"] = "full"
    def look(self):
        print(self.memory, self.disk["note"])
machines(S, "A B")
at(10, "A", "write")
at(20, "A", "look")
crash("A", at=30)
at(35, "A", "look")
restart("A", at=40)
at(50, "A", "look")`)
  assert.deepEqual(said(n), [
    '0 A empty nothing',
    '0 B empty nothing',
    '20 A full full',
    '40 A empty full',
    '50 A empty full',
  ])
})
test('whoever sleeps hears everything afterward, and timers die with their machine', async () => {
  assert.deepEqual(said(await net(post('pause("B", at=5, ms=200)'))), [
    '20 C hi from A',
    '40 A back from C',
    '205 B hi from A',
    '225 A back from B',
  ])
  const ticks = await net(`
class S(Node):
    def start(self):
        self.after(10, "tick")
    def tick(self):
        print("tick")
        self.after(10, "tick")
machines(S, "A")
crash("A", at=25)
restart("A", at=50)
stop(75)`)
  assert.deepEqual(said(ticks), ['10 A tick', '20 A tick', '60 A tick', '70 A tick'])
})
test('all orders are tried, and the first bad one is shown', async () => {
  const program = (n) => `
class S(Node):
    def start(self):
        self.text = ""
    def on_add(self, sender):
        self.text += sender
    def go(self):
        self.send("Z", "add")
machines(S, "Z ${'ABCD'.slice(0, n).split('').join(' ')}")
${[...'ABCD'.slice(0, n)].map((c) => `at(0, "${c}", "go")`).join('\n')}
def end():
    return node("Z").text
every_order(good="${'ABCD'.slice(0, n)}")`
  for (const [n, all] of [
    [2, 2],
    [3, 6],
    [4, 24],
  ]) {
    const [tally, picture] = await play(program(n))
    assert.equal(tally.orders.total, String(all))
    assert.equal(tally.orders.rows.length, Math.min(12, all))
    assert(tally.orders.rows.filter((r) => !r.bad).length <= 1)
    assert.equal(picture.net.title, `Order number 2 of ${all}, which goes wrong`)
  }
})
test('many runs: the same seed gives the same result, and another seed another one', async () => {
  const program = `
class S(Node):
    def start(self):
        self.n = 0
    def go(self):
        self.tell("hi")
    def on_hi(self, sender):
        node("A").n += 1
machines(S, "A B C D E F")
lose(0.5)
at(0, "A", "go")
runs(400)
def end():
    return node("A").n`
  const count = async (seed) =>
    Object.fromEntries((await play(program, '', seed))[0].orders.rows.map((r) => [r.say, +r.count]))
  const one = await count(1)
  assert.deepEqual(await count(1), one)
  assert.notDeepEqual(await count(2), one)
  // Five coins: 0 to 5 arrive, most often 2 or 3, on average 2.5
  const mean = Object.entries(one).reduce((sum, [k, n]) => sum + k * n, 0) / 400
  assert(Math.abs(mean - 2.5) < 0.25, String(mean))
  assert(one[2] + one[3] > 200)
})
test('mistakes name the line of the reader’s code', async () => {
  const [e] = await play(
    'class S(Node):\n    def go(self):\n        self.send("X", "hi")\nmachines(S, "A B")\nat(0, "A", "go")',
  )
  assert.match(e.error.text, /There’s no machine called X/)
  const [f] = await play('machines(S, "A B")')
  assert.match(f.error.text, /name 'S' isn't defined/)
  assert.equal(f.error.line, 1)
  const [g] = await play(post('at(10, "A", "go", "ho")'))
  assert.match(g.error?.text ?? '', /S has no function called on_ho/)
})

test('the trace clears erased values and keeps durable state across a restart', async () => {
  const picture = await net(`
class Store(Node):
    def write(self):
        self.pending = 3
        self.temporary = 7
        self.disk["saved"] = 9
    def finish(self):
        self.pending = None
    def read(self):
        print(self.disk["saved"])
machines(Store, "A")
watch("pending temporary disk.saved")
at(1, "A", "write")
at(2, "A", "finish")
crash("A", 3)
restart("A", 4)
at(5, "A", "read")`)
  assert.deepEqual(picture.rows.find(([t]) => t === 2)[5], [['pending', 'cleared']])
  assert.deepEqual(picture.rows.find(([t]) => t === 4)[5], [['temporary', 'cleared']])
  assert.deepEqual(said(picture), ['5 A 9'])
})
