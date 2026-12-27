import test from 'node:test'
import assert from 'node:assert/strict'
import * as weave from '../src/sims/weave.ts'
import { build } from '../src/run/threads/steps.ts'
import { explore } from '../src/run/threads/orders.ts'

// The models behind the simulators of Concurrency. Wherever it’s possible, a second way has to give the same
// answer: trying every order, a formula, or the machine that runs the programs of this course.
const shuffles = (a, b) =>
  !a.length || !b.length
    ? [[...a, ...b]]
    : [
        ...shuffles(a.slice(1), b).map((x) => [a[0], ...x]),
        ...shuffles(a, b.slice(1)).map((x) => [b[0], ...x]),
      ]
const run = (text) =>
  explore(build(text))
    .outcomes.map((o) => o.text)
    .sort()

// Unit 1: who goes first?
test('two scripts with two moves make six shows, and each one has its own comment', () => {
  const all = shuffles([0, 0], [1, 1]).map((w) => w.join(''))
  assert.deepEqual([...new Set(all)].sort(), [...weave.allShows].sort())
  assert.equal(new Set(weave.allShows.map((s) => weave.thought([...s].map(Number)))).size, 6)
})
test('the wall can lose visitors, but never more than all but two', () => {
  for (const each of [1, 2, 3, 4]) {
    const ends = weave.evenings(each)
    assert.equal(ends[0], Math.min(2, each))
    assert.equal(ends.at(-1), 2 * each)
  }
  // The same thing as a real program with threads
  const program = (n) => `import threading
visitors = 0
def door():
    global visitors
    for person in range(${n}):
        visitors = visitors + 1
crew = [threading.Thread(target=door) for i in range(2)]
for person in crew:
    person.start()
for person in crew:
    person.join()
print(visitors)`
  for (const each of [1, 2, 3]) assert.deepEqual(run(program(each)).map(Number), weave.evenings(each))
  // One by one, everything is counted.
  let h = weave.hall(3)
  for (const door of [0, 1]) for (let i = 0; i < 6; i++) h = weave.count(h, door)
  assert.deepEqual([h.wall, h.inside], [6, 6])
  assert.equal(weave.count(h, 0), h)
})
test('the number of shows matches a list of all of them', () => {
  for (let a = 0; a < 6; a++)
    for (let b = 0; b < 6; b++)
      assert.equal(weave.shuffles(a, b), BigInt(shuffles(Array(a).fill('I'), Array(b).fill('M')).length))
  assert.equal(weave.shuffles(10, 10), 184756n)
  // Three people: first mix two of them, then the third with the result
  assert.equal(weave.shuffles(3, 4, 5), weave.shuffles(3, 4) * weave.shuffles(7, 5))
  assert.equal(weave.howLong(184756n, 60), '128 days')
  assert.equal(weave.howLong(1n, 60), '1 minute')
  assert.equal(weave.howLong(70n, 60), '1.2 hours')
})
test('the chance of a bad night follows from the size of the gap', () => {
  let s = 7
  const roll = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 2 ** 32
  for (const gap of [10, 100]) {
    let bad = 0
    for (let i = 0; i < 200000; i++) bad += Math.abs(roll() - roll()) < gap / 1000
    assert(Math.abs(bad / 200000 - weave.unlucky(gap)) < 0.004, gap + ': ' + bad)
  }
  assert(Math.abs(weave.allGood(0.001, 1000) - 0.999 ** 1000) < 1e-9)
})
test('two visitors only collide if both look before anyone grabs', () => {
  for (const gap of [0.5, 1, 2, 4])
    for (let at = 0; at <= 9; at += 0.25)
      assert.equal(weave.bothGet(weave.visit(3, gap), weave.visit(at, gap)), Math.abs(at - 3) < gap)
  assert.equal(weave.risk(3, 2), 0.4)
  assert.equal(weave.risk(3, 4), 0.7)
  assert.equal(weave.risk(3, 0), 0)
})
test('the fewer names two people share, the fewer orders there are', () => {
  const at = (count, person, total) => weave.rooms({ count, person, total })
  assert.deepEqual(at(false, false, false), { orders: 2n, right: 100, ends: ['4'] })
  assert.equal(at(true, true, true).orders, 705432n)
  assert.equal(at(false, false, true).right, 40)
  for (const p of [true, false]) assert.equal(at(false, p, false).right, 100)
  for (const t of [true, false]) assert(at(true, false, t).right < 60)
})
test('the map of all shows finds the same endings as the search, and every spot can be reached', () => {
  const ends = { doors: ['1', '2'], seat: ['1', '2'], coins: ['10', '11', '9'] }
  for (const k of Object.keys(weave.plays)) {
    for (const safe of [false, true]) {
      const map = weave.worlds(k, safe),
        found = [...new Set(map.spots.filter((s) => s.end).map((s) => s.text))].sort()
      assert.deepEqual(found, safe ? [k === 'doors' ? '2' : k === 'seat' ? '1' : '10'] : ends[k])
      assert.equal(
        map.spots.some((s) => s.end === 'bad'),
        !safe,
      )
      for (const i of map.spots.keys()) {
        const way = weave.wayTo(map, i)
        assert.equal(way[0], 0)
        for (let j = 1; j < way.length; j++)
          assert(map.ways.some((w) => w.from === way[j - 1] && w.to === way[j]))
      }
    }
  }
})
