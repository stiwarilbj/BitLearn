import test from 'node:test'
import assert from 'node:assert/strict'
import { allLessons } from '../src/courses.ts'
import { empty, merge, validate, reviewAfter } from '../src/progress.ts'
import { synchronize, clientPattern } from '../src/drive.ts'
const one = {
  v: 1,
  work: { 1: { step: 1, at: 4, finished: 4, interval: 3 } },
  stars: { 1: 10 },
  last: { id: 1, at: 4 },
}
const two = {
  v: 1,
  work: { 1: { step: 0, at: 9 }, 2: { step: 0, at: 10, answer: '0' } },
  stars: { 1: -11, 2: 3 },
  last: { id: 2, at: 10 },
}
const json = (value) => JSON.parse(JSON.stringify(value))
test('merge keeps past completions, current attempts, removals and last location', () => {
  const result = merge(one, two)
  assert.equal(result.work[1].finished, 4)
  assert.equal(result.work[1].step, 0)
  assert.equal(result.stars[1], -11)
  assert.equal(result.last.id, 2)
  assert.deepEqual(json(merge(two, one)), json(result))
  assert.deepEqual(json(merge(result, result)), json(result))
  assert.equal(reviewAfter(result.work[1]), 4 + 3 * 86400000)
})
test('backup validation strips unknown data and rejects malformed entries', () => {
  assert.deepEqual(json(validate({ ...one, token: 'ignore' })), one)
  for (const bad of [
    null,
    {},
    { ...one, v: 2 },
    { ...one, stars: [] },
    { ...one, last: { id: allLessons.length + 1, at: 5 } },
    { ...one, stars: { 2: '9' } },
    ...[{ step: 0, at: 1, answer: 'NaN' }, { at: 1, step: 3 }, { step: 0, at: -1 }, null].map((w) => ({
      ...one,
      work: { 3: w },
    })),
  ])
    assert.throws(() => validate(bad))
  assert.ok(clientPattern.test('1234-abc.apps.googleusercontent.com'))
  assert.equal(clientPattern.test('not a client id'), false)
})
test('older backups load, and a reading place or draft survives a round trip', () => {
  const old = {
    v: 1,
    work: { 273: { at: 5, step: 1, answer: '1' }, 5: { at: 6, step: 0, answer: '2' } },
    stars: {},
  }
  assert.deepEqual(json(validate(old)), json(old))
  const place = { at: 9, step: 0, page: 2, draft: '01_' }
  assert.deepEqual(json(validate({ ...old, work: { 273: place } }).work[273]), place)
  // A place that makes no sense is dropped, and the rest of the lesson is kept.
  for (const bad of [
    { page: -1 },
    { page: 1.5 },
    { page: 'x' },
    { page: 99 },
    { draft: '<b>' },
    { draft: 7 },
  ])
    assert.deepEqual(json(validate({ ...old, work: { 273: { at: 9, step: 0, ...bad } } }).work[273]), {
      at: 9,
      step: 0,
    })
  const merged = merge(validate(old), validate({ ...old, work: { 273: place } }))
  assert.equal(merged.work[273].page, 2)
  assert.equal(merged.work[5].answer, '2')
})
test('two devices can create, read and update separate Drive backups without losing edits', async (t) => {
  const files = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const path = new URL(url)
    assert.equal(path.origin, 'https://www.googleapis.com')
    assert.equal(init.headers.Authorization, 'Bearer fake')
    const id = Number(path.pathname.split('/').at(-1))
    if (init.method === 'POST') {
      const [meta, work] = init.body
        .split('\r\n')
        .filter((line) => line.startsWith('{'))
        .map(JSON.parse)
      assert.deepEqual(meta.parents, ['appDataFolder'])
      files.push({ id: String(files.length), name: meta.name, work })
      return Response.json({ id: files.at(-1).id })
    }
    if (init.method === 'PATCH') {
      files[id].work = JSON.parse(init.body)
      return Response.json({ id })
    }
    if (path.searchParams.has('alt')) return Response.json(files[id].work)
    assert.equal(path.searchParams.get('spaces'), 'appDataFolder')
    return Response.json({ files: files.map(({ id, name }) => ({ id, name })) })
  })
  await synchronize('fake', one, 'a')
  const b = await synchronize('fake', two, 'b')
  const a = await synchronize('fake', one, 'a')
  assert.equal(files.length, 2)
  assert.deepEqual(json(a), json(b))
  assert.deepEqual(json(a), json(merge(one, two)))
  assert.equal(files[0].work.work[2].answer, '0')
})
test('expired access is reported without replacing the local copy', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 401 }))
  const p = empty()
  await assert.rejects(() => synchronize('expired', p, 'a'), /Session expired/)
  assert.deepEqual(p, empty())
})
