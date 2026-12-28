import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import * as company from '../src/sims/company.ts'
import * as strands from '../src/sims/strands.ts'
import * as takes from '../src/sims/takes.ts'

// The models behind the simulators of the course on version control. Wherever it’s possible, a second way has
// to give the same answer: SHA-1 from Node, plain counting, or rules that are written down here once more.
const range = (n) => Array.from({ length: n }, (_, i) => i)
// Every choice of some things out of a list, and every order of all of them
const some = (list) => range(2 ** list.length).map((k) => list.filter((_, i) => (k >> i) & 1))
const orders = (list) =>
  list.length ? list.flatMap((x, i) => orders(list.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]

test('eleven finals: a file differs from its parent in one line, and from the others in more', () => {
  const n = takes.copies.length
  for (const [i, c] of takes.copies.entries()) {
    assert(c.from < i, c.name)
    if (c.from >= 0)
      assert(takes.apartOf(i, c.from) === (c.text === takes.textOf(c.from)[c.line] ? 0 : 1))
  }
  const pairs = range(n).flatMap((a) => range(a).map((b) => [b, a]))
  const kin = pairs.filter(([a, b]) => takes.kin(a, b))
  assert.equal(kin.length, n - 1)
  // All pairs of relatives together make one family, and one pair less doesn’t.
  assert.deepEqual(takes.familyOf(kin), range(n))
  for (const gone of kin) assert(takes.familyOf(kin.filter((k) => k !== gone)).length < n)
  assert.deepEqual(takes.familyOf([]), [0])
})
test('a box holds one topic, all of it, and never the note to yourself', () => {
  const keys = takes.scraps.map((s) => s.key)
  const good = [['verse', 'rhyme'], ['typo'], ['list']]
  assert.deepEqual((({ clean, mixed, leaked }) => [clean, mixed, leaked])(takes.packed(good)), [3, 0, 0])
  // One commit with any choice of the five changes
  const single = some(keys).filter((c) => c.length)
  const clean = single.filter((c) => takes.packed([c]).clean)
  assert.deepEqual(clean.map((c) => c.join()).sort(), good.map((c) => c.join()).sort())
  for (const c of single) assert.equal(takes.packed([c]).leaked, +c.includes('call'))
})
test('the names of the commits are the ones that Git calculates', () => {
  const sha = (kind, body) => {
    const b = Buffer.isBuffer(body) ? body : Buffer.from(body)
    return createHash('sha1')
      .update(Buffer.concat([Buffer.from(`${kind} ${b.length}\0`), b]))
      .digest('hex')
  }
  // The same four commits, put together by hand
  const byHand = (cards) => {
    const seen = []
    let parent = ''
    return cards.map((c, i) => {
      seen.push(c.text)
      const text = sha('blob', seen.join('\n') + '\n')
      const folder = sha(
        'tree',
        Buffer.concat([Buffer.from('100644 ferry.txt\0'), Buffer.from(text, 'hex')]),
      )
      const who = `${c.who} <${c.who.toLowerCase()}@band.example> ${1797843600 + i * 3600} +0000`
      const id = sha(
        'commit',
        `tree ${folder}\n${parent && `parent ${parent}\n`}author ${who}\ncommitter ${who}\n\n${c.say}\n`,
      )
      parent = id
      return { text, folder, id, short: id.slice(0, 7) }
    })
  }
  assert.deepEqual(takes.names, byHand(takes.plot))
  // Every change also reaches all that come later, and none before it.
  for (const i of range(4))
    for (const field of ['who', 'say', 'text']) {
      const cards = takes.plot.map((c, k) => (k === i ? { ...c, [field]: c[field] + 'x' } : c))
      assert.equal(takes.renamed(cards), 4 - i, field + ' of ' + i)
      const now = takes.chain(cards)
      assert.deepEqual(now, byHand(cards))
      // Only a new text gives the page and the folder a new name.
      assert.equal(now[i].folder !== takes.names[i].folder, field === 'text')
    }
  assert.equal(takes.renamed(takes.plot), 0)
})
test('the last writer of a line, compared with a list made by hand', () => {
  const last = takes.evening.list.length - 1
  // Title, first line, second, the added one, lights, bay, ending. The seventh commit indented everything.
  assert.deepEqual(takes.touched(last, true), [8, 6, 6, 6, 6, 6, 7])
  assert.deepEqual(takes.touched(last, false), [8, 1, 4, 3, 5, 0, 7])
  const words = takes.trail(last, 4, false).map((t) => t.text.trim())
  assert.deepEqual(words, ['So I count the lights', 'So I count the lamps', 'So I count the stars'])
  // Every line leads back to where it began.
  for (const at of range(last + 1))
    for (const line of takes.evening.list[at].lines.keys())
      for (const spaces of [true, false]) {
        const t = takes.trail(at, line, spaces)
        assert(t.length && t.every((x, i) => !i || x.at < t[i - 1].at), `${at}, ${line}`)
      }
})
test('undoing: one command fits each evening', () => {
  const fits = Object.keys(takes.mishaps).map((m) =>
    Object.keys(takes.undos).filter((u) => takes.undone(m, u).fixed),
  )
  assert.deepEqual(fits, [['restore'], ['amend'], ['revert']])
  for (const m of Object.keys(takes.mishaps)) assert(!takes.undone(m).fixed)
})
test('what comes back after the wrong command', () => {
  for (const every of range(12).map((i) => i + 1))
    for (const push of ['never', 'evening', 'always'])
      for (const day of [0, 29, 30, 60]) {
        const r = takes.rescue(every, push, day)
        // Hour by hour: which commits exist, and who still has them
        const hours = range(23)
          .map((h) => h + 1)
          .filter((h) => h % every === 0)
        const kept = hours.filter(
          (h) => day < 30 || push === 'always' || (push === 'evening' && h <= 16),
        )
        assert.equal(r.lost, 23 - Math.max(0, ...kept), `${every} ${push} ${day}`)
      }
  // The interview: every four hours, 50 days later, at most three hours lost
  assert.equal(takes.rescue(4, 'always', 50).lost, 3)
  assert.equal(takes.rescue(4, 'evening', 50).lost, 7)
  assert.equal(takes.rescue(4, 'never', 50).lost, 23)
})
test('notes on a history: ahead, behind and left behind', () => {
  const now = (...s) => {
    const { ahead, behind, ghosts, detached, bad } = strands.wander(s)
    return [ahead, behind, ghosts, detached, bad]
  }
  assert.deepEqual(now('branch'), [0, 0, 0, false, false])
  assert.deepEqual(now('branch', 'loud', 'commit', 'commit'), [2, 0, 0, false, false])
  assert.deepEqual(now('branch', 'commit', 'loud', 'commit', 'commit'), [2, 1, 0, false, false])
  assert.deepEqual(now('loose', 'commit'), [0, 0, 0, true, false])
  assert.deepEqual(now('loose', 'commit', 'main'), [0, 0, 1, false, false])
  assert.equal(now('loud')[4], true)
  assert.equal(now('branch', 'branch')[4], true)
})
test('the meeting point is the closest commit that both have', () => {
  const { knots } = strands.web
  const reach = (n) => {
    const all = new Set([n])
    for (let more = true; more;) {
      more = false
      for (const k of knots)
        if (all.has(k.at))
          for (const f of k.from)
            if (!all.has(f)) {
              all.add(f)
              more = true
            }
    }
    return all
  }
  const ends = [8, 9, 7, 5, 2]
  for (const into of ends)
    for (const from of ends) {
      const { at, outcome, ours, theirs } = strands.meet({ into, from })
      const [a, b] = [reach(into), reach(from)]
      const both = [...a].filter((x) => b.has(x))
      // Everything that both have is also behind the meeting point.
      assert(both.every((x) => reach(at).has(x)) && both.includes(at), `${into} and ${from}`)
      assert.equal(ours.length, [...a].filter((x) => !b.has(x)).length)
      assert.equal(theirs.length, [...b].filter((x) => !a.has(x)).length)
      assert.equal(
        outcome,
        b.size === both.length ? 'done' : a.size === both.length ? 'forward' : 'both',
      )
    }
})
test('three texts and one song', () => {
  const { chorus, hers, his, united } = strands
  assert.equal(united(chorus, chorus).clashes, 0)
  for (const x of [hers, his]) {
    // Only one side has changed something, so there’s nothing to decide.
    assert.equal(united(x, chorus).clashes, 0)
    assert.deepEqual(
      united(chorus, x).rows.map((r) => r.text),
      x.split('\n'),
    )
    // Both have done the same.
    assert.equal(united(x, x).clashes, 0)
  }
  assert.equal(united(hers, his).clashes, 1)
  assert.deepEqual([united(hers, his).tilda, united(hers, his).kofi], [2, 2])
})
test('merge or rebase on a branch that Kofi already has', () => {
  const now = (way, how) => {
    const { twins, knots, bass } = strands.replay(way, how)
    return [twins, knots, bass]
  }
  // A merge leaves the old names alone. Kofi’s own commit needs a second knot, or moves to the end.
  assert.deepEqual(now('merge', 'pull'), [0, 2, true])
  assert.deepEqual(now('merge', 'reset'), [0, 1, false])
  // After a rebase, a normal pull brings both commits in a second time.
  assert.deepEqual(now('rebase', 'pull'), [2, 1, true])
  assert.deepEqual(now('rebase', 'rebase'), [0, 0, true])
  assert.deepEqual(now('rebase', 'reset'), [0, 0, false])
})
test('a tidied branch has the same songs in it', () => {
  const { plan, tidied, messy } = strands
  assert.deepEqual([tidied(plan()).same, tidied(plan()).now.length], [1, 9])
  // Words to words, list to list, and the test goes.
  const act = (keys, first) => keys.map((key, i) => ({ key, act: i || !first ? 'fixup' : 'pick' }))
  const good = tidied([
    ...act([0, 1, 3, 4, 8], true),
    ...act([2, 5], true),
    { key: 6, act: 'drop' },
    { key: 7, act: 'drop' },
  ])
  assert.deepEqual([good.same, good.now.length, good.mixed], [1, 2, 0])
  assert.deepEqual(
    good.now.map((c) => c.say),
    ['Second verse', 'New set list'],
  )
  // Without the last commit, the text isn’t the same anymore.
  const short = tidied(plan().map((t) => (t.key === 8 ? { ...t, act: 'drop' } : t)))
  assert.deepEqual([short.same, short.missing], [0, ['ferry.txt']])
  assert(tidied(plan().with(0, { key: 0, act: 'fixup' })).stopped)
  assert.equal(messy.length, 9)
})
test('what the printer gets, for every choice of corrections', () => {
  for (const picks of some([1, 3])) {
    const { fixed, strange, clash } = strands.printed('tag', picks)
    assert.deepEqual([fixed, strange, clash], [picks.length, 0, 0], picks.join())
  }
  // From the newest state, everything that isn’t finished comes along.
  const all = strands.printed('main', [])
  assert.deepEqual([all.fixed, all.strange], [2, 3])
  for (const extra of [0, 2, 4]) {
    const r = strands.printed('tag', [1, 3, extra])
    assert(r.strange + r.clash > 0, String(extra))
  }
})
test('three copies: every way of up to five steps follows the same few rules', () => {
  // The same story with plain sets: who has whose ideas?
  const story = (steps) => {
    let n = 0,
      refused = 0
    const has = { tilda: [], kofi: [], hub: [] },
      photo = { tilda: [], kofi: [] }
    const inside = (a, b) => a.every((x) => b.includes(x))
    for (const { who, what } of steps) {
      if (what === 'commit') has[who] = [...has[who], who + ++n]
      if (what === 'push') {
        if (!inside(has.hub, has[who])) refused++
        else has.hub = photo[who] = has[who]
      }
      if (what === 'fetch' || what === 'pull') photo[who] = has.hub
      if (what === 'pull' && !inside(has.hub, has[who]))
        // A merge is a commit of its own if both sides have something new.
        has[who] = inside(has[who], has.hub)
          ? has.hub
          : [...new Set([...has[who], ...has.hub, 'merge' + ++n])]
    }
    const writers = new Set(has.hub.map((x) => x.replace(/\d+/, '')).filter((x) => x !== 'merge'))
    const alike = ['tilda', 'kofi'].every((w) => inside(has[w], has.hub) && inside(has.hub, has[w]))
    return { same: +alike, both: +(writers.size > 1), refused }
  }
  const steps = ['tilda', 'kofi'].flatMap((who) =>
    ['commit', 'push', 'pull'].map((what) => ({ who, what })),
  )
  const check = (list) => {
    const { same, both, refused } = company.copies(list)
    assert.deepEqual({ same, both, refused }, story(list), list.map((s) => s.who + ' ' + s.what).join())
  }
  for (const a of steps) for (const b of steps) for (const c of steps) check([a, b, c])
  // The way from the lesson, and all the longer ways that begin like it
  const [tc, tp, tl, kc, kp, kl] = steps
  const way = [tc, kc, tp, kp, kl, kp, tl]
  for (const n of range(way.length)) check(way.slice(0, n + 1))
  for (const a of steps) for (const b of steps) check([tc, kc, tp, a, b])
  const end = company.copies(way)
  assert.deepEqual([end.same, end.both, end.refused], [1, 1, 1])
  // Fetching never changes the songs on the desk.
  const fetched = company.copies([tc, tp, { who: 'kofi', what: 'fetch' }]).places[2]
  assert.deepEqual(
    fetched.rows.map((r) => [r.say, r.tips.map((t) => t.name).join()]),
    [
      ['Tilda’s idea', 'origin/main'],
      ['First songs', 'HEAD,main'],
    ],
  )
})
test('requests: all 128 ways to cut a week', () => {
  const lines = company.pieces.map((p) => p.lines)
  let good = []
  for (const cuts of some(range(7))) {
    const r = company.cutUp(cuts)
    assert.equal(r.chunks.length, cuts.length + 1)
    assert.equal(
      r.chunks.reduce((n, c) => n + c.lines, 0),
      lines.reduce((a, b) => a + b, 0),
    )
    // Four minutes for every topic of each request, and one for ten lines
    let from = 0
    const minutes = [...cuts, 7].map((end) => {
      const part = company.pieces.slice(from, end + 1)
      from = end + 1
      return 4 * new Set(part.map((p) => p.topic)).size + part.reduce((n, p) => n + p.lines, 0) / 10
    })
    assert.deepEqual(
      r.chunks.map((c) => +c.minutes.toFixed(6)),
      minutes.map((m) => +m.toFixed(6)),
    )
    // No break is longer than twenty minutes.
    for (const slot of new Set(r.chunks.map((c) => c.slot))) {
      const sum = r.chunks.filter((c) => c.slot === slot).reduce((n, c) => n + c.minutes, 0)
      assert(slot === 99 || sum <= 20 + 1e-9, cuts.join())
    }
    if (r.longest <= 10 && r.breaks <= 3 && !r.mixed) good.push(cuts.join())
  }
  // The interview asks for one of these.
  assert(good.includes('0,2,3,4,6'), good.join(' '))
  assert(good.length < 6, good.join(' '))
})
test('three buttons, three histories', () => {
  const now = (a, b) => {
    const { knots, noise, steps, commits, ready } = company.agreed(a, b)
    return { knots, noise, steps, commits, ready }
  }
  assert.deepEqual(now(), { knots: 0, noise: 0, steps: 0, commits: 0, ready: false })
  // One request has three commits, two of them only noise. The other one has two.
  const adds = { merge: [1, 2, 4], squash: [0, 0, 1], rebase: [0, 2, 3] }
  const drums = { merge: [1, 2, 3], squash: [0, 0, 1], rebase: [0, 2, 2] }
  for (const [a, [k, n, c]] of Object.entries(adds))
    for (const [b, [k2, s, c2]] of Object.entries(drums))
      assert.deepEqual(now(a, b), { knots: k + k2, noise: n, steps: s, commits: c + c2, ready: true })
})
test('the last rule that fits decides, in every order of the lines', () => {
  const lines = company.firstRules.split('\n')
  assert.equal(company.owned(company.firstRules).right, 2)
  const best = orders(lines).map((o) => [company.owned(o.join('\n')).right, o])
  // The general rule has to come first, and the special one last.
  const top = best.filter(([n]) => n === Math.max(...best.map(([m]) => m)))
  assert.deepEqual(
    top.map(([, o]) => o),
    [[lines[2], lines[1], lines[0]]],
  )
  assert.equal(top[0][0], 5)
  assert.equal(company.owned(top[0][1].join('\n') + '\n.github/  @tilda').right, 6)
  assert.deepEqual(company.owned('* @somebody').strangers.length, company.files.length)
  assert.equal(company.owned('').right, 0)
  assert.equal(company.owned('* @kofi @tilda').right, 0)
})
test('a key is out: in every order, only a new key stops the clock', () => {
  const all = Object.keys(company.deeds)
  for (const picked of some(all))
    for (const order of orders(picked)) {
      const r = company.leaked(order)
      let t = 5
      let off
      for (const d of order) {
        t += company.deeds[d].minutes
        if (d === 'rotate') off = t
      }
      assert.equal(r.usable, off, order.join())
      assert.equal(r.now, t)
      // The stranger keeps it, whatever happens.
      assert(r.places.at(-1).there)
      assert.equal(r.places[1].there, !order.includes('rewrite'))
    }
  assert.equal(company.leaked(['rotate', 'rewrite']).usable, 13)
  assert.equal(company.leaked(['remove', 'rotate']).usable, 15)
})
test('one line that makes three people happy', () => {
  const now = (s) => {
    const { tilda, kofi, june, count } = company.heard(s)
    return [tilda, kofi, june, count]
  }
  assert.deepEqual(now(company.start), [1, 0, 1, 4])
  assert.deepEqual(now('I missed it, twice'), [1, 1, 1, 4])
  assert.deepEqual(now('I missed it, and then I missed it again'), [1, 1, 0, 9])
  assert.deepEqual(now(''), [0, 0, 0, 0])
  assert.deepEqual(now('The ferry left'), [0, 0, 1, 3])
})
