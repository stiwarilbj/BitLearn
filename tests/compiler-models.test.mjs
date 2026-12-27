import test from 'node:test'
import assert from 'node:assert/strict'
import * as light from '../src/sims/light.ts'
import * as spell from '../src/sims/spelling.ts'
import * as say from '../src/sims/sentences.ts'
import * as down from '../src/sims/top.ts'
import * as up from '../src/sims/bottom.ts'
import * as mean from '../src/sims/meaning.ts'
import * as kind from '../src/sims/kinds.ts'
import * as draft from '../src/sims/drafts.ts'
import * as know from '../src/sims/know.ts'
import * as less from '../src/sims/less.ts'
import * as fast from '../src/sims/hurry.ts'
import * as cups from '../src/sims/cups.ts'
import * as heap from '../src/sims/heap.ts'
import * as proof from '../src/sims/proof.ts'
import { above, flow, live, plain } from '../src/run/minnow/flow.ts'
import { compile } from '../src/run/minnow/index.ts'
import { listing, place, readCode, runCode, select } from '../src/run/minnow/machine.ts'

// The models behind the simulators of Compiler Design. Wherever there’s a second way to get the answer, such
// as JavaScript’s own patterns and sums, or simply trying everything, both have to agree.
function dice(seed) {
  let s = seed
  const next = () => {
    s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0
    return ((s ^ (s >>> 14)) >>> 0) / 2 ** 32
  }
  return { below: (n) => Math.floor(next() * n), pick: (list) => list[Math.floor(next() * list.length)] }
}
const sums = (seed, signs = '+-*', brackets = true) => {
  const r = dice(seed)
  const sum = (deep) => {
    const k = r.below(deep > 2 ? 1 : 3)
    if (!k) return String(1 + r.below(9))
    const text = `${sum(deep + 1)} ${r.pick([...signs])} ${sum(deep + 1)}`
    return brackets && r.below(2) ? `( ${text} )` : text
  }
  return `${sum(0)} ${r.pick([...signs])} ${sum(1)}`
}
// Only for sums that this file has written itself
const js = (text) => Function(`return ${text}`)()
const orders = (list) =>
  list.length < 2
    ? [list]
    : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((o) => [x, ...o]))
// Every text of up to `most` pieces
const words = (pieces, most) => {
  let last = ['']
  const all = ['']
  for (let i = 0; i < most; i++) all.push(...(last = last.flatMap((t) => [...pieces].map((p) => t + p))))
  return all
}

// Unit 1: what a compiler does
test('translating pays off only if a program runs often enough', () => {
  for (const job of Object.keys(light.jobs)) {
    const once = light.twoWays(job, 1, 1)
    assert(once.quick * 3 < once.aloud, job)
    const from = Math.ceil(once.once / (once.aloud - once.quick))
    const [before, after] = [from - 1, from].map((n) => light.twoWays(job, n, 1))
    assert(before.write >= before.read && after.write <= after.read, job + ' ' + from)
  }
})
test('the same light can be written in fewer steps, and one wrong turn is noticed', () => {
  const right = light.sameLight(light.first)
  assert(right.rows.every((r) => r.same))
  const short = light.sameLight('if turns > 0 { show(turns * 2) } else { show(0) }')
  const steps = (x) => x.rows.at(-1).steps
  assert(short.rows.every((r) => r.same) && steps(short) < steps(right) / 5)
  assert(light.sameLight('show(turns * 2)').rows.some((r) => !r.same))
  assert.match(light.sameLight('show(tuns)').error.say, /turns/)
})
test('with a draft in the middle, parts are added and not multiplied', () => {
  for (let l = 1; l <= 6; l++)
    for (let m = 1; m <= 6; m++) {
      const x = light.middle(l, m, 0)
      assert.deepEqual([x.pairs, x.parts], [l * m, l + m + 1])
    }
  assert(light.middle(1, 1, 0).shared > light.middle(1, 1, 0).direct)
  assert(light.middle(4, 4, 0).shared < light.middle(4, 4, 0).direct / 2)
})
test('a compiler that translates itself comes out the same from the second round on', () => {
  const one = light.build('plain', light.byHand, 1),
    two = light.build('plain', one, 2),
    three = light.build('plain', two, 3)
  assert(!light.alike(one, two) && light.alike(two, three))
  assert.equal(typeof light.build('fancy', light.byHand, 1), 'string')
  assert.equal(typeof light.build('fancy', one, 2), 'object')
})
test('the pocket compiler calculates like JavaScript, as long as all wheels are in', () => {
  let wrong = 0
  for (let i = 1; i <= 200; i++) {
    const text = sums(i)
    assert.equal(light.pocket(text, []).result, js(text), text)
    if (light.pocket(text, ['strength']).result !== js(text)) wrong++
  }
  assert(wrong > 40)
})

// Unit 2: words
test('patterns agree with the ones in JavaScript, whichever way they’re read', () => {
  const r = dice(7)
  const make = (deep) => {
    const k = r.below(deep > 2 ? 1 : 6)
    if (k < 2) return r.pick(['a', 'b', 'c'])
    if (k === 2) return make(deep + 1) + make(deep + 1)
    return k === 3
      ? `(${make(deep + 1)}|${make(deep + 1)})`
      : `(${make(deep + 1)})${r.pick(['*', '+', '?'])}`
  }
  const texts = words('abc', 4)
  for (let i = 0; i < 60; i++) {
    const text = make(0) + make(1),
      p = spell.pattern(text),
      want = new RegExp(`^(?:${text})$`)
    assert.equal(typeof p, 'object', text)
    const m = spell.chart(p),
      { rows, ends } = spell.single(m, ['a', 'b', 'c'])
    for (const t of texts) {
      assert.equal(spell.fits(p, t), want.test(t), `${text} with “${t}”`)
      // The map where every letter leads to one place knows the same texts.
      const end = [...t].reduce((at, c) => rows[at]['abc'.indexOf(c)], 0)
      assert.equal(ends[end], want.test(t), `${text} with “${t}”, one place at a time`)
    }
    // Two circles are different only if there’s a text that ends well in one of them.
    for (let a = 0; a < Math.min(4, rows.length); a++)
      for (let b = 0; b < a; b++) {
        const t = spell.telling(rows, ends, ['a', 'b', 'c'], a, b)
        const run = (at) => ends[[...(t ?? '')].reduce((x, c) => rows[x]['abc'.indexOf(c)], at)]
        if (t !== undefined) assert.notEqual(run(a), run(b))
        else
          for (const w of words('abc', 3)) {
            const go = (at) => ends[[...w].reduce((x, c) => rows[x]['abc'.indexOf(c)], at)]
            assert.equal(go(a), go(b))
          }
      }
  }
})
test('trying one road after another explodes, and being everywhere at once doesn’t', () => {
  const m = spell.chart(spell.pattern('(a|aa)*b'))
  const tries = [8, 12, 16].map((n) => spell.tries(m, 'a'.repeat(n)).n)
  assert(tries[1] > tries[0] * 6 && tries[2] > tries[1] * 6, String(tries))
  const places = (n) => spell.crowd(m, 'a'.repeat(n)).reduce((s, c) => s + c.length, 0)
  assert(places(16) < places(8) * 2.2)
})
test('the longest word wins, and only then the order of the rules', () => {
  const read = (order, longest) =>
    spell
      .munch(spell.munchText, order, longest)
      .flatMap((w) => (w.rule && w.rule.key !== 'space' ? w.rule.key : []))
      .join(' ')
  const seen = orders(spell.rules).map((o) => [read(o, true), read(o, false)])
  const right = new Set(seen.map(([a]) => a))
  assert(right.size === 2, [...right].join(' / '))
  assert(seen.some(([a, b]) => a !== b))
  assert.deepEqual(spell.cutUp('a<=b==c-1', spell.rightCuts('a<=b==c-1')), [
    'a', '<=', 'b', '==', 'c', '-', '1',
  ]) // prettier-ignore
})
test('spaces turn into brackets that always close', () => {
  const read = (text) =>
    spell
      .indents(text)
      .marks.map((m) => m.text)
      .join('')
  assert.equal(read('a\n  b\n    c\nd'), 'a{b{c}}d')
  assert.equal(read('a\n  b\n    c'), 'a{b{c}}')
  assert.equal(spell.indents('a\n    b\n  c').wrong, 3)
  assert.equal(spell.indents('a\n  b\n    c\nd').atOnce, 2)
})

// Unit 3: sentences
test('a sum without levels has as many trees as there are ways to set its brackets', () => {
  const flat = say.book('e → e + e | number')
  const trees = [1, 2, 3, 4, 5, 6].map(
    (n) =>
      say.forest(
        flat,
        say.cut(
          Array(n + 1)
            .fill('1')
            .join(' + '),
        ),
        1000,
      ).length,
  )
  assert.deepEqual(trees, [1, 2, 5, 14, 42, 132])
})
test('levels in the rules give the tree that JavaScript has in mind', () => {
  for (let i = 1; i <= 150; i++) {
    const text = sums(i, '+*')
    const trees = say.forest(say.sumRules, say.cut(text))
    assert.equal(trees.length, 1, text)
    assert.equal(say.value(say.lean(trees[0])), js(text), text)
    for (const side of ['left', 'right']) {
      const { steps } = say.derive(trees[0], say.sumRules, side)
      assert.equal(
        steps
          .at(-1)
          .line.map((w) => w.text)
          .join(' '),
        text,
        side,
      )
    }
  }
})
test('strength and side decide the tree, just as they do in JavaScript', () => {
  const hold = {
    '+': { level: 1, side: 'left' },
    '-': { level: 1, side: 'left' },
    '*': { level: 2, side: 'left' },
    '^': { level: 3, side: 'right' },
  }
  for (let i = 1; i <= 150; i++) {
    const text = sums(i, '+-*', false)
    assert.equal(say.value(say.grow(text, hold)), js(text), text)
  }
  assert.equal(say.value(say.grow('2 ^ 3 ^ 2', hold)), 2 ** (3 ** 2))
})
test('a map with a fixed number of circles loses count, and a pile doesn’t', () => {
  for (const text of words('()', 8)) {
    let t = text
    while (t.includes('()')) t = t.replace('()', '')
    const b = say.balance(text, 3)
    assert.equal(b.pileSays, t === '', text)
    if (say.balance(text, 8).mapSays !== b.pileSays) assert.fail(text)
  }
  assert(!say.balance('(((())))', 3).mapSays && say.balance('(((())))', 3).pileSays)
  assert(!say.balance('([)]', 9).pileSays)
})

// Unit 4: from the top
test('a function for each rule reads sums as JavaScript does', () => {
  let read = 0
  for (let i = 1; i <= 200; i++) {
    const text = sums(i, '+-*')
    const d = (() => {
      try {
        return down.descend(text)
      } catch {
        return {}
      }
    })()
    if (!d.tree) continue
    read++
    assert.equal(down.result(d.tree), js(text), text)
  }
  assert(read > 80, String(read))
  assert(down.descend('( 2').error && down.descend('2 +').error)
})
test('the table takes exactly the sentences that have a tree', () => {
  const r = say.book('sum → part more\nmore → + part more | - part more |\npart → number | ( sum )')
  assert.equal(down.clashes(down.tableOf(r)), 0)
  assert(down.clashes(down.tableOf(say.sumRules)) > 0)
  let yes = 0
  for (const t of words(['2 ', '+ ', '( ', ') '], 6)) {
    if (!t) continue
    const last = down.lookup(r, t).steps.at(-1),
      tree = say.forest(r, say.cut(t), 2).length > 0
    assert.equal(!!last.done, tree, t)
    if (tree) yes++
  }
  assert(yes > 5)
})
test('the harder pull wins, so the numbers decide the tree', () => {
  for (let i = 1; i <= 150; i++) {
    const text = sums(i, '+-*', false)
    assert.equal(down.result(down.tug(text, down.pulls).tree), js(text), text)
  }
})
test('without notes, each bracket multiplies the work, and with notes it adds some', () => {
  const r = say.book(
    down.tryBook.replace('number | name | name ( sum )', 'number | name ( sum ) | name'),
  )
  const work = (n, notes) => down.attempt(r, '('.repeat(n) + '2' + ')'.repeat(n), notes)
  for (const n of [1, 2, 3, 4]) assert(work(n, false).fits && work(n, true).fits)
  assert(work(4, false).tries > 3 * work(3, false).tries)
  const step = [2, 3, 4, 5].map((n) => work(n, true).tries - work(n - 1, true).tries)
  assert.equal(new Set(step).size, 1, 'the same amount for each further bracket')
})
test('a rule that starts with itself never reaches a word', () => {
  assert.equal(down.dive(say.book(down.chainBook)).word, '')
  assert.notEqual(down.dive(say.book('line → value + line | value\nvalue → number | name')).word, '')
})

// Unit 5: from the bottom
test('taking and folding accepts exactly the sentences that have a tree', () => {
  const alphabet = { levels: ['2 ', '+ ', '* '], star: ['* ', 'x ', '= '], plain: ['( ', 'x ', ') '], twins: ['a ', 'b ', 'x ', 'c ', 'd '] } // prettier-ignore
  for (const [key, list] of Object.entries(alphabet)) {
    const r = up.bookOf(key),
      g = up.grids(r, 'LR(1)')
    assert.equal(up.clashes(g).length, 0, key)
    let yes = 0
    for (const t of words(list, key === 'twins' ? 3 : 5)) {
      if (!t) continue
      const tree = say.forest(r, say.cut(t), 2).length > 0
      assert.equal(!!up.drive(r, g, t).steps.at(-1).done, tree, key + ': ' + t)
      if (tree) yes++
    }
    assert(yes > 2, key)
  }
})
test('each way to decide manages everything that the one before it does', () => {
  const list = up.quarrels.map((q) =>
    up.hows.map((h) => up.clashes(up.grids(up.bookOf(q.key), h)).length),
  )
  for (const row of list) for (let i = 1; i < 4; i++) assert(row[i] <= row[i - 1])
  // Each step is needed by one of the languages, and the last language is simply ambiguous.
  for (const i of [1, 2, 3])
    assert(
      list.some((row) => row[i] === 0 && row[i - 1] > 0),
      up.hows[i],
    )
  assert(list[up.quarrels.findIndex((q) => q.key === 'flat')].every((n) => n > 0))
  // The numbers of circles that textbooks give for “assignments in C”: 10 for LALR and 14 for LR(1)
  const star = up.bookOf('star')
  assert.deepEqual(
    ['LALR', 'LR(1)'].map((h) => up.grids(star, h).all.length),
    [10, 14],
  )
})
test('with a level for each sign, even rules without levels give the right tree', () => {
  const r = up.bookOf('flat'),
    g = up.grids(r, 'LR(1)'),
    settle = { '+': { level: 1, side: 'left' }, '*': { level: 2, side: 'left' } }
  const lean = (k) => (k.kids.length === 1 ? lean(k.kids[0]) : k.kids.length ? { name: k.kids[1].name, kids: [lean(k.kids[0]), lean(k.kids[2])] } : k) // prettier-ignore
  for (let i = 1; i <= 80; i++) {
    const text = sums(i, '+*', false)
    assert.equal(down.result(lean(up.drive(r, g, text, settle).tree)), js(text), text)
  }
})
test('going on at the next line finds every mistake in the sick programs, without noise', () => {
  const all = [false, true].flatMap((insert) =>
    ['stop', 'next', 'line'].flatMap((then) => [false, true].map((quiet) => ({ insert, then, quiet }))),
  )
  const good = all.filter((h) => up.judge(h).every((p) => p.found === p.of && !p.noise))
  assert(good.length >= 1 && good.length < all.length / 2, String(good.length))
  for (const p of up.judge({ then: 'stop', insert: false, quiet: true })) assert.equal(p.got.length, 1)
})
test('after a small change, most of the tree is taken over', () => {
  const same = up.again(up.longText, up.longText)
  assert(same.lost === 0 && same.read === 0)
  const one = up.again(up.longText, up.longText.replace('flash(9)', 'flash(8)'))
  assert(one.lost <= 3 && one.read <= 3 && one.old > 30)
  assert(up.oneKey('fog', 'fig') && up.oneKey('fog', 'frog') && !up.oneKey('fog', 'cat'))
})

// Unit 6: trees and names
test('the walk that ends at the top leaves an order in which a pile can calculate', () => {
  for (let i = 1; i <= 80; i++) {
    const text = sums(i),
      tree = mean.numbered(text)
    if (!tree) continue
    const pile = []
    for (const k of mean.tour(tree, 'last')) {
      if (!k.kids.length) pile.push(+k.name)
      else {
        const [a, b] = pile.splice(-2)
        pile.push(k.name === '+' ? a + b : k.name === '-' ? a - b : a * b)
      }
    }
    assert.deepEqual(pile, [js(text)], text)
    // The thrifty order needs as few cups as the best one of all orders.
    const best = mean.cups(tree, mean.thrifty(tree))
    assert(best.done && best.held.get(tree.id) === js(text))
    assert.equal(best.most, mean.need(tree), text)
    const parts = mean.whole(tree).map((k) => k.id)
    if (parts.length > 7) continue
    let least = Infinity
    const go = (taps) => {
      const { held, most, done } = mean.cups(tree, taps)
      if (most >= least) return
      if (done) least = most
      else for (const k of mean.whole(tree)) if (mean.ready(k, held, taps)) go([...taps, k.id])
    }
    go([])
    assert.equal(least, best.most, text)
  }
})
test('one slip of the fingers is one step, also if two letters swap places', () => {
  const near = (a, b) => mean.between(a, b, true)
  assert.deepEqual([near('totla', 'total'), mean.between('totla', 'total', false)], [1, 2])
  for (const w of mean.known) {
    assert.equal(near(w, w), 0)
    for (let i = 0; i < w.length; i++) assert.equal(near(w.slice(0, i) + w.slice(i + 1), w), 1)
    for (const v of mean.known) assert.equal(near(v, w), near(w, v))
  }
  const all = [1, 2, 3, 4, 5].flatMap((limit) =>
    [false, true].flatMap((swaps) => [false, true].map((long) => ({ limit, swaps, long }))),
  )
  assert(all.some((n) => mean.marks(n).every((m) => m.ok)))
})
test('functions of a loop share one variable, or each has its own', () => {
  const says = (one, what, later = 0) => mean.pack({ one, what }, 3, later).says
  assert.deepEqual(says(true, 'variable'), [3, 3, 3])
  assert.deepEqual(says(false, 'variable'), [0, 1, 2])
  assert.deepEqual(says(false, 'variable', 5), [5, 6, 7])
  assert.deepEqual(says(false, 'value', 5), [0, 1, 2])
  // JavaScript itself has both kinds.
  const made = Function('const f = []; for (var i = 0; i < 3; i++) f.push(() => i); return f')()
  assert.deepEqual(
    made.map((f) => f()),
    says(true, 'variable'),
  )
})
test('two functions that call each other need a note or a second pass', () => {
  const names = Object.keys(mean.crew)
  for (const o of orders(names)) assert(mean.calls(o, [], 1).some((c) => !c.ok))
  assert(mean.calls(names, [], 2).every((c) => c.ok))
  assert(orders(names).some((o) => mean.calls(o, ['ping'], 1).every((c) => c.ok)))
})

// Unit 7: types
test('a function gets its type from what it does with its input', () => {
  const type = (text) => {
    const s = kind.solveAll(text)
    return s.end ?? kind.neat(s.top)
  }
  assert.equal(type('x => x'), 'a → a')
  assert.equal(type('x => x + 1'), 'int → int')
  assert.equal(type('f => x => f(f(x))'), '(a → a) → a → a')
  assert.equal(type('f => g => x => f(g(x))'), '(a → b) → (c → a) → c → b')
  assert.equal(type('f => f(f)'), 'endless')
  assert.equal(type('(x => x + 1)(true)'), 'clash')
})
test('whoever passes the types never adds a truth or calls a number', () => {
  const r = dice(5)
  const make = (names, deep) => {
    const k = r.below(deep > 3 ? 3 : 8)
    if (k === 0 || (k === 1 && !names.length)) return String(r.below(9))
    if (k === 1) return r.pick(names)
    if (k === 2) return r.pick(names.length ? names : ['true'])
    if (k < 5) {
      const n = 'xyzuvw'[names.length % 6]
      return `(${n} => ${make([...names, n], deep + 1)})`
    }
    return k < 7
      ? `${make(names, deep + 1)}(${make(names, deep + 1)})`
      : `(${make(names, deep + 1)} + ${make(names, deep + 1)})`
  }
  let good = 0
  for (let i = 0; i < 3000; i++) {
    const text = make([], 0),
      s = kind.solveAll(text)
    if (typeof s === 'string' || s.end || s.eqs.length) continue
    good++
    const is = typeof js(text),
      want = { int: 'number', bool: 'boolean', fn: 'function' }[s.top.k]
    if (want) assert.equal(is, want, text)
  }
  assert(good > 200, String(good))
})
test('a list for reading may be more special, and a list for writing may not', () => {
  for (const want of kind.beasts)
    for (const have of kind.beasts) {
      const safe = Object.fromEntries(kind.crates.map((c) => [c.key, kind.fit(c.key, want, have).safe]))
      assert.equal(safe.read, kind.isA(have, want))
      assert.equal(safe.take, kind.isA(want, have))
      assert.equal(safe.write, want === have)
      // Java lets some lists through that break while the program runs.
      const java = kind.fit('write', want, have, true)
      assert.equal(java.crash, want !== have && kind.isA(have, want))
    }
})
test('one set of rules lets all good programs in and no bad one', () => {
  assert(kind.verdicts(kind.wise).every((v) => v.ok))
  assert(kind.verdicts(kind.loose).filter((v) => !v.ok).length === 6)
  // Each rule of the wise ones is needed.
  for (const key of Object.keys(kind.wise))
    assert(
      kind.verdicts({ ...kind.wise, [key]: 'any' }).some((v) => !v.ok),
      key,
    )
})
test('a question makes sure that something is there', () => {
  const safe = kind.narrow('let boat = radio()\nif boat != nothing {\n  flash(boat)\n}')
  assert(!safe.troubles.length && safe.rows.every((r) => !r.error))
  const bold = kind.narrow('let boat = radio()\nflash(boat)')
  assert(bold.troubles.length === 1 && bold.rows.some((r) => r.error))
})
test('a mistake that waits for thick fog is found before the first night', () => {
  const two = kind.nights(kind.nightText, 2),
    all = kind.nights(kind.nightText, 10)
  assert(two.before && two.rows.every((r) => !r.strict.error))
  assert(all.rows.some((r) => r.strict.error))
})

// Unit 8: the draft
const some = (n, spices = proof.spices) =>
  Array.from({ length: n }, (_, i) => proof.invent(i, spices, 9))
const first = (m) => m.find((f) => f.name === 'main') ?? m.at(-1)
test('three names per line give the same number as the whole sum', () => {
  const { fog, gap, turns, boats } = draft.things
  for (let i = 1; i <= 120; i++) {
    const names = ['fog', 'gap', 'turns', 'boats'],
      r = dice(i),
      text = sums(i).replace(/\d/g, (d) => (r.below(2) ? r.pick(names) : d)),
      want = Function(...names, `return ${text}`)(fog, gap, turns, boats),
      d = draft.duel(text)
    assert.equal(d.value, want, text)
    assert.deepEqual(d.pile.piles.at(-1), [String(want)], text)
    assert.deepEqual(
      d.cups.cups.at(-1).map((c) => c[1]),
      [want],
      text,
    )
  }
})
test('a flat list with jumps does what the program with brackets does', () => {
  for (const text of [...some(80), ...draft.slabs.map((s) => s.text)]) {
    const m = draft.main(text)
    if (typeof m === 'string' || m.did.some((d) => d.error)) continue
    const way = draft.ride(m.fn, draft.flat(m.fn), 5000)
    assert.deepEqual(
      way.flatMap((w) => w.did),
      m.did,
      text,
    )
  }
})
test('there’s exactly one right way to cut a list into blocks', () => {
  draft.slabs.forEach((s, i) => {
    const list = draft.slab(i),
      cuts = list.flatMap((l, k) => (k && l.block !== list[k - 1].block ? [k] : []))
    assert(draft.sliced(list, cuts).exact, s.name)
    for (let k = 1; k < list.length; k++) {
      const other = cuts.includes(k) ? cuts.filter((c) => c !== k) : [...cuts, k]
      assert(!draft.sliced(list, other).exact, `${s.name}, line ${k}`)
    }
  })
})
test('nobody gets past a gate: close it, and everything behind it is lost', () => {
  for (const text of [...some(60), ...draft.houses.map((h) => h.text), draft.crossing]) {
    const { fn } = draft.main(text),
      boxes = draft.shape(fn, false),
      w = flow(fn)
    for (const b of boxes) {
      const lost = draft.lost(boxes, b.name)
      for (const c of boxes)
        assert.equal(above(w, b.name, c.name), b === c || lost.includes(c.name), `${b.name} ${c.name}`)
    }
  }
})
test('each value gets its own name, and two of them only meet where roads meet', () => {
  assert.equal(draft.named(draft.oldNames).phis, 0)
  const x = draft.named('let fog = 2\nif fog > 1 {\n  fog = 5\n}\nflash(fog)')
  assert.equal(x.phis, 1)
  for (const text of some(60)) {
    const n = draft.named(text)
    const made = n.rows.flatMap((r) => (r.to ? [r.to] : []))
    assert.equal(new Set(made).size, made.length, text)
  }
})
test('two maps are only the same if all their roads agree', () => {
  const maps = draft.wishes.map((_, i) => draft.plan(i))
  maps.forEach((a, i) => maps.forEach((b, k) => assert.equal(draft.alike(a, b), i === k)))
})

// Unit 9: knowing
test('whatever the order, the blocks end up knowing the same, and backward is quickest', () => {
  const { fn, order } = know.calmMap(),
    truth = live(fn, flow(fn))
  const settled = Object.fromEntries(
    fn.blocks.map((b) => [b.name, [...truth.in.get(b.name)].filter((n) => !/^t\d+$/.test(n)).sort()]),
  )
  assert(know.calm(fn, settled))
  const visits = orders(order)
    .slice(0, 720)
    .map((o) => know.robot(fn, o).visits)
  const back = know.robot(fn, [...order].reverse()).visits
  assert.equal(back, Math.min(...visits))
  assert(know.robot(fn, order).visits > back)
})
test('“on every road” is only true if the old value is still right', () => {
  for (const B0 of know.deeds)
    for (const B1 of know.deeds)
      for (const B2 of know.deeds) {
        const f = know.forked({ B0, B1, B2 })
        const right = f.roads.map((r) => r.kept === r.real)
        assert.equal(f.every, right.every(Boolean), [B0, B1, B2].join())
        assert.equal(f.some, right.some(Boolean), [B0, B1, B2].join())
      }
})
test('a claim about signs is careful, but never wrong', () => {
  const r = dice(3),
    signs = ['-', '0', '+', '-0', '0+', '-+', '-0+']
  const make = (deep) =>
    deep > 2 || !r.below(3)
      ? r.pick(['fog', 'gap', '1', '3', '0'])
      : `(${make(deep + 1)} ${r.pick([...'+-*/%'])} ${make(deep + 1)})`
  let exact = 0
  for (let i = 0; i < 400; i++) {
    const text = make(0),
      j = know.judged(text, { fog: r.pick(signs), gap: r.pick(signs) })
    for (const s of j.real) assert(j.claim.includes(s), text)
    if (j.claim === j.real) exact++
  }
  assert(exact > 100 && exact < 400)
})
test('two names for one box: remembering is only right if all three are different', () => {
  let fine = 0
  for (const p of [0, 1, 2])
    for (const q of [0, 1, 2])
      for (const r of [0, 1, 2]) {
        const t = know.through({ p, q, r })
        if (!t.shared) assert(t.same)
        if (t.same) fine++
      }
  assert(fine >= 6 && fine < 27)
})
test('the answer to “who wrote this?” names all roads, and a value nobody reads is noticed', () => {
  assert.deepEqual(know.arrivals(know.arriveText).at(-1).from, [2, 4])
  const l = know.lives(know.lampText)
  assert.deepEqual(
    l.dead.map((i) => l.lines[i].say.split(' ')[0]),
    ['spare'],
  )
  assert.deepEqual(know.warnings(know.quietText), [])
  assert(know.warnings('let fog = 3\nlet gap = 4\nflash(gap)').some((w) => w.kind === 'unused'))
})

// Unit 10: less work
test('an idea without a hit is right everywhere, or only wrong at the very edge', () => {
  const edge = [0, 1, -1, 2, -2, 3, less.top, -less.top - 1, less.top - 1, 1 << 30]
  const caught = less.ideas.map((x) => edge.find((f) => edge.some((g) => x.one(f, g) !== x.two(f, g))))
  less.ideas.forEach((x, i) => {
    const s = less.searched(i)
    if (s.hit) assert.notEqual(x.one(...s.hit), x.two(...s.hit), x.was)
    if (s.hit) assert.notEqual(caught[i], undefined)
  })
  // “fog + 1 > fog” survives every small number and fails at the largest one.
  const edgy = less.ideas.filter((_, i) => !less.searched(i).hit && caught[i] !== undefined)
  assert.deepEqual(
    edgy.map((x) => x.was),
    ['fog + 1 > fog'],
  )
})
test('some lines may leave the loop, and doing so is worth it', () => {
  const all = [[], [0], [1], [0, 1], [2], [0, 2], [3], [4], [0, 1, 4]].map((out) => ({
    out,
    ...less.carried(out, 5, 2),
  }))
  assert.deepEqual(
    all.filter((x) => x.same).map((x) => x.out.join('')),
    ['', '0', '1', '01'],
  )
  const at = (o) => all.find((x) => x.out.join('') === o).now.cycles
  assert(at('01') < at('0') && at('0') < at(''))
  // Without a single round, a division that has moved out is the one that breaks.
  assert(less.carried([1], 0, 0).was.did.length === 0 && !less.carried([1], 0, 0).same)
})
test('whatever moves in and in whatever order it’s cleaned up, the lamp does the same', () => {
  const want = JSON.stringify(less.housed([]).did)
  for (let n = 1; n < 16; n++) {
    const h = less.housed(less.callLines.filter((_, i) => n & (1 << i)))
    assert.equal(JSON.stringify(h.did), want)
  }
  assert(less.housed(less.callLines).cycles < less.housed([]).cycles)
  const ends = orders(less.desks).map((o) => less.lined(o).at(-1).steps)
  assert(Math.min(...ends) < Math.max(...ends), 'the order matters')
})
test('without the lamps nothing is left standing, and shifts can replace a multiplication', () => {
  const list = less.dominoes(less.dominoText)
  assert.equal(less.standing(list, []).size, list.length)
  assert.equal(
    less.standing(
      list,
      list.filter((d) => d.lamp).map((d) => d.name),
    ).size,
    0,
  )
  // Every wanted number can be reached in three steps at most.
  const tricks = Object.keys(less.tricks)
  let rows = [[]]
  const found = new Set()
  for (let n = 0; n < 4; n++) {
    rows = rows.flatMap((r) => tricks.map((t) => [...r, t]))
    for (const r of rows) for (const w of less.wanted) if ([3, 7].every((x) => less.worth(r, x).at(-1) === w * x)) found.add(w) // prettier-ignore
  }
  assert.equal(found.size, less.wanted.length, [...found].join())
})

// Unit 11: quicker loops
test('walking along the rows needs fewer trips, and the sum stays the same', () => {
  const across = fast.voyage(fast.walkText.replace('two * 8 + one', 'one * 8 + two'), 8),
    down8 = fast.voyage(fast.walkText, 8)
  assert.deepEqual(across.did, down8.did)
  assert.equal(across.did[0].show, String(fast.floors[8].reduce((a, b) => a + b)))
  assert(across.trips === 8 && down8.trips === 64)
})
test('small tiles win as soon as a whole row doesn’t fit on the desk', () => {
  const trips = (t, room) => fast.turning(t, room).trips
  assert(trips(4, 8) < trips(1, 8) && trips(4, 8) < trips(16, 8))
  for (const t of fast.tileSizes)
    assert.equal(new Set(fast.turning(t, 8).steps.map((s) => s.from + ' ' + s.to)).size, 256)
})
test('four rounds in one are quicker, and the rest needs a loop of its own', () => {
  for (let n = 1; n <= 20; n++)
    for (const by of [1, 2, 4, 8]) {
      assert(fast.unrolled(n, by, true).right, `${n} by ${by}`)
      assert.equal(fast.unrolled(n, by, false).right, n % by === 0, `${n} by ${by} without the rest`)
    }
  assert(fast.unrolled(16, 4, true).beats < fast.unrolled(16, 1, true).beats)
})
test('four lanes at once agree with one by one', () => {
  const list = ['load', 'five', 'ask', 'pick', 'store']
  for (const n of [4, 8, 10, 13]) assert(fast.lanes(list, n, 4).right)
  assert(!fast.lanes(['load', 'store'], 8, 4).right)
  // A round may only join the others if it doesn’t need what one of them writes.
  for (let write = -3; write <= 3; write++)
    for (let read = -3; read <= 3; read++)
      for (const wide of [2, 4]) {
        const x = fast.reaching(write, read, wide)
        assert.equal(x.same, !(x.far > 0 && x.far < wide), `${write} ${read} ${wide}`)
      }
})

// Unit 12: machine code
test('the cheapest tiles are the cheapest of all possible ones', () => {
  for (const { say: name, top } of cups.trees) {
    const every = (p) =>
      p.kind === 'name'
        ? [0]
        : cups
            .tiles(p)
            .flatMap((t) =>
              t.rest.map(every).reduce((all, k) => all.flatMap((a) => k.map((b) => a + b)), [t.beats]),
            )
    const best = cups.cheapest(top)
    assert.equal(best.beats, Math.min(...every(top)), name)
    assert.equal(cups.covered(top, best.choice).beats, best.beats, name)
    assert(cups.covered(top, cups.largest(top)).beats >= best.beats)
  }
})
test('neighbors never share a cup, and words read from the page run like the real ones', () => {
  const { web } = cups.mapWeb()
  for (const k of [2, 3, 4, 5]) {
    const c = cups.paletteFor(web, k)
    for (const [a, b] of cups.edges(web))
      if (c.of.has(a) && c.of.has(b)) assert.notEqual(c.of.get(a), c.of.get(b), `${a} and ${b}`)
    if (k > 3) assert.equal(c.out.length, 0)
  }
  assert(cups.paletteFor(web, 2).out.length > 0)
  let read = 0
  for (const text of some(60)) {
    const m = compile(text)
    // The editor doesn’t know the words for a function’s own room on the pile.
    if (m.code.some((x) => /^(grow|call)$/.test(x.w))) continue
    read++
    const back = readCode(listing(m.code))
    assert.equal(back.wrong, undefined, text)
    assert.deepEqual(runCode(back.code).did, runCode(m.code).did, text)
  }
  assert(read > 25, String(read))
})
test('whoever goes into the cellar, the program stays right', () => {
  const want = JSON.stringify(cups.spill([]).did)
  for (const name of cups.spillNames) assert.equal(JSON.stringify(cups.spill([name]).did), want, name)
  const beats = cups.spillNames.map((n) => cups.spill([n]).beats)
  // Whoever is only needed after the loop costs the least.
  const least = cups.spillNames.filter((_, i) => beats[i] === Math.min(...beats))
  assert.deepEqual(least, ['bright', 'pause'])
  for (const text of some(40, ['minus', 'if', 'loop'])) {
    const m = compile(text),
      f = first(m.better),
      list = select(plain(f), m.better),
      own = [...new Set(list.flatMap((x) => (x.to && !/^t\d|~/.test(x.to) ? [x.to] : [])))]
    if (m.better.length > 1 || !own.length) continue
    for (const name of own.slice(0, 3))
      assert.deepEqual(
        runCode(place(list, 4, 'color', [name]).code).did,
        runCode(m.code).did,
        name + ' in\n' + text,
      )
  }
})
test('no rule of thumb beats the best choice, and looking far ahead comes close', () => {
  for (const n of [3, 4, 5]) {
    const best = cups.fewest(n),
      far = cups.byRule((d, i) => cups.nextUse(d.cups[i], d.at), n),
      near = cups.byRule((d, i) => -cups.nextUse(d.cups[i], d.at), n)
    assert(best <= far && best <= near, String(n))
    assert(far <= near)
  }
})
test('jobs in a better order wait less, but need more cups', () => {
  const given = cups.timed(cups.jobs.map((_, i) => i)),
    best = cups.quickest()
  assert(given.right && given.idle > 0 && best.beats < given.beats)
  const least = [3, 4, 5].map((n) => cups.quickest(n).beats)
  assert(least[0] >= least[1] && least[1] >= least[2])
})
test('from left to right, never two in one cup', () => {
  for (const k of [2, 3, 4, 5])
    for (const rule of Object.keys(cups.rules)) {
      const { of } = cups.oneWalk(cups.bars, k, rule)
      for (const a of cups.bars)
        for (const b of cups.bars)
          if (a !== b && of.has(a.name) && of.get(a.name) === of.get(b.name))
            assert(a.to <= b.from || b.to <= a.from, `${a.name} and ${b.name}, ${rule}`)
      if (k >= cups.crowd(cups.bars)) assert.equal(of.size, cups.bars.length)
    }
  assert(!cups.wayBack(cups.backText, false).did.some((d) => d.flash === 3))
  assert.deepEqual(cups.wayBack(cups.backText, true).did, [{ flash: 1 }, { flash: 2 }, { flash: 3 }])
})

// Unit 13: while it runs
test('the linker finds what’s missing and leaves out what nobody asks for', () => {
  const all = heap.units.map((u) => u.file)
  const full = heap.link(all, false),
    slim = heap.link(all, true)
  assert(slim.size <= full.size)
  for (const files of [all, all.slice(0, 2)])
    for (const h of heap.link(files, false).holes)
      assert.equal(h.to === undefined, heap.link(files, false).missing.includes(h.name))
})
test('glued words fetch less often and do the same work', () => {
  const plain = heap.glued([])
  const one = heap.glued([plain.pairs[0].glue])
  assert.equal(one.works, plain.works)
  assert.equal(plain.fetches - one.fetches, plain.pairs[0].times)
  assert.deepEqual(one.did, [{ show: '1225' }])
})
test('garbage is what nobody can reach, also if it holds on to itself', () => {
  for (let n = 0; n < 2 ** heap.strings.length; n++) {
    const cut = heap.strings.flatMap((s, i) => (n & (1 << i) ? [s.join('>')] : []))
    const near = new Set(['door'])
    for (let grown = true; grown;) {
      grown = false
      for (const [a, b] of heap.strings)
        if (!cut.includes(a + '>' + b) && near.has(a) && !near.has(b)) grown = !!near.add(b)
    }
    const { gone } = heap.follow(cut)
    assert.deepEqual(
      gone,
      heap.things.map((t) => t.name).filter((t) => !near.has(t)),
    )
  }
  // Counting never notices a ring. A weak hand breaks it.
  const left = (text) => {
    const h = heap.hold(text)
    assert(!h.wrong, h.wrong)
    return heap.lost(h.looks.at(-1)).length
  }
  assert.equal(left(heap.holdText), 0)
  const ring = 'a = box\nb = box\na.to = b\nb.back = a\na = none\nb = none'
  assert.equal(left(ring), 2)
  assert.equal(left(ring.replace('b.back = a', 'b.back = weak a')), 0)
})
test('a nursery makes most naps short', () => {
  const one = heap.raise(95, 16, 2),
    all = heap.together(95)
  assert(one.beats < all.beats || one.longest < all.longest)
  assert(heap.raise(95, 16, 2).copied < heap.raise(40, 16, 2).copied)
})
test('remembering an address helps as long as few kinds come along', () => {
  const same = Array(12).fill('dog')
  const beats = (row, memo) => heap.barked(row, memo).beats
  assert(beats(same, 'one') < beats(same, 'none') / 4)
  assert(
    beats(heap.herd, 'four') < beats(heap.herd, 'none') &&
      beats(heap.herd, 'one') >= beats(heap.herd, 'none'),
  )
})
test('one setting can suit a short visit and a long game, but not the extreme ones', () => {
  const both = (q, b) =>
    heap.busy(q, b, heap.lengths.page).beats <= 44000 &&
    heap.busy(q, b, heap.lengths.game).beats <= 1.9e6
  assert(heap.marks.some((q) => heap.marks.some((b) => both(q, b))))
  for (const q of [0, Infinity]) for (const b of [0, Infinity]) assert(!both(q, b), `${q} ${b}`)
})
test('a bet with a guard is never wrong, and without one it is', () => {
  for (const bet of ['none', 'whole', 'number'])
    for (const tries of [1, 3, 10]) assert.equal(heap.wager(bet, true, tries).wrong, 0)
  assert(heap.wager('whole', false, 3).wrong > 0)
  assert(heap.wager('number', true, 3).beats < heap.wager('none', true, 3).beats / 2)
})

// Unit 14: trust
test('random programs find all three slips, and nothing where there’s none', () => {
  assert.equal(proof.hunt(0, 300, proof.spices, 9, []).find, undefined)
  for (const slip of proof.slips) {
    const { find } = proof.hunt(0, 4000, proof.spices, 9, [slip])
    assert(find && find.slip === slip && find.plain !== find.better, slip)
  }
  // Without negative numbers, a shift is as good as a division.
  assert.equal(proof.hunt(0, 300, ['divide'], 9, ['half']).find, undefined)
})
test('making it smaller ends when no line can go anymore', () => {
  const all = proof.longText.split('\n').map((_, i) => i),
    small = proof
      .shrink(all)
      .filter((a) => a.verdict === 'wrong')
      .at(-1).kept
  assert(small.length <= 5 && all.length > 10)
  for (let i = 0; i < small.length; i++)
    assert.notEqual(proof.attempt(small.filter((_, k) => k !== i)).verdict, 'wrong')
})
test('a careful builder does less, and never too little', () => {
  for (const j of proof.jobs)
    for (const change of ['comment', 'inside', 'outside']) {
      const [all, date, content, seen] = ['all', 'date', 'content', 'seen'].map((r) =>
        proof.rebuild(j.name, change, r, 2),
      )
      assert(all.work >= date.work && date.work >= content.work && content.work >= seen.work)
      assert(seen.run.includes(j.name))
      if (change === 'comment') assert.deepEqual(content.run, [j.name])
    }
  for (const hands of [1, 2, 3, 4]) {
    const p = proof.rebuild('sizes', 'new', 'all', hands)
    assert(p.time >= p.work / hands && p.work === proof.jobs.reduce((n, j) => n + j.time, 0))
    for (const x of p.plan)
      for (const need of proof.jobs.find((j) => j.name === x.name).needs)
        assert(p.plan.find((y) => y.name === need).to <= x.from, x.name)
  }
})
test('WebAssembly from Minnow runs in the real machine and says the same', () => {
  let ran = 0
  for (const text of [proof.bornText, ...some(120)]) {
    const b = proof.born(text)
    if (b.wrong) continue
    ran++
    assert.deepEqual(b.did, b.twin, text)
  }
  assert(ran > 40, String(ran))
  const { fns } = proof.born(proof.bornText)
  assert.deepEqual(
    [1, 3, 4, 5, 100].map((n) => fns.light(n)),
    [2, 6, 8, 9, 9],
  )
})
test('of the last five ideas, exactly the wrong ones can be caught', () => {
  const list = [...proof.smallOnes, ...proof.worstOnes]
  const wrong = proof.ideas.filter((x) => proof.probe(x.id, list) !== undefined).map((x) => x.id)
  assert.deepEqual(wrong, ['half', 'back'])
  // One of the two is only wrong for a very large number.
  assert.equal(proof.probe('back', proof.smallOnes), undefined)
  for (const n of list)
    assert.equal(proof.lastRun(proof.reworked(['wide', 'calm', 'none']), n).said, proof.lastRun(proof.reworked([]), n).said) // prettier-ignore
})
