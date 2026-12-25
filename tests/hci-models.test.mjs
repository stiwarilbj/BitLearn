import test from 'node:test'
import assert from 'node:assert/strict'
import * as senses from '../src/sims/senses.ts'
import * as mind from '../src/sims/mind.ts'
import * as recall from '../src/sims/recall.ts'
import * as move from '../src/sims/move.ts'
import * as safety from '../src/sims/safety.ts'
import * as beyond from '../src/sims/beyond.ts'
import * as studies from '../src/sims/studies.ts'
import { dice } from '../src/sims/goal.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)

test('everybody either gets stuck at one station or gets through, and repairs help', () => {
  const before = senses.around([]),
    after = senses.around(['word', 'light', 'text'])
  for (const r of [before, after]) assert.equal(sum(r.stuck) + r.made, 100)
  assert(after.made > before.made * 2)
  assert.equal(senses.around(['case']).made, before.made)
  assert.equal(senses.walkOf(before.share, 5), senses.walkOf(before.share, 5))
})
test('a target with one sign is found in the same time, and one with two takes longer', () => {
  assert.equal(senses.searched('one', 10), senses.searched('one', 40))
  assert(senses.searched('two', 40) > senses.searched('two', 10) * 1.9)
  for (const n of senses.counts)
    for (let seed = 1; seed < 30; seed++) {
      const one = senses.field('one', n, seed),
        two = senses.field('two', n, seed)
      assert.equal(one.filter((d) => d.red).length, 1)
      // Red things and squares exist many times. A red square exists once.
      assert.equal(two.filter((d) => d.red && d.square).length, 1)
      assert(two.filter((d) => d.red).length > 3 && two.filter((d) => d.square).length > 3)
    }
})
test('dots stay apart, and there are as many as asked for', () => {
  for (const n of [10, 40, 80, 110])
    for (let seed = 1; seed < 12; seed++) {
      const dots = senses.sprinkle(n, seed)
      assert.equal(dots.length, n)
      assert(dots.every(([x, y]) => Math.hypot(x, y) <= 82.01))
    }
})
test('melodies are compared note by note', () => {
  assert.equal(senses.alike([1, 2, 3, 4], [1, 2, 3, 4]), 100)
  assert.equal(senses.alike([1, 1, 1, 1], [6, 6, 6, 6]), 0)
  assert.equal(senses.alike([0, 1, 0, 1], [1, 0, 1, 0]), 0)
  const [a, b] = [
    [2, 3, 4, 0],
    [2, 4, 5, 0],
  ]
  assert.equal(senses.alike(a, b), senses.alike(b, a))
})
test('one red ambulance among gray ones is noticed first, whoever looks', () => {
  const loud = senses.noticed('red', 'gray', true, false),
    lost = senses.noticed('red', 'bright', false, false)
  assert(loud.secs < lost.secs / 3 && loud.worst < 10)
  assert(lost.worst > lost.secs + 8)
  assert(senses.noticed('blink', 'bright', false, false).restless > 5)
})
test('people drive badly while they read, and nearly as usual while they listen', () => {
  const miss = (job, traffic) => mind.driving(job, traffic).missed
  for (const traffic of [1, 2, 3]) {
    assert(miss('read', traffic) > 3 * miss('aloud', traffic), 'traffic ' + traffic)
    assert(miss('phone', traffic) >= miss('radio', traffic))
  }
  assert.equal(miss('read', 0), miss('none', 0))
})
test('trails, lamps and color words are fair and can be repeated', () => {
  assert.deepEqual(mind.order(true).slice(0, 4), ['1', 'A', '2', 'B'])
  assert.deepEqual([...mind.order(true)].sort(), [...mind.order(false)].sort())
  for (let seed = 1; seed < 20; seed++) {
    const dots = mind.trail(12, seed)
    for (const [i, a] of dots.entries())
      for (const b of dots.slice(i + 1)) assert(Math.hypot(a[0] - b[0], a[1] - b[1]) > 50)
    for (const w of mind.words(true, seed)) assert.notEqual(w.ink, w.word)
    for (const w of mind.words(false, seed)) assert.equal(w.ink, w.word)
    assert(mind.lamp(8, seed).at < 8)
  }
})
test('a stricter alarm misses more, and false alarms make help slower', () => {
  const all = mind.night(94, 0),
    good = mind.night(88, 15),
    deaf = mind.night(80, 0)
  assert(all.wrong > 50 && all.missed === 0)
  assert(good.wrong <= 7 && good.missed === 0 && good.help < all.help)
  assert(deaf.missed > 0)
  for (let limit = 80; limit < 95; limit++)
    assert(mind.night(limit, 0).rings.length <= mind.night(limit + 1, 0).rings.length)
})
test('messages in bundles give back hours, but urgent ones may not wait', () => {
  const everything = (rule) => Object.fromEntries(Object.keys(mind.senders).map((s) => [s, rule]))
  const [loud, quiet] = [mind.workday(everything('now')), mind.workday(everything('evening'))]
  assert(quiet.focus > loud.focus + 180)
  assert.equal(quiet.late, 2)
  assert.equal(loud.late, 0)
  assert.equal(loud.rings, mind.messages.length)
})
test('a review holds longer when a part has already faded', () => {
  const left = (...days) => recall.memory(days).end
  assert(left() < 1)
  assert(left(5, 14, 30, 60) > 60)
  assert(left(5, 14, 30, 60) > left(1, 2, 3, 4) * 5)
  for (const p of recall.memory([5, 14, 30]).at) assert(p[1] >= 0 && p[1] <= 100)
})
test('stricter password rules send people to paper and to the help desk', () => {
  const rules = { length: 8, signs: false, expires: 0, block: false, manager: false }
  const now = recall.staff(rules)
  const strict = recall.staff({ ...rules, signs: true, expires: 30 })
  assert(strict.notes > now.notes * 3 && strict.calls > now.calls * 2)
  assert(strict.guessed >= now.guessed)
  const long = recall.staff({ ...rules, length: 16, block: true })
  assert(long.guessed < now.guessed / 4)
  for (let i = 0; i < 6; i++) {
    const month = [0, 1, 2].map((m) => recall.password(i, { ...rules, signs: true, expires: 30 }, m))
    assert.equal(new Set(month).size, 3)
    assert(month.every((s) => s.length >= 8 && /[A-Z]/.test(s) && /\d/.test(s)))
  }
})
test('a longer visit with a mild end hurts more and is remembered as better', () => {
  const [short, long] = [recall.visit, [...recall.visit, 4]]
  assert(recall.lived(long) > recall.lived(short))
  assert(recall.kept(long) < recall.kept(short))
})
test('three numbers that make 15 are the lines of tic-tac-toe', () => {
  const lines = [0, 1, 2].flatMap((i) => [
    [3 * i, 3 * i + 1, 3 * i + 2],
    [i, i + 3, i + 6],
  ])
  for (const line of [...lines, [0, 4, 8], [2, 4, 6]]) {
    const three = line.map((i) => recall.square[i])
    assert.equal(sum(three), 15)
    assert(recall.trio(three))
  }
  // It takes a win, and it stops one.
  assert.equal(recall.reply([2, 7], [9, 5]), 6)
  assert.equal(recall.reply([3], [2, 7]), 6)
})
test('the pill reminder: a fixed moment and a box that notices work best in month ten', () => {
  const plain = { tied: false, repeats: 0, shows: false, proof: false }
  const best = recall.month({ tied: true, repeats: 2, shows: true, proof: true }, true)
  assert(recall.month(plain, true).missed > recall.month(plain, false).missed)
  assert(best.missed <= 1 && best.doubled === 0 && best.buzzes < 1.3)
})
test('each device keeps its rate, however far and small the targets are', () => {
  for (const [device, [, speed]] of Object.entries(move.devices)) {
    const all = [100, 130, 160, 200].flatMap((far) =>
      [20, 30, 40, 50].map((wide) => move.rate(move.sample(device, far, wide), far, wide)),
    )
    near(sum(all.map((r) => r.speed)) / all.length, speed, speed * 0.2, device)
    assert(all.every((r) => r.bits > 0.5 && r.secs > 0.1))
  }
  assert.deepEqual([...Array(9).keys()].map(move.order).sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8])
})
test('a point in the middle of a tunnel is no way off, and corners count', () => {
  assert.equal(move.length('straight'), 320)
  assert.equal(move.length('corner'), 350)
  assert.equal(move.away('straight', 100, 85), 0)
  assert.equal(move.away('corner', 290, 100), 10)
})
test('the longest chain decides, as in the case of the telephone operators', () => {
  const now = move.chart('call', []),
    desk = move.chart('call', [0])
  // Two keys fewer where nobody waits for them, and one more where everybody does
  assert(desk.total > now.total)
  assert.equal(move.chart('call', [3]).total, now.total)
  assert(move.chart('call', [1, 2]).total <= now.total - 2)
  for (const scene of ['call', 'till']) {
    const { all, total, path } = move.chart(scene, [])
    near(
      sum(path.map((id) => all.find((p) => p.step.id === id)).map((p) => p.to - p.from)),
      total,
      0.001,
    )
    for (const p of all)
      for (const id of p.step.after) assert(all.find((q) => q.step.id === id).to <= p.from + 1e-9)
  }
})
test('typing errors are counted as the fewest changes', () => {
  assert.equal(move.align('kitten', 'sitting').errors, 3)
  assert.equal(move.align('the train', 'the train').rate, 0)
  assert.equal(move.align('abc', '').errors, 3)
  const { pairs } = move.align('quick', 'quikc')
  assert.equal(pairs.map((p) => p.want).join(''), 'quick')
  assert.equal(pairs.map((p) => p.got).join(''), 'quikc')
})
test('with one switch, frequent letters first save steps', () => {
  for (const l of Object.values(move.layouts)) assert.equal(new Set(l).size, 30)
  const steps = (l) => move.journey(l, 'THE_TEA_IS_HOT')
  assert(steps('often') < steps('abc') && steps('often') < steps('qwerty'))
  assert(move.guess('T').includes('TEA'))
})
test('the adaptive filter is calmer than raw data and quicker than an average', () => {
  const [raw, slow, euro] = [
    { kind: 'raw' },
    { kind: 'mean', n: 20 },
    { kind: 'euro', calm: 1, agile: 0.01 },
  ].map((f) => move.filtered({ n: 1, calm: 1, agile: 0, ...f }))
  assert(euro.shake < raw.shake / 2)
  assert(euro.lag < slow.lag / 3)
})
test('each kind of error needs its own cure', () => {
  const now = safety.remaining([]),
    held = safety.remaining([1]),
    asked = safety.remaining([0])
  assert.deepEqual(
    now,
    safety.slips.map((s) => s.n),
  )
  assert(held[0] < now[0] / 3 && held[3] > now[3] - 2)
  assert(sum(asked) > sum(now) * 0.85)
})
test('the watch traps people until its wires are changed', () => {
  assert.equal(safety.walk(safety.trap).dead, 1)
  const free = safety.walk(
    [
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 0],
    ].map((w, i) => (i === 3 ? [0, 0] : w)),
  )
  assert.equal(free.dead, 0)
  assert.equal(free.exit, 1)
  assert.equal(free.reach, 4)
})
test('tired nights make all layers worse at once', () => {
  const none = { better: [0, 0, 0, 0], rested: false, extra: false }
  const now = safety.cheese(none)
  assert(now.other > now.one * 10)
  near(now.one, 0.3 * 0.25 * 0.2 * 0.25 * 10000, 0.001)
  assert(
    safety.cheese({ ...none, rested: true }).all < safety.cheese({ ...none, better: [2, 0, 0, 0] }).all,
  )
  assert(safety.stream([0, 0, 0, 0]).every((p) => p === 0))
  assert(safety.stream([1, 1, 1, 1]).every((p) => p === -1))
})
test('doses are only accepted as they are written on a drug chart', () => {
  for (const good of ['5', '0.5', '12', '2.25', '10']) assert(safety.number(good), good)
  for (const bad of ['.5', '5.0', '05', '5.', '', '1,5', '2.50']) assert(!safety.number(bad), bad)
  const keys = { arrows: false, block: false, limit: false, usual: false }
  assert(safety.wards({ ...keys, arrows: true }).tens < safety.wards(keys).tens / 3)
  assert(safety.wards({ ...keys, arrows: true }).secs > safety.wards(keys).secs)
})
test('slow drivers need much longer than the typical one', () => {
  const { times } = safety.ready({ game: true, rare: 2, practice: false, says: false }, 6)
  assert(times[98] > times[49] * 2)
  assert(times.every((t, i) => !i || t >= times[i - 1]))
  const help = safety.ready({ game: true, rare: 2, practice: true, says: true }, 9)
  assert(help.inTime >= 98)
})
test('the card has to come back before the money', () => {
  const now = safety.visitors(safety.first),
    better = safety.visitors(['card', 'pin', 'sum', 'back', 'money', 'slip'])
  assert(!now.wrong && !better.wrong)
  assert(better.left < now.left / 10)
  assert(safety.visitors(['money', 'card', 'pin', 'sum', 'back', 'slip']).wrong)
})
test('the obvious repairs of a pump are not the good ones', () => {
  const worst = (on) => Math.max(...safety.risks(on).map((r) => r.risk))
  assert(worst([0]) > worst([]))
  assert.equal(worst([3]), worst([]))
  assert(worst([1, 2, 4]) <= 110)
})
test('two fingers keep what they hold', () => {
  const p = beyond.pose(beyond.goalAt)
  for (const [i, grip] of beyond.grips.entries())
    assert(Math.hypot(...p.move(grip).map((v, k) => v - beyond.goalAt[i][k])) < 1e-9)
  assert(beyond.slip(beyond.goalAt, p) < 1e-9)
  assert(beyond.slip(beyond.goalAt, beyond.pose(beyond.goalAt, 'middle')) > 5)
})
test('the gesture reader knows shaky copies of its shapes', () => {
  for (const shape of beyond.shapes)
    for (let seed = 1; seed < 25; seed++) {
      const [first] = beyond.recognize(beyond.byHand(shape, seed * 7), beyond.shapes)
      assert.equal(first.name, shape.name)
      assert(first.score > 0.7)
    }
})
test('speaking wins for long texts, reading for long lists, and noise changes it', () => {
  const best = (t) => {
    const all = beyond.ways.map((w) => beyond.seconds({ noise: 0.05, busy: false, ...t }, w).all)
    const w = beyond.ways[all.indexOf(Math.min(...all))]
    return w.put + ' ' + w.get
  }
  assert.equal(best({ words: 30, results: 8 }), 'speak see')
  assert.equal(best({ words: 2, results: 6, noise: 0.4 }), 'type see')
  assert.equal(best({ words: 5, results: 1, busy: true }), 'speak hear')
})
test('a gaze that rests longer opens less by accident, and a button helps more', () => {
  for (const d of [0.2, 0.4, 0.6, 0.8])
    assert(beyond.eyes('rest', d).wrong >= beyond.eyes('rest', d + 0.2).wrong)
  assert(beyond.eyes('button', 0.4).wrong < beyond.eyes('rest', 0.8).wrong)
  assert.equal(beyond.eyes('key', 0.4).hands, 1)
})
test('guessing the head’s next move keeps the room in its place', () => {
  const lag = { late: 60, quick: 2, ahead: false, shift: false }
  assert(beyond.swim(lag) > 10)
  assert(beyond.swim({ ...lag, ahead: true, shift: true }) < 0.5)
  assert(beyond.swim({ ...lag, late: 20 }) < beyond.swim(lag))
})
test('an assistant that asks in the middle is cheaper than one that always or never acts', () => {
  const cost = (ask, act, proud = false) => beyond.helped({ ask, act, wrong: 12, proud }).cost
  let best = [Infinity]
  for (let a = 0; a <= 100; a += 5)
    for (let b = a; b <= 100; b += 5)
      best = [cost(a / 100, b / 100), a, b][0] < best[0] ? [cost(a / 100, b / 100), a, b] : best
  assert(best[0] < cost(0, 0) && best[0] < cost(1.1, 1.1) && best[0] <= cost(0.5, 0.5))
  assert(best[1] < best[2], 'there is a range in which it asks')
})
test('two people can write at once, and both see the same in the end', () => {
  const start = beyond.fresh('Bring bread and cheese.'),
    ana = beyond.edit(start, 'Ana', 'Bring fresh bread and cheese.'),
    ben = beyond.edit(start, 'Ben', 'Bring bread, wine and cheese.')
  assert.equal(beyond.words(beyond.merge(ana, ben)), 'Bring fresh bread, wine and cheese.')
  assert.equal(beyond.words(beyond.merge(ben, ana)), 'Bring fresh bread, wine and cheese.')
  const roll = dice(11),
    pick = (n) => Math.floor(roll() * n)
  for (let t = 0; t < 400; t++) {
    const docs = [beyond.fresh('hello world'), beyond.fresh('hello world')]
    for (let k = 0; k < 4; k++) {
      for (const who of [0, 1]) {
        const s = beyond.words(docs[who]),
          i = pick(s.length + 1)
        const now = s.slice(0, i) + 'xyz'.slice(0, pick(4)) + s.slice(i + pick(3))
        docs[who] = beyond.edit(docs[who], 'AB'[who], now)
        assert.equal(beyond.words(docs[who]), now)
      }
      if (pick(2)) {
        const [one, two] = [beyond.merge(docs[0], docs[1]), beyond.merge(docs[1], docs[0])]
        assert.equal(beyond.words(one), beyond.words(two))
        docs.splice(0, 2, one, two)
      }
    }
  }
})
test('in the kitchen, no way to give a command is good everywhere', () => {
  const plain = { repeats: false, hood: false }
  for (let how = 0; how < beyond.inputs.length; how++)
    assert(
      beyond.scenes.some((_, i) => beyond.chance(i, how, plain) < 60),
      beyond.inputs[how],
    )
  assert(beyond.chance(1, 0, { ...plain, hood: true }) > beyond.chance(1, 0, plain) + 20)
})
test('an unfair study finds a difference where there is none', () => {
  assert(Math.abs(studies.trial(studies.unfair.map(() => 'as')).gap) > 8)
  assert(Math.abs(studies.trial(['same', 'coin', 'coin', 'same', 'same']).gap) < 1)
})
test('a Latin square finds the best design however much people learn', () => {
  for (const learn of [0, 5, 10, 15, 20]) {
    const { best, off } = studies.ordered('square', learn)
    assert.equal(studies.designs[best] ?? best, 'B', 'learning ' + learn)
    assert(off < 0.01)
  }
  const same = studies.ordered('same', 20)
  assert.notEqual(studies.designs[same.best] ?? same.best, 'B')
})
test('four times the people halve the blur, and more people notice more', () => {
  const wide = (n) => {
    const at = Array.from({ length: 300 }, (_, i) => studies.study(n, i + 1).at)
    return studies.spread(at)
  }
  near(wide(16) / wide(64), 2, 0.35)
  near(wide(32), studies.varied * Math.sqrt(2 / 32), 0.25)
  near(studies.power(64), 0.8, 0.05)
  assert(studies.power(16) < 0.4 && studies.power(120) > 0.95)
})
test('shuffled labels show how far luck can go', () => {
  const rare = Object.fromEntries(
    Object.entries(studies.sets).map(([name, { old, fresh }]) => {
      const real = studies.gap(old, fresh),
        roll = dice(9)
      const times = Array.from(
        { length: 3000 },
        () => studies.deal([...old, ...fresh], old.length, roll).gap,
      )
      return [name, times.filter((g) => g >= real - 1e-9).length / 3000]
    }),
  )
  assert(
    rare.small < 0.05 && rare.large < 0.01 && Object.values(rare).some((p) => p > 0.2),
    JSON.stringify(rare),
  )
})
test('detours make people lost, and the better menu needs fewer steps', () => {
  assert.equal(studies.lost(['home', 'account', 'loans', 'renew'], false), 0)
  assert(
    studies.lost(['home', 'books', 'rules', 'books', 'home', 'account', 'loans', 'renew'], false) > 0.4,
  )
  assert.equal(studies.lost(['home', 'renew'], true), 0)
  for (const fixed of [false, true]) {
    // Every page can be reached, and the shortest way is as long as the simulator says.
    const site = studies.library(fixed)
    let at = ['home'],
      steps = 1
    const seen = new Set(at)
    while (!at.includes('renew')) {
      at = at.flatMap((p) => site[p].to ?? []).filter((p) => !seen.has(p) && seen.add(p))
      steps++
      assert(at.length)
    }
    assert.equal(steps, studies.shortest(fixed))
  }
})
test('coarser data hides people and is worth less', () => {
  const [exact, coarse] = [
    studies.crowd({ years: 1, digits: 5, home: true }),
    studies.crowd({ years: 10, digits: 3, home: false }),
  ]
  assert(exact.alone > 15 && exact.use === 100)
  assert(coarse.least >= 3 && coarse.alone === 0 && coarse.use < 60)
})
test('small studies that answer different questions beat a large one', () => {
  const worst = (on) => Math.max(...studies.known(on).doubt)
  assert(worst([2]) > 80)
  assert(worst([0, 1, 3, 4]) <= 30 && studies.known([0, 1, 3, 4]).days === 13)
  assert(worst([5, 6]) > 70)
})
