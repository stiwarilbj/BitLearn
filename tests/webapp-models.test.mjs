import test from 'node:test'
import assert from 'node:assert/strict'
import * as render from '../src/sims/render.ts'
import * as events from '../src/sims/events.ts'
import * as state from '../src/sims/state.ts'
import * as talk from '../src/sims/talk.ts'
import * as strangers from '../src/sims/strangers.ts'
import * as swift from '../src/sims/swift.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)
const names = (list) => list.map((x) => x.key)
// Every way to switch a list of things on or off
const subsets = (list) =>
  Array.from({ length: 2 ** list.length }, (_, n) => list.filter((_, i) => (n >> i) & 1))
// Every way to choose one of the options for each place
const choices = (options, places) =>
  places ? choices(options, places - 1).flatMap((c) => options.map((o) => [...c, o])) : [[]]
// The same dice for every run
const dice = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

// ——— From Text to Picture
test('tags are counted as a browser reads them, and the rest of the tree is marked as added', () => {
  const text = '<UL><li>Soup<li class="hot">Bread<!-- <li>not me</li> --></ul>'
  assert.deepEqual([render.written(text, 'li'), render.written(text, 'ul')], [2, 1])
  assert.equal(render.endings(text), 1)
  // A browser puts a tbody around the row of a table, although nobody wrote one.
  const tree = render.markAdded(
    ['table', 'tbody', 'tr', 'td'].map((name, depth) => ({ name, depth, kids: 1 })),
    '<table><tr><td>Noor</table>',
  )
  assert.deepEqual(
    tree.filter((k) => k.added).map((k) => k.name),
    ['tbody'],
  )
})
test('selectors weigh what the standard says', () => {
  // The examples of the CSS standard (Selectors Level 4, “Calculating a selector’s specificity”)
  for (const [selector, weight] of [
    ['*', [0, 0, 0]],
    ['LI', [0, 0, 1]],
    ['UL LI', [0, 0, 2]],
    ['UL OL+LI', [0, 0, 3]],
    ['H1 + *[REL=up]', [0, 1, 1]],
    ['UL OL LI.red', [0, 1, 3]],
    ['LI.red.level', [0, 2, 1]],
    ['#x34y', [1, 0, 0]],
    ['#s12:not(FOO)', [1, 0, 1]],
    ['.foo :is(.bar)', [0, 2, 0]],
    ['a:hover::before', [0, 1, 2]],
    [':where(#shop) .join', [0, 1, 0]],
  ])
    assert.deepEqual(render.weigh(selector), weight, selector)
  // Ten tags never beat one class.
  assert(render.heavier(render.weigh('a a a a a a a a a a a'), render.weigh('.join')) < 0)
})
test('the heavier rule wins, then the later one, and a loud one beats both', () => {
  const rule = (name, more) => ({ name, hue: '', color: name, fits: true, ...more })
  const top = (...list) => render.rank(list)[0].name
  assert.equal(top(rule('.a'), rule('.b')), '.b')
  assert.equal(top(rule('.card .a'), rule('.b')), '.card .a')
  assert.equal(top(rule('#a'), rule('.b', { loud: true })), '.b')
  assert.equal(top(rule('.a'), rule('#b', { fits: false })), '.a')
})
test('two halves only fit if padding, lines and gap are part of the calculation', () => {
  // 50% of 320 are 160. With padding and a line around, each is 160 + 2 · 18.
  const old = render.halves({ pad: 16, line: 2, gap: 0, whole: false, share: false })
  assert.deepEqual([old.outer, old.total, old.fits], [196, 392, false])
  assert(render.halves({ pad: 16, line: 2, gap: 0, whole: true, share: false }).fits)
  assert(!render.halves({ pad: 16, line: 2, gap: 12, whole: true, share: false }).fits)
  for (let pad = 0; pad <= 30; pad += 2)
    for (let gap = 0; gap <= 40; gap += 4) {
      const now = render.halves({ pad, line: 2, gap, whole: true, share: true })
      assert(now.fits && Math.abs(now.total - 320) < 1e-9)
      near(now.inner + 2 * (pad + 2), now.outer, 1e-9)
    }
})
test('a flexible row shares and saves space as the standard describes', () => {
  // By hand: 220 of room, 270 wanted, so 50 are missing, shared by size.
  const now = render.flexed(render.bar, 240)
  assert.equal(now.free, -50)
  now.size.forEach((s, i) => near(s, render.bar[i].basis * (1 - 50 / 270), 1e-9))
  // Everything left goes to the only one that wants to grow.
  const grown = render.bar.map((b) => ({ ...b, grow: +(b.name === 'Search') }))
  assert.deepEqual(render.flexed(grown, 560).size, [60, 390, 90])
  for (let width = 100; width <= 700; width += 7)
    for (const shrink of choices([0, 1, 3], 3)) {
      const items = render.bar.map((b, i) => ({ ...b, shrink: shrink[i], grow: i }))
      const f = render.flexed(items, width)
      // Nobody gets smaller than its content, and the row is either full, or too full, or at its limit.
      f.size.forEach((s, i) => assert(s >= items[i].least - 1e-9))
      near(sum(f.size) + f.empty - f.spill, width - 20, 1e-6)
      if (f.spill > 1e-6)
        f.size.forEach((s, i) => assert(!shrink[i] || s <= items[i].least + 1e-6, `${width} ${shrink}`))
    }
})
test('as many columns as fit, and never one more', () => {
  for (const { wide } of render.screens)
    for (let least = 80; least <= 400; least += 10)
      for (const fill of [true, false]) {
        const c = render.columns(wide, { least, gap: 12, cards: 3, fill })
        const need = (n) => n * least + (n - 1) * 12
        assert(c.fit === 1 || need(c.fit) <= wide)
        assert(need(c.fit + 1) > wide)
        assert(c.tracks <= c.fit && c.rows * c.tracks >= 3)
        if (!c.spill) near(c.size * c.tracks + 12 * (c.tracks - 1), wide, 1e-6)
      }
})
test('only transform moves something without layout and paint', () => {
  for (const { key, moves } of render.changes) {
    const f = render.frame(key, 2000)
    assert.equal(moves && f.fps === 60, key === 'transform')
  }
  // With few things on the page, even the expensive way is quick enough. That’s why nobody notices.
  assert.equal(render.frame('left', 100).fps, 60)
  // Whoever misses a picture waits for the next one: 60, 30, 20, 15 …
  for (let things = 100; things <= 5000; things += 100) assert(60 % render.frame('left', things).fps < 5)
})
test('asking and changing in turn forces a layout each time, and sorted steps force none', () => {
  assert.equal(render.layouts(render.naive).forced, 3)
  const sorted = [...render.naive].sort((a, b) => a.kind.localeCompare(b.kind))
  assert.deepEqual([render.layouts(sorted).forced, render.layouts(sorted).right], [0, 4])
  // The other way around is free of layouts, too, but nobody has asked how wide the pictures are.
  assert.equal(render.layouts(sorted.toReversed()).right, 0)
  const roll = dice(7)
  for (let i = 0; i < 500; i++) {
    const order = [...render.naive].sort(() => roll() - 0.5),
      late = order.findLastIndex((s) => s.kind === 'ask'),
      soon = order.findIndex((s) => s.kind === 'set')
    assert.equal(render.layouts(order).forced === 0, late < soon)
  }
})
test('each complaint has exactly one cure at its cause', () => {
  for (const f of render.faults) {
    assert.equal(f.fixes.length, 3)
    assert.equal(f.fixes.filter(([k]) => render.mended({ [f.key]: k })).length, 1, f.key)
  }
})

// ——— The Page Listens
test('the order of promises and timers is the one a real JavaScript engine takes', async () => {
  const programs = choices(
    events.kinds.map(([k]) => k),
    4,
  )
  assert.equal(programs.length, 256)
  const run = (program) =>
    new Promise((done) => {
      const out = []
      let left = program.length
      const say = (x) => {
        out.push(x)
        if (!--left) done(out.join(''))
      }
      program.forEach((kind, i) => {
        const x = 'ABCD'[i]
        if (kind === 'now') say(x)
        if (kind === 'promise') Promise.resolve().then(() => say(x))
        if (kind === 'soon') setTimeout(say, 0, x)
        if (kind === 'later') setTimeout(say, 100, x)
      })
    })
  const real = await Promise.all(programs.map(run))
  programs.forEach((p, i) => assert.equal(events.unfold(p).at(-1).out, real[i], p.join()))
})
test('a click travels up, and only one of the two ways leaves the menu alone', () => {
  const plain = events.travel({ target: 'trash', stop: false, look: false })
  assert.deepEqual(plain.path, ['Page', 'List', 'Dish', 'Trash'])
  assert(plain.deleted && plain.opened && plain.closed)
  const stop = events.travel({ target: 'trash', stop: true, look: false })
  assert(stop.deleted && !stop.opened && !stop.closed)
  const look = events.travel({ target: 'trash', stop: false, look: true })
  assert(look.deleted && !look.opened && look.closed)
  // The recipe still opens for everybody who means it.
  assert(events.travel({ target: 'card', stop: true, look: true }).opened)
})
test('a click waits for the end of the piece it falls into, and never longer', () => {
  for (const size of events.portions) {
    for (let click = 0; click < 700; click += 3) {
      const p = events.pieces({ size, click, helper: false })
      assert(p.wait >= 0 && p.wait <= size)
    }
    assert(events.pieces({ size, click: 1, helper: false }).done >= 600)
    assert.equal(events.pieces({ size, click: 1, helper: true }).wait, 0)
  }
  // Tiny pieces cost time as well: 300 breaks of 2 ms.
  assert(events.pieces({ size: 2, click: 0, helper: false }).done > 1100)
})
test('waiting for a pause saves searches and never forgets the last word', () => {
  const keys = events.recorded
  assert.equal(events.searches(keys, 'each', 300).length, keys.length)
  assert.deepEqual(
    events.searches(keys, 'pause', 300).map((s) => s.text),
    ['tomato', 'tomato soup'],
  )
  for (const mode of ['each', 'pause', 'pace'])
    for (let wait = 0; wait <= 1000; wait += 50) {
      const sent = events.searches(keys, mode, wait)
      assert.equal(sent.at(-1).text, 'tomato soup', mode + wait)
      for (const s of sent) assert(s.at >= s.from)
      if (mode === 'pace')
        sent.slice(1).forEach((s, i) => assert(s.at - sent[i].at >= wait - 1e-9, mode + wait))
    }
})
test('a box needs 18 lines to get where a button is after two', () => {
  const all = names(events.powers)
  assert.deepEqual(
    [events.through('div', all).able, events.through('div', all).lines],
    [6, 1 + sum(events.powers.map((p) => p.lines))],
  )
  const best = subsets(all)
    .map((on) => events.through('button', on))
    .filter((t) => t.able === 6)
  assert.equal(Math.min(...best.map((t) => t.lines)), 2)
  // Leave out anything, and somebody can't get through.
  for (const on of subsets(all)) if (on.length < 6) assert(events.through('div', on).able < 6, on.join())
})
test('only the server keeps nonsense out, and only the browser spares honest people the wait', () => {
  const rules = [0, 1, 2]
  for (const browser of subsets(rules))
    for (const server of subsets(rules)) {
      const d = events.doors(browser, server)
      assert.equal(d.bad === 0, server.length === 3, `${browser} ${server}`)
      if (browser.includes(0) && browser.includes(1)) assert.equal(d.slow, 0)
    }
})
test('one place alone never saves every draft', () => {
  const good = []
  for (const places of subsets(['tab', 'device', 'server']))
    for (const [rhythm] of events.rhythms) {
      const d = events.drafts(places, rhythm, true)
      if (d.lost <= 20) good.push([places.join('+'), rhythm].join(' '))
      assert(!d.leak)
      assert.equal(events.drafts(places, rhythm, false).leak, places.includes('device'))
    }
  assert.deepEqual(good, ['device+server pause', 'tab+device+server pause'])
})
test('exactly one set of switches gets all six guests onto the list', () => {
  const good = subsets(names(events.switches)).filter((on) => events.signup(on).made === 6)
  assert.deepEqual(good, [['once', 'kinds', 'labels', 'jump', 'draft']])
})

// ——— One Truth
test('numbers that are worked out are never wrong, whatever happens', () => {
  const deeds = [0, 1, 2, 3]
  for (const done of choices(deeds, 5)) {
    const e = state.evening([null, null, null], done)
    assert.equal(e.wrong, 0)
    assert(e.steps.every((s) => !s.wrong))
    // By hand: eight seats at the table, three slices for each person
    const seats = sum(e.party.map((g) => g.seats))
    assert.deepEqual(e.real, [e.party.length, 8 - seats, 3 * seats])
    // Written down, they're right as well, as long as nobody forgets a single update.
    assert.equal(state.evening([deeds, deeds, deeds], done).wrong, 0)
  }
  // Forget just one of twelve, and there’s an evening that goes wrong.
  assert(state.evening([deeds, [0, 1, 3], deeds], [2]).wrong > 0)
})
test('the page only says what stands in the data', () => {
  const again = state.readDinner(state.written(state.dinner))
  assert.deepEqual(JSON.parse(JSON.stringify(again.dinner)), state.dinner)
  assert.match(state.readDinner('{ "guests": [').say, /valid/)
  assert.match(state.readDinner('{}').say, /guests/)
  const more = { ...state.dinner, guests: [...state.dinner.guests, { name: 'Ada', brings: 'salad' }] }
  // One new guest changes four other places, and nobody had to look for them.
  assert.deepEqual(state.changed(state.dinner, more), ['count', 'missing', 'button', 'guest3'])
  assert.deepEqual(state.paint(more).twice, ['soup'])
  assert.equal(state.paint(more).free, 0)
})
test('each of the five things has exactly one home where nobody complains', () => {
  const good = choices([0, 1, 2, 3], 5).filter((w) => !state.living(w).wrong)
  assert.deepEqual(good, [[0, 1, 2, 3, 2]])
  for (const w of choices([0, 1, 2, 3], 5))
    for (const c of state.living(w).cells.flat()) assert(c.ok || c.say.length > 15)
})
test('there is one way to leave a trail that goes back as Mina expects', () => {
  const good = choices(
    state.ways.map(([k]) => k),
    3,
  ).filter((plan) => !state.backward(plan).surprises)
  assert.deepEqual(good, [['replace', 'push', 'push']])
  // An entry for each letter of “veg” makes for three extra presses.
  assert.equal(state.backward(['push', 'push', 'push']).presses, 6)
  assert.equal(state.backward(['replace', 'push', 'push']).presses, 3)
})
test('copied rows remember everything and cost little, and a painted sheet forgets', () => {
  const roll = dice(11)
  for (const how of ['row', 'all', 'same']) {
    const past = [state.blank()],
      pictures = [past[0].flat().join()]
    for (let n = 1; n <= 30; n++) {
      const spot = [Math.floor(roll() * 4), Math.floor(roll() * 7), 1 + Math.floor(roll() * 3)]
      past.push(state.dab(past.at(-1), ...spot, how))
      pictures.push(past.at(-1).flat().join())
      assert.equal(state.kept(past), how === 'row' ? 28 + 7 * n : how === 'all' ? 28 * (n + 1) : 28)
    }
    const intact = past.every((p, i) => p.flat().join() === pictures[i])
    assert.equal(intact, how !== 'same', how)
  }
})
test('three switches can say nonsense, and one word can’t', () => {
  const roll = dice(5)
  let nonsense = 0
  for (let i = 0; i < 300; i++) {
    let word = 'empty',
      flags = state.flagsOf(0)
    for (let k = 0; k < 8; k++) {
      const call = Math.floor(roll() * 4)
      word = state.nextWord(word, call)
      flags = state.flip3(flags, call)
      assert(state.words.includes(word))
      assert(state.sensible.includes(state.flagsFor[word]))
      nonsense += +!state.sensible.includes(state.flagsTo(flags))
    }
  }
  assert(nonsense > 300)
  for (let n = 0; n < 8; n++) assert.equal(state.flagsTo(state.flagsOf(n)), n)
})
test('five cures heal five phones, and the two shortcuts always leave one ill', () => {
  const good = subsets(names(state.cures)).filter((on) => state.phones(on).right === 5)
  assert.deepEqual(good, [['count', 'ids', 'address', 'copy', 'word']])
})

// ——— Talking to the Server
test('adding a field breaks nobody, and renaming one breaks the old apps', () => {
  const old = JSON.parse(talk.firstAnswer)
  const now = (d, months = 0) => talk.everyone(JSON.stringify(d), months)
  assert.equal(now({ ...old, day: 'Saturday', names: talk.three }).broken, 0)
  const { guests: _, ...less } = old
  const renamed = now({ ...less, day: 'Saturday', names: talk.three })
  assert.equal(renamed.broken, 2900)
  // After a year, some of them are still around.
  const later = now({ ...less, day: 'Saturday', names: talk.three }, 12).broken
  assert(later > 300 && later < 500, later)
  for (const m of [0, 3, 12, 36]) near(sum(now(old, m).list.map((a) => a.people)), 10000, 1)
  assert.equal(talk.everyone('{ "title": ', 0).broken, 10000)
})
test('the way there and back costs more than the data', () => {
  const need = ['dish', 'photo', 'cook']
  // By hand: 0.3 + 10 · 0.16 kB at 200 kB a second, after one round trip
  near(talk.tray(need, 'once', 200).time, 200 + 1.9 * 5, 1e-9)
  near(talk.tray(need, 'each', 200).time, 11 * 200 + 1.9 * 5, 1e-9)
  for (const on of subsets(names(talk.fields)))
    for (const rtt of [10, 100, 300]) {
      const [each, together, once] = ['each', 'together', 'once'].map((h) => talk.tray(on, h, rtt))
      assert(once.time < together.time && together.time < each.time)
      assert.deepEqual([each.trips, together.trips, once.trips], [11, 11, 1])
      if (!once.missing && !once.extra) assert.deepEqual(on, need)
    }
})
test('going on after the last one never repeats or skips, however much is written or removed', () => {
  const roll = dice(3)
  const trouble = { number: 0, after: 0 }
  for (const how of ['number', 'after'])
    for (let i = 0; i < 400; i++) {
      let f = talk.feed()
      for (let k = 0; k < 10; k++) {
        const x = roll()
        f = x < 0.5 ? talk.turn(f, how) : x < 0.8 ? talk.writes(f) : talk.removes(f)
      }
      const { repeated, skipped } = talk.readSoFar(f)
      trouble[how] += +(repeated + skipped.length > 0)
    }
  assert.equal(trouble.after, 0)
  assert(trouble.number > 100)
  // One new comment at the top pushes one from page 1 onto page 2.
  let f = talk.turn(talk.feed(), 'number')
  f = talk.turn(talk.writes(f), 'number')
  assert.equal(talk.readSoFar(f).repeated, 1)
})
test('whoever compares the answer with the question always ends with the right word', () => {
  const times = [100, 300, 500, 800, 1200]
  let wrong = 0
  for (const takes of choices(times, 3)) {
    for (const how of ['current', 'cancel']) assert.equal(talk.answers(takes, how).final, 'soup')
    assert.equal(talk.answers(takes, 'cancel').vain, 0)
    const any = talk.answers(takes, 'any'),
      last = [0, 250, 500].map((at, i) => at + takes[i])
    // Without a check, the slowest answer wins.
    if (new Set(last).size === 3)
      assert.equal(any.final, ['so', 'sou', 'soup'][last.indexOf(Math.max(...last))])
    wrong += +(any.final !== 'soup')
  }
  assert(wrong > 10)
})
test('showing the old list and asking in the background waits just once a day', () => {
  for (const fresh of talk.freshness)
    for (const after of ['wait', 'show'])
      for (const own of [true, false]) {
        const d = talk.day(fresh, after, own)
        assert.equal(d.views.length, talk.opens.length)
        assert(d.asked <= talk.opens.length + 1)
        if (after === 'show') assert.equal(d.waits, 1)
      }
  // Asking each time is always right, and always slow.
  const careful = talk.day(0, 'wait', false)
  assert.deepEqual([careful.asked, careful.waits, careful.stale], [11, 11, 0])
  // Ten hours on the shelf: two requests, at 8:00 and 18:05, and everything after the first news is old.
  const shelf = talk.day(600, 'wait', false)
  assert.deepEqual([shelf.asked, shelf.stale], [2, talk.opens.filter((t) => t > 20 / 60).length - 1])
})
test('three texts are enough to keep the changes of both, in either order', () => {
  const start = talk.kitchen()
  const noor = start.text.replace('2 onions', '3 onions'),
    ben = start.text + '\n1 cup of cream'
  const both = (how, first, second) => {
    let k = {
      ...start,
      noor: { ...start.noor, text: noor },
      ben: { ...start.ben, text: ben },
    }
    k = talk.save(k, first, how)
    return talk.save(k, second, how)
  }
  for (const [a, b] of [
    ['noor', 'ben'],
    ['ben', 'noor'],
  ]) {
    assert.deepEqual(talk.wrote(both('merge', a, b).text).sort(), ['1 cup of cream', '3 onions'])
    // The last one wins, and the first one doesn't hear about it.
    assert.equal(talk.wrote(both('last', a, b).text).length, 1)
    const refused = both('check', a, b)
    assert(refused[b].refused)
    const again = talk.save(talk.reconcile(refused, b), b, 'check')
    assert.deepEqual(talk.wrote(again.text).sort(), ['1 cup of cream', '3 onions'])
  }
  // Both changed the same line, so a person has to decide.
  assert.equal(talk.blend('a\nb', 'a\nc', 'a\nd').clash, 1)
  assert.equal(talk.blend('a\nb', 'a\nc', 'a\nc').clash, 0)
})
test('at eight, five phones agree only with a queue, numbers and a way to hear the news', () => {
  const all = names(talk.tools)
  for (const on of subsets(all)) {
    const end = talk.goLive(on).at(-1),
      agree = end.phones.filter((p) => talk.agrees(p)).length === 5 && talk.agrees(end.server),
      has = (t) => on.includes(t)
    const want =
      !has('lock') && has('queue') && has('number') && (has('poll') || (has('live') && has('catchup')))
    assert.equal(agree, want, on.join())
    // Asking every second works, too, but it takes thousands of messages.
    if (has('poll') && !has('lock')) assert(end.asked > 3000)
    else assert(end.asked < 100)
  }
})

// ——— Strangers at the Table
test('a sign-in that lives as long as somebody writes is the only one that suits everybody', () => {
  const good = []
  for (const limit of strangers.limits)
    for (const renew of [true, false])
      for (const ask of [true, false]) {
        const l = strangers.letter(limit, renew, ask)
        if (!l.lost && !l.stranger && !l.prompts) good.push([limit, renew].join(' '))
        assert.equal(l.lost > 0, l.expired && !ask)
      }
  // 40 minutes until it's sent, and 15 more until the next guest sits down
  assert.deepEqual([...new Set(good)], ['15 true'])
})
test('three separate locks keep the kitten page from ordering', () => {
  const good = []
  for (const [cookie] of strangers.cookies)
    for (const token of [true, false])
      for (const links of [true, false]) {
        const c = strangers.callers(cookie, token, links)
        if (!c.orders && c.works === 2) good.push([cookie, token, links].join(' '))
      }
  // Without orders by link, either the token or the cookie rule is enough. Strict breaks Ben’s link.
  assert.deepEqual(good, ['none true false', 'lax true false', 'lax false false'])
  assert.equal(strangers.callers('none', false, true).orders, 3)
})
test('a packed comment comes out of a program exactly as it was typed', () => {
  // The browser would run this line, so it's really run here: harmless comments, and no page around.
  const run = (how, comment) => {
    try {
      return new Function('let note\n' + strangers.written('script', how, comment) + '\nreturn note')()
    } catch {
      return 'broken'
    }
  }
  for (const { key } of strangers.packings)
    for (const comment of strangers.comments) {
      const how = strangers.lands('script', key, comment),
        note = run(key, comment)
      if (how === 'good') assert.equal(note, comment, key)
      if (how === 'odd') assert(note !== 'broken' && note !== comment, key)
      if (how === 'bad') assert.equal(note, 'broken', key + ' ' + comment)
    }
  assert.equal(strangers.lands('script', 'raw', '</script><p>hi'), 'bad')
  assert.equal(strangers.lands('script', 'json', '</script><p>hi'), 'good')
  assert(!strangers.written('script', 'json', '</script>').includes('</script'))
})
test('each place needs a packing of its own', () => {
  const keys = names(strangers.packings),
    places = names(strangers.spots)
  const good = choices(keys, 4).filter((plan) => {
    const h = strangers.harvest(Object.fromEntries(places.map((p, i) => [p, plan[i]])))
    return !h.bad && !h.odd
  })
  // Quotes don't matter in the text, so there both kinds work.
  assert.deepEqual(good, [
    ['angle', 'quotes', 'address', 'json'],
    ['quotes', 'quotes', 'address', 'json'],
  ])
  // No packing for the text helps against an address that is a program.
  assert.equal(strangers.lands('link', 'quotes', 'javascript:order(99)'), 'bad')
})
test('only the locked frame shows the map and can do nothing else', () => {
  const good = []
  for (const [way] of strangers.ways)
    for (const on of subsets(names(strangers.shields))) {
      const g = strangers.guest(way, on)
      if (g.map && !g.reach) good.push(way + ' ' + on.join('+'))
    }
  assert.equal(good.length, 4)
  assert(good.every((g) => g.startsWith('box') && g.includes('run')))
})
test('what leaves the browser is exactly what could be misused', () => {
  const good = subsets(strangers.goods.map((_, i) => i)).filter((server) => {
    const x = strangers.xray(server)
    return !x.leaks && !x.missing
  })
  assert.deepEqual(good, [[1, 2, 3, 4, 6]])
})
test('only sealed messages from the bank, counted once, give everybody the right ticket', () => {
  const good = []
  for (const trust of ['browser', 'bank'])
    for (const signed of [true, false])
      for (const once of [true, false])
        if (!strangers.till(trust, signed, once).wrong) good.push([trust, signed, once].join(' '))
  assert.deepEqual(good, ['bank true true'])
})
test('fifty minutes are enough for the four that count, and for no other choice', () => {
  const good = subsets(names(strangers.findings)).filter((on) => {
    const r = strangers.review(on)
    return r.risk <= 5 && r.minutes <= 50
  })
  assert.deepEqual(good, [['total', 'comment', 'other', 'map']])
})

// ——— Quick, Even on a Bus
test('no kitchen suits all four pages', () => {
  const hows = swift.kitchens.map(([k]) => k),
    plates = names(swift.dishes)
  const plan = (c) => Object.fromEntries(plates.map((p, i) => [p, c[i]]))
  for (const how of hows) {
    const m = swift.menu(plan([how, how, how, how]))
    assert(m.wrong + m.late > 0 || m.work > 8000, how)
  }
  const good = choices(hows, 4).filter((c) => {
    const m = swift.menu(plan(c))
    return !m.wrong && !m.late && m.work <= 8000
  })
  assert(good.length >= 1)
  // The recipe is cooked ahead of time in all of them, and the seating plan in the browser.
  for (const c of good) assert.deepEqual([c[0], c[3]], ['static', 'browser'])
})
test('the three numbers follow what a page does, with the limits the browsers use', () => {
  const all = names(swift.cares)
  const best = swift.vitals(300, 250, all)
  assert.deepEqual(best, { lcp: 600 + 1500, inp: 24, cls: 0 })
  assert.deepEqual(swift.vitals(300, 250, []), { lcp: 2800, inp: 274, cls: 0.3 })
  assert.deepEqual(
    [2500, 2501, 4000, 4001].map((n) => swift.grade('lcp', n)),
    ['good', 'warm', 'warm', 'bad'],
  )
  assert.deepEqual(
    [200, 201, 500, 501].map((n) => swift.grade('inp', n)),
    ['good', 'warm', 'warm', 'bad'],
  )
  assert.deepEqual(
    [0.1, 0.11, 0.25, 0.26].map((n) => swift.grade('cls', n)),
    ['good', 'warm', 'warm', 'bad'],
  )
})
test('the suitcase gets below 100 kB without leaving anybody out', () => {
  const fates = ['in', 'later', 'swap', 'out']
  let good = 0
  for (const plan of choices(fates, 8)) {
    const p = swift.pack(plan)
    if (p.start > 100 || p.broken.length) continue
    good++
    assert.equal(p.start >= 69, true)
    // The calendar of the browser is in all of them: nothing else saves enough.
    assert.equal(plan[3], 'swap')
  }
  assert(good > 0)
  assert.equal(swift.pack(Array(8).fill('in')).start, sum(swift.things.map((t) => t.kb)))
})
test('tiles fill the whole suitcase, each as large as it is heavy', () => {
  const items = swift.things.map((t, i) => ({ i, kb: t.kb })),
    all = sum(items.map((t) => t.kb))
  const list = swift.tiles(items, 0, 0, 100, 60)
  assert.equal(list.length, items.length)
  for (const t of list) near(t.w * t.h, (6000 * swift.things[t.i].kb) / all, 1e-6)
  for (const a of list)
    for (const b of list)
      if (a !== b)
        assert(
          a.x + a.w <= b.x + 1e-6 ||
            b.x + b.w <= a.x + 1e-6 ||
            a.y + a.h <= b.y + 1e-6 ||
            b.y + b.h <= a.y + 1e-6,
        )
})
test('a finger only hits the wrong button when something pushes', () => {
  const keys = names(swift.late)
  for (const c of choices(['push', 'space', 'over'], 3)) {
    const plan = Object.fromEntries(keys.map((k, i) => [k, c[i]])),
      s = swift.shifts(plan)
    if (!c.includes('push')) assert.deepEqual([s.score, s.wrong], [0, 0])
    else assert(s.score > 0)
    // The button is only missed for as long as it takes from looking to pressing.
    assert(s.wrong * 100 <= swift.late.length * swift.reach + 300, c.join())
  }
  const worst = swift.shifts({ photo: 'push', letters: 'push', notice: 'push' })
  assert(worst.score > 0.25 && worst.wrong > 0)
})
test('a window onto ten thousand rows builds a handful and never leaves a hole', () => {
  for (let top = 0; top <= 10000 * swift.rowHeight - swift.tall; top += 997) {
    const w = swift.windowed(10000, false, 4, top, 0)
    // Everything that can be seen is there.
    assert(w.first * swift.rowHeight <= top)
    assert(w.last * swift.rowHeight >= top + swift.tall)
    assert(w.built <= 8 + 2 * 4)
  }
  assert.equal(swift.windowed(10000, true, 0, 0, 9).built, 10000)
  assert.equal(swift.windowed(10000, false, 3, 0, 9).gap, 6)
})
test('an open tab survives the week without an old file for longer than two days', () => {
  const good = []
  for (let keep = 0; keep <= 7; keep++)
    for (let back = 0; back <= 7; back++)
      for (const [news] of swift.manners) {
        const w = swift.oldTab(keep, back, news)
        if (!w.errors && !w.lost && keep <= 2) good.push([keep, back, news])
      }
  assert(good.length)
  // Never the way that reloads in the middle of a sentence
  for (const [, back, news] of good) assert(news !== 'force' && back >= 3)
  assert(good.some(([keep, back, news]) => keep === 1 && back === 3 && news === 'turn'))
  assert.equal(swift.oldTab(0, 0, 'force').lost, 1)
})
test('with three courtesies, the focus is never lost, whatever keys are pressed', () => {
  const all = names(swift.courtesies),
    roll = dice(17)
  const wander = (on) => {
    let d = swift.desk()
    for (let k = 0; k < 40; k++)
      d = swift.hit(d, ['Tab', 'Tab', 'Enter', 'Esc'][Math.floor(roll() * 4)], on)
    return d
  }
  for (let i = 0; i < 300; i++) {
    const d = wander(all)
    assert.equal(d.lost, 0)
    assert(d.focus && d.heard)
  }
  // Leave out one of the two that move the focus, and sooner or later it's gone.
  for (const on of [all.slice(1), all.slice(0, 2)])
    assert(sum(Array.from({ length: 50 }, () => wander(on).lost)) > 0, on.join())
})
test('sixty minutes are enough for dinner at eight, if they go to the right repairs', () => {
  const good = subsets(names(swift.repairs)).filter((on) => {
    const e = swift.eight(on)
    return (
      !e.twice && !e.stale && e.first <= 1000 && e.photo <= 1200 && e.program <= 1500 && e.minutes <= 60
    )
  })
  assert.deepEqual(good, [
    ['server', 'split', 'photos', 'number', 'truth', 'front'],
    ['server', 'split', 'photos', 'lock', 'number', 'truth', 'front'],
  ])
  // A gray button alone doesn't help against a lost answer.
  assert.equal(swift.eight(['lock']).twice, 1)
})
