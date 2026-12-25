import test from 'node:test'
import assert from 'node:assert/strict'
import * as signals from '../src/sims/signals.ts'
import * as routes from '../src/sims/routes.ts'
import * as names from '../src/sims/names.ts'
import * as delivery from '../src/sims/delivery.ts'
import * as letters from '../src/sims/letters.ts'
import * as trust from '../src/sims/trust.ts'
import * as quick from '../src/sims/quick.ts'
import { session } from '../src/run/shell.ts'
import { online } from '../src/net/web.ts'
import { printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)

// ——— What a click sets off
test('every pulled plug stops the visit at its own errand', () => {
  const fine = signals.visit([])
  assert(fine.words && fine.pictures && fine.stops.every((s) => s.ok))
  assert.equal(fine.ms, sum(fine.stops.map((s) => s.ms)))
  assert(signals.visit([], true).ms < fine.ms)
  const errors = ['wifi', 'names', 'lock', 'shop'].map((h) => signals.visit([h]).error)
  assert.equal(new Set(errors).size, 4)
  const plain = signals.visit(['photos'])
  assert(plain.words && !plain.pictures)
})
test('a shared line overflows as often as the binomial distribution says', () => {
  // Counted out by hand for twelve homes: 11 or 12 of them busy at the same time
  near(signals.share(12, 0.5), (100 * (12 + 1)) / 2 ** 12, 1e-9)
  assert.equal(signals.share(10, 0.9), 0)
  assert(signals.share(35, 0.1) < 0.1 && signals.share(60, 0.1) > 3)
  let full = 0
  for (let seed = 1; seed <= 4000; seed++)
    if (signals.moment(60, 0.1, seed).filter(Boolean).length > signals.room) full++
  near(full / 40, signals.share(60, 0.1), 1.2, 'drawn at random:')
})
test('light sets the times over sea and through a satellite', () => {
  const { km, cable, sky } = signals.orbit('atlantic', 35786)
  near(km, 5570, 15)
  // There and back through glass, on a way that's 15% longer than the straight line
  near(cable, (2 * km * 1.15) / 200, 0.5)
  // Up, down, and the same with the answer
  assert(sky > (4 * 35786) / 299.8 && sky < 520)
  assert(signals.orbit('atlantic', 550).sky < cable)
  assert.equal(signals.haul('fiber', 'photo', 40).first, 0.48)
  const last = (way) => signals.haul(way, 'archive').last
  assert(last('van') < last('fiber'))
})
test('Wi-Fi gets weaker with walls and distance, and the fast band suffers more', () => {
  const at = (x, y, band) => signals.signal([0, 0], x, y, band)
  assert(at(1, 1, 'low') > at(5, 1, 'low') && at(5, 1, 'low') > at(11, 7, 'low'))
  assert(at(1, 1, 'high') - at(11, 7, 'high') > at(1, 1, 'low') - at(11, 7, 'low'))
  for (let x = 0; x < signals.flat.w; x++)
    for (let y = 0; y < signals.flat.h; y++)
      for (const band of ['low', 'high'])
        assert(signals.best([[0, 0], [11, 7]], x, y, band) >= at(x, y, band)) // prettier-ignore
})
test('labels cost 80 bytes for each packet, however little is inside', () => {
  for (const bytes of [1, 700, 1438, 1439, 9000]) {
    const p = signals.pack(bytes)
    assert.equal(sum(p.sizes), bytes)
    assert.equal(p.extra, 80 * Math.ceil(bytes / signals.biggest))
    assert.equal(p.all, bytes + p.extra)
  }
})
test('meeting others directly is cheaper and faster than paying a carrier', () => {
  const deal = (exchange, shelf) => signals.peers({ exchange, shelf })
  const [none, meet, both] = [deal(false, false), deal(true, false), deal(true, true)]
  assert(none.cost > meet.cost && meet.ms < none.ms && both.ms < meet.ms)
  for (const d of [none, meet, both]) near(sum(d.rows.map((r) => r.gigs)), 10, 1e-9)
})
test('trouble on the first meters shows up in every row behind it', () => {
  const calm = { oven: false, upload: false, evening: false },
    none = { cable: false, polite: false, near: false }
  assert.equal(signals.choppy(calm, none).quality, 100)
  for (const what of Object.keys(calm)) {
    const { upto, quality } = signals.choppy({ ...calm, [what]: true }, none)
    assert(quality < 90, what)
    for (const k of ['ms', 'shake', 'loss']) assert(upto[0][k] <= upto[1][k] && upto[1][k] <= upto[2][k])
  }
  assert.equal(signals.choppy({ ...calm, oven: true }, { ...none, cable: true }).upto[0].loss, 0)
})

// ——— Addresses and routes
test('addresses and numbers turn into each other', () => {
  for (const ip of ['0.0.0.0', '10.4.7.192', '192.168.1.23', '255.255.255.255'])
    assert.equal(routes.toAddress(routes.toNumber(ip)), ip)
  assert(!routes.isAddress('275.3.6.28') && !routes.isAddress('1.2.3') && routes.isAddress('1.2.3.4'))
  const kind = (ip) => routes.kindOf(routes.toNumber(ip)).kind
  assert.deepEqual(['10.9.9.9', '172.16.0.1', '192.168.0.9'].map(kind), Array(3).fill('private'))
  assert.equal(kind('172.32.0.1'), kind('8.8.8.8'))
  assert.notEqual(kind('127.0.0.1'), kind('8.8.8.8'))
})
test('a block that is cut and joined again is the same block', () => {
  const all = [{ at: 0, bits: 24 }]
  const cut = routes.halve(routes.halve(all, 0), 1)
  assert.equal(sum(cut.map((b) => routes.sizeOf(b.bits))), 256)
  assert.deepEqual(routes.join(routes.join(cut, 1), 0), all)
  const need = { guests: 100, office: 50, tills: 20, cameras: 10 }
  assert.equal(routes.seat(all, need).served, 1)
  // 128, 64, 32 and 32
  const four = routes.halve(cut, 2)
  assert.equal(routes.seat(four, need).served, 4)
  assert.deepEqual(four.map((b) => routes.usable(b.bits)), [126, 62, 30, 30]) // prettier-ignore
})
test('no address is ever lent to two people at the same time', () => {
  for (const lease of routes.terms) {
    const { guests, away, asked } = routes.cafe(150, 60, lease)
    assert.equal(guests.length + away.length, 150)
    assert(asked >= guests.length)
    for (const [i, a] of guests.entries())
      for (const b of guests.slice(i + 1))
        assert(a.slot !== b.slot || a.free <= b.from || b.free <= a.from, 'minute ' + b.from)
  }
  const away = (lease) => routes.cafe(150, 60, lease).away.length
  assert(away(1440) > 60 && away(30) === 0)
})
test('the router finds the right device by its note, and strangers only by a rule', () => {
  let notes = routes.write([], 'laptop', 50000)
  const other = Object.keys(routes.home).find((k) => k !== 'laptop')
  notes = routes.write(notes, other, 50000)
  assert.notEqual(notes[0].door, notes[1].door)
  assert.equal(routes.deliver(notes, notes[0].door, false), 'laptop')
  assert.equal(routes.deliver(notes, notes[1].door, false), other)
  assert.equal(routes.deliver(notes, routes.gameDoor, false), undefined)
  assert(routes.deliver(notes, routes.gameDoor, true))
})
test('racing both ways costs a head start instead of a long wait', () => {
  const race = { six: 20, four: 30, lead: 250, broken: true }
  assert.equal(routes.eyes({ ...race, both: true }).total, 280)
  assert(routes.eyes({ ...race, both: false }).total > routes.patience)
  assert.equal(routes.eyes({ ...race, both: true, broken: false }).winner, 'six')
})
test('the longest match wins, whatever the order of the rows', () => {
  const to = (ip, rows = routes.table) => routes.lookup(rows, routes.toNumber(ip)).best?.to
  assert.deepEqual(
    ['10.4.7.9', '10.4.8.1', '10.9.0.1', '8.8.8.8'].map((ip) => to(ip)),
    ['Lab', 'Warehouse', 'Main office', 'Internet'],
  )
  assert.equal(to('10.4.7.9', [...routes.table].reverse()), 'Lab')
  assert.equal(to('8.8.8.8', routes.table.filter((r) => r.bits)), undefined) // prettier-ignore
})
test('a smaller block wins everywhere, unless carriers check signatures', () => {
  assert.equal(routes.rumor('none', 'whole', false, 9).wrong, 0)
  const same = routes.rumor('same', 'whole', false, 9).wrong
  assert(same > 0 && same < 9)
  assert.equal(routes.rumor('part', 'whole', false, 9).wrong, 9)
  assert.equal(routes.rumor('part', 'halves', false, 9).wrong, 0)
  assert.equal(routes.rumor('part', 'whole', true, 9).wrong, 0)
})
test('traffic finds another way around a broken cable, or the city is cut off', () => {
  const sound = routes.world([])
  assert.deepEqual([sound.offline, sound.full], [[], []])
  const cut = routes.world(['Lisbon–Lagos'])
  assert(cut.offline.includes('Lagos'))
  const fixed = Object.keys(routes.spares).filter((s) => {
    const w = routes.world(['Lisbon–Lagos'], s)
    return !w.offline.length && !w.full.length
  })
  assert(fixed.length >= 1 && fixed.length < Object.keys(routes.spares).length)
})

// ——— Names
test('an address is taken apart without losing a character', () => {
  for (const text of [
    'https://shop.example/lamps?color=red#prices',
    'http://shop.example:8080/',
    'https://tea.example',
  ])
    assert.equal(names.pieces(text).map(([, part]) => part).join(''), text) // prettier-ignore
  const got = names.read('https://shop.example/lamps?color=blue#reviews')
  assert.equal(got.sent, '/lamps?color=blue')
  assert.equal(got.jump, 'reviews')
  assert(got.list.length && got.list.every((l) => l.color === 'blue'))
})
test('the resolver asks less the more it remembers', () => {
  const first = names.find('shop.example', [], 0)
  assert.deepEqual(first.asks.map((a) => a.to), ['root', 'zone', 'shop']) // prettier-ignore
  const count = (name, at) => names.find(name, first.memos, at).asks.length
  assert.equal(count('shop.example', 60), 0)
  assert.equal(count('shop.example', names.spells.number + 1), 1)
  assert.equal(count('shop.example', names.spells.servers + 1), 2)
  assert.equal(count('shop.example', names.spells.zone + 1), 3)
  assert.equal(count('tea.example', 60), 2)
})
test('old answers run out within one keeping time', () => {
  for (const ttl of names.lives) {
    const at = names.switchAt(ttl)
    assert.equal(at.length, names.watchers.length)
    assert(at.every((t) => t >= 1 && t <= ttl))
    near(names.perHour(ttl), (8 * 60) / ttl, 0.5)
  }
  assert.equal(names.move({ lead: 0, keep: 0 }), 4800)
  assert.equal(names.move({ lead: 24, keep: 1 }), 0)
  assert(names.move({ lead: 24, keep: 0 }) < 100)
  for (let t = 0; t < 24; t++)
    assert(names.oldShare({ lead: 6, keep: 0 }, t + 1) <= names.oldShare({ lead: 6, keep: 0 }, t))
})
test('a broken zone fails four testers, and the right records please them all', () => {
  assert.equal(names.testers(names.broken).filter((t) => t.ok).length, 0)
  const keys = Object.keys(names.rows)
  const all = (i, zone) =>
    i === keys.length
      ? [zone]
      : names.rows[keys[i]].options.flatMap((o) => all(i + 1, { ...zone, [keys[i]]: o }))
  const good = all(0, {}).filter((z) => names.testers(z).every((t) => t.ok))
  assert(good.length >= 1 && good.length <= 4, good.length + ' solutions')
})
test('the nearest center answers, and a dead one is only left out if somebody checks', () => {
  const mean = (how) => names.answers(how, [], true).ping
  assert(mean('near') < mean('turns') && mean('near') < mean('one'))
  const served = (checks) => names.answers('near', ['Frankfurt'], checks).goes.filter((g) => g.ok).length
  assert.equal(served(true), names.crowd.length)
  assert(served(false) < names.crowd.length)
})
test('the owner of a name is found from the right', () => {
  const of = (name) => names.owner(name).owner
  assert.equal(of('mybank.example.help-desk.example'), 'help-desk.example')
  assert.equal(of('login.mybank.example'), 'mybank.example')
  assert.equal(of('shop.co.uk'), 'shop.co.uk')
  assert(names.owner('myb\u0430nk.example').odd.length)
})

// ——— Delivery
test('a firewall hides what runs, and only the right doors stay open', () => {
  const doors = (rule, runs = true) => Object.fromEntries(delivery.list.map((k) => [k, { runs, rule }]))
  assert.equal(delivery.knock({ runs: true, rule: 'all' }, 'stranger'), 'open')
  assert.equal(delivery.knock({ runs: false, rule: 'all' }, 'stranger'), 'refused')
  assert.equal(delivery.knock({ runs: true, rule: 'office' }, 'stranger'), 'silent')
  assert.equal(delivery.knock({ runs: true, rule: 'office' }, 'office'), 'open')
  assert(delivery.safe(doors('all')).leaks >= 3)
  assert(!delivery.safe(doors('none')).shop)
})
test('each lost packet arrives in the end, and the last one costs the most', () => {
  const calm = delivery.ship([])
  assert.equal(calm.late, 0)
  const all = Array.from({ length: 8 }, (_, n) => delivery.ship([n]))
  for (const { sent, came, handed } of all) {
    assert.equal(sent.length, 9)
    assert(came.every(Number.isFinite))
    // The program gets its bytes in order, so its times never go back.
    handed.forEach((t, n) => assert(t >= came[n] && (!n || t >= handed[n - 1])))
  }
  // With three followers, the receipts give a gap away. The last three need the clock.
  const late = all.map((s) => s.late)
  assert(Math.max(...late.slice(0, 5)) < 110 && Math.min(...late.slice(5)) > 250, late.join(' '))
})
test('a line is only full if enough is on its way', () => {
  const small = delivery.flow(64, 200, 100)
  // 64 kilobytes for each round trip of a fifth of a second
  near(small.rate, (64 * 8) / 200, 0.01)
  assert.equal(delivery.flow(2500, 200, 100).rate, 100)
  assert.equal(delivery.flow(6000, 20, 100).rate, 100)
})
test('polite downloads share fairly, and a greedy one takes nearly all', () => {
  for (const n of [2, 3, 5]) assert(delivery.crowd(n, 'polite', false).fair > 95, n + ' polite')
  assert(delivery.crowd(3, 'greedy', false).fair < 50)
  assert(delivery.crowd(3, 'greedy', true).fair >= 90)
})
test('skipping what is late keeps a game closer to the truth', () => {
  for (const loss of [5, 10, 20]) {
    const [wait, skip] = ['wait', 'skip'].map((w) => delivery.race(w, loss, 100))
    assert(skip.worst < wait.worst && skip.mean < wait.mean, loss + '%')
    assert.equal(wait.missing, skip.missing)
  }
})
test('over TCP one gap stops three files, and over QUIC only its own', () => {
  for (let n = 1; n <= 9; n++) {
    const [tcp, quic] = ['tcp', 'quic'].map((road) => delivery.weave([n], road, false))
    assert(tcp.blocked >= quic.blocked && quic.blocked <= 1, 'packet ' + n)
    tcp.done.forEach((t, i) => assert(quic.done[i] <= t))
  }
  const move = (road) => delivery.weave([], road, true).total
  assert(move('quic') < move('tcp'))
})
test('a wise player with some reserve never freezes', () => {
  const calm = delivery.concert({ level: 3, wise: true, ahead: 12 })
  assert.equal(calm.stalled, 0)
  assert(calm.quality >= 3 && calm.behind <= 12)
  assert(delivery.concert({ level: 3, wise: false, ahead: 4 }).stalled > 10)
  assert.equal(delivery.concert({ level: 0, wise: false, ahead: 4 }).stalled, 0)
})

// ——— Letters
test('the server by hand is as strict as a real one', () => {
  const write = (...lines) => letters.answer(lines.join('\n'))
  assert.equal(write('GET /lamps HTTP/1.1', 'Host: shop.example', '', '').status, 200)
  assert.equal(write('GET / HTTP/1.1', '', '').status, 400)
  assert(write('GET / HTTP/1.1', 'Host: shop.example').wait)
  assert.equal(write('GET /moon HTTP/1.1', 'Host: shop.example', '', '').status, 404)
  const [full, head] = ['GET', 'HEAD'].map((v) => write(v + ' / HTTP/1.1', 'Host: shop.example', '', ''))
  assert.equal(head.body, '')
  assert.deepEqual(head.heads, full.heads)
  // The length that's announced is the number of bytes that follow.
  const said = +full.heads.find((h) => h.startsWith('Content-Length')).split(': ')[1]
  assert.equal(said, new TextEncoder().encode(full.body).length)
})
test('a search engine empties an album whose delete button is a GET', () => {
  const visit = (drop) => letters.harm(letters.use(letters.album(), 'crawl', 'POST', drop))
  assert.equal(visit('GET').lost, 6)
  assert.equal(visit('POST').lost + visit('DELETE').lost, 0)
  const twice = (like) => {
    const once = letters.use(letters.album(), 'like', like, 'DELETE')
    return letters.harm(letters.use(once, 'again', like, 'DELETE')).extra
  }
  assert(twice('POST') > 0)
  assert.equal(twice('PUT'), 0)
})
test('every situation has a code, and every code is explained', () => {
  const seen = new Set()
  for (const path of ['/lamps', '/old-lamps', '/lamb', '/orders', '/staff'])
    for (const send of ['read', 'form', 'broken'])
      for (const shop of ['fine', 'bug', 'full'])
        for (const flags of [0, 1, 2, 3, 4, 5, 6, 7]) {
          const [known, copy, often] = [1, 2, 4].map((b) => !!(flags & b))
          seen.add(letters.decide({ path, send, shop, known, copy, often }))
        }
  assert.deepEqual([...seen].sort().map(String), Object.keys(letters.meaning).sort())
})
test('signposts lead home, run in circles, or cost a round trip each', () => {
  assert.deepEqual(letters.follow([1, 2, 4, 0, -1], 3).way, [3, 0, 1, 2, 4])
  assert(letters.follow([1, 0, 4, 0, -1], 0).loop)
  assert.equal(letters.guide([1, 0, 4, 0, -1]).lost, 3)
  assert.equal(letters.guide([4, 4, 4, 4, -1]).worst, 1)
})
test('what a form packs can be unpacked again', () => {
  const form = { name: 'Zoé & Tom', text: '2+2=4 \u{1F319}', photo: false }
  const line = letters.wrap(form, 'url')
  assert.deepEqual(Object.fromEntries(new URLSearchParams(line.body)), {
    name: form.name,
    text: form.text,
  })
  const json = letters.wrap(form, 'json')
  assert.equal(JSON.parse(json.body).text, form.text)
  assert.equal(json.size, new TextEncoder().encode(JSON.stringify(JSON.parse(json.body))).length)
  assert(letters.wrap(form, 'parts').body.includes('\n\n' + form.text + '\n'))
})
test('the tea shop serves its API and asks for a key before it changes', () => {
  const call = (method, path, body = '', key = true, left = 9) =>
    letters.serve(letters.teas, { method, path, body, key }, left)
  assert.equal(call('GET', '/teas/3', '', false).json.name, 'Sencha')
  assert.equal(call('DELETE', '/teas/3', '', false).status, 401)
  assert.equal(call('DELETE', '/teas/3').list.length, 4)
  assert.equal(call('GET', '/teas/99').status, 404)
  assert.equal(call('GET', '/teas', '', true, 0).status, 429)
  assert.deepEqual(call('GET', '/teas?country=Japan').json.map((t) => t.id), [3, 4]) // prettier-ignore
  assert.equal(call('PATCH', '/teas/3', '{"price": 5}').list[2].name, 'Sencha')
  assert.equal(call('PUT', '/teas/3', '{"price": 5}').list[2]?.name, undefined)
  assert.equal(letters.teas[2].price, 6)
})
test('one number for one wish is charged once, however often it is sent', () => {
  for (const fault of ['none', 'ask', 'answer', 'slow'])
    for (const tries of [1, 2, 3, 4]) {
      assert(letters.order(fault, tries, 'same').charged <= 1, fault)
      assert(letters.order(fault, tries, 'fresh').charged >= letters.order(fault, tries, 'same').charged)
    }
  assert(letters.order('answer', 3, 'none').charged > 1)
  assert(letters.order('answer', 3, 'same').knows)
  assert(!letters.order('answer', 1, 'same').knows)
})

// ——— Trust
test('each lock hides one more thing from the café', () => {
  const open = { lock: false, ask: false, hello: false, vpn: false }
  const look = (c) => trust.see('cafe', { ...open, ...c })
  assert(look({}).words && look({}).page)
  const locked = look({ lock: true })
  assert(!locked.words && !locked.page && locked.site)
  assert.equal(look({ lock: true, ask: true, hello: true }).site, null)
  assert.equal(trust.see('site', { ...open, lock: true, ask: true, hello: true }).words, true)
})
test('both sides mix the same secret, and a listener needs longer with every digit', () => {
  for (let size = 0; size < trust.primes.length; size++) {
    const { p, g, a, b, A, B, one, two } = trust.agree(size, 6, 15)
    assert.equal(one, two)
    assert.equal(A, trust.power(g, a, p))
    assert.equal(trust.power(B, a, p), one)
  }
  const { p, A, a } = trust.agree(0, 6, 15)
  assert.equal(BigInt(trust.crack(p, A)), a)
  const years = trust.primes.map((_, i) => trust.agree(i, 6, 15).years)
  for (let i = 1; i < years.length; i++) assert(years[i] > years[i - 1])
})
test('a certificate covers its names, one level of a star, and not a day more', () => {
  const paper = { names: ['shop.example', '*.shop.example'], signer: 'known', life: 90, age: 3 }
  for (const [name, fine] of [
    ['shop.example', true],
    ['www.shop.example', true],
    ['eu.pay.shop.example', false],
    ['tea.example', false],
  ])
    assert.equal(trust.inspect(paper, name) === '', fine, name)
  assert(trust.inspect({ ...paper, age: 91 }, 'shop.example'))
  assert(trust.inspect({ ...paper, life: 398 }, 'shop.example'))
  assert(trust.inspect({ ...paper, signer: 'self' }, 'shop.example'))
  assert.equal(trust.inspect({ ...paper, signer: 'firm' }, 'shop.example', true), '')
})
test('a copy of the bank gets everything that can be typed, and nothing from a passkey', () => {
  const thief = (login, hurry) => trust.trap({ fake: true, hurry, login }).thief
  assert(thief('word', false) && thief('code', false))
  assert(!thief('manager', false) && thief('manager', true))
  assert(!thief('passkey', false) && !thief('passkey', true))
  for (const login of ['word', 'code', 'manager', 'passkey'])
    assert(trust.trap({ fake: false, hurry: false, login }).inside, login)
})
test('a careful cookie goes only where it should', () => {
  const careful = { life: 'month', secure: true, hidden: true, site: 'Lax', wide: false }
  const got = Object.entries(trust.sends(careful)).filter(([, y]) => y).map(([k]) => k) // prettier-ignore
  assert.deepEqual(got, ['next', 'restart', 'link'])
  assert(!trust.sends({ ...careful, site: 'None', secure: false }).embed)
  assert.match(trust.write(careful), /Max-Age=\d+; Secure; HttpOnly; SameSite=Lax$/)
})
test('the fence holds back readers, not letters', () => {
  const [self, shop, game] = trust.askers
  const ask = (who, gate, deed = 'read') => trust.fence(who, deed, gate, true)
  assert(ask(self, 'none').reads && !ask(shop, 'none').reads)
  assert(ask(shop, 'none').goes)
  assert(ask(shop, 'shop').reads && !ask(game, 'shop').reads)
  // The star is refused together with a login, and an echo lets everybody in.
  assert(!ask(game, 'star').reads && ask(game, 'mirror').reads)
})
test('no comment runs once its signs are written differently', () => {
  const nasty = [
    '<script>steal()</script>',
    '<scr<script>ipt>steal()</scr</script>ipt>',
    '<img src=x onerror=steal()>',
    '<b>loud</b>',
    'I <3 lamps & tea',
  ]
  const runs = (care) => nasty.map((n) => trust.render(n, care).runs > 0)
  assert.deepEqual(runs('raw'), [true, false, true, false, false])
  assert.deepEqual(runs('filter'), [false, true, true, false, false])
  for (const n of nasty) {
    const { exact, runs, html } = trust.render(n, 'escape')
    assert(exact && !runs && !/[<>]/.test(html), n)
  }
})
test('some small set of protections stops all six attacks', () => {
  const keys = Object.keys(trust.shields)
  const sets = Array.from({ length: 2 ** keys.length }, (_, n) => keys.filter((_, i) => n & (1 << i)))
  const stopped = (r) => r.stopped.size ?? Object.keys(r.stopped).length
  const full = sets.map((s) => [s, trust.fort(s)]).filter(([, r]) => stopped(r) === 6)
  const least = Math.min(...full.map(([, r]) => r.bother))
  assert(least <= 2 && full.length >= 1, least)
  assert.equal(stopped(trust.fort([])), 0)
})

// ——— Quick
test('the order of a page matters more on a slow line', () => {
  const bad = { script: 'block', hero: 'script', photo: 'huge', rest: 'all', widget: 'early' },
    good = { script: 'defer', hero: 'first', photo: 'fit', rest: 'lazy', widget: 'late' }
  const saved = quick.lines.map((_, line) => {
    const [before, after] = [bad, good].map((p) => quick.waterfall(p, line))
    assert(after.words <= before.words && after.picture < before.picture)
    assert(before.end >= before.picture)
    return before.picture - after.picture
  })
  assert(saved[0] > saved[1] && saved[1] > saved[2])
})
test('a week of visits: never old, never twice', () => {
  const all = quick.cached('never', 'never', false),
    best = quick.cached('ask', 'year', true),
    stale = quick.cached('year', 'year', false)
  assert.deepEqual([all.old, all.big], [0, 8])
  assert.deepEqual([best.old, best.torn, best.big], [0, 0, 2])
  assert(stale.old > 0 && stale.kb < best.kb && best.kb < all.kb / 3)
})
test('copies nearby shorten the longest way, but not for a page of one’s own', () => {
  const none = quick.edges([], false),
    three = quick.edges(quick.sites.slice(0, 3), false)
  assert(three.mean < none.mean && three.slowest <= none.slowest)
  assert.equal(quick.edges(quick.sites, true).rows.length, quick.readers.length)
  assert(quick.edges(quick.sites, true).slowest > quick.edges(quick.sites, false).slowest)
})
test('squeezed text comes back letter by letter', () => {
  for (const text of [
    'Row, row, row your boat',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    '<li>Assam</li><li>Sencha</li><li>Matcha</li>',
    'k3$Qz!',
    '',
  ])
    for (const reach of [10, 200]) {
      const { tokens, before, after } = quick.squeeze(text, reach)
      let back = ''
      for (const t of tokens)
        if (t.back) for (let i = 0; i < t.text.length; i++) back += back[back.length - t.back]
        else back += t.text
      assert.equal(back, text)
      assert(after <= before)
    }
})
test('asking for everything at once never loses to one by one', () => {
  for (const files of [1, 6, 24, 60])
    for (const kb of [2, 8, 60]) {
      const { slow, fast, old } = quick.multiplex({ files, kb, trip: 100, doors: 6 })
      assert.equal(old.length, files)
      assert(fast <= slow + 1e-9, files + ' files of ' + kb)
    }
  const { slow, fast } = quick.multiplex({ files: 6, kb: 8, trip: 100, doors: 6 })
  near(slow, fast, slow * 0.05)
})
test('news arrives once, and a gap is only filled if the phone says where it stopped', () => {
  for (const bell of ['poll', 'long', 'stream', 'socket']) {
    assert.equal(quick.doorbell(bell, 5, false, false).missed, 0, bell)
    assert.equal(quick.doorbell(bell, 5, true, true).missed, 0, bell)
  }
  assert(quick.doorbell('stream', 5, true, false).missed > 0)
  assert(quick.doorbell('stream', 5, false, false).wait < quick.doorbell('poll', 5, false, false).wait)
  assert(quick.doorbell('poll', 1, false, false).asks > quick.doorbell('poll', 10, false, false).asks)
})
test('orders from the tunnel arrive exactly once with a tray and a number', () => {
  const trip = (kit) => {
    let r = quick.board
    for (let i = 0; i < 60; i++) {
      if ([20, 32, 50, 80].includes(r.x)) r = quick.send(r, kit)
      r = quick.ride(r, kit)
    }
    return r.orders.map((o) => o.copies)
  }
  assert.deepEqual(trip({ shell: true, tray: true, number: true }), [1, 1, 1, 1])
  assert.deepEqual(trip({ shell: false, tray: false, number: false }), [1, 1, 0, 1])
  assert(Math.max(...trip({ shell: true, tray: true, number: false })) === 2)
})
test('every improvement helps the visitor from Sydney', () => {
  const total = (on) => sum(quick.journey('Sydney', on).first.map((l) => l.ms))
  const start = total([])
  for (const one of ['quic', 'edge', 'squeeze', 'photo']) assert(total([one]) < start, one)
  assert(total(Object.keys(quick.boosts)) < start / 4)
  const next = (on) => sum(quick.journey('Sydney', on).again.map((l) => l.ms))
  assert(next(['cache']) < next([]) / 2)
})

// ——— The network behind the programs
const shell = (...world) => {
  const s = session(world.join('\n'))
  return (line) =>
    s
      .type(line)
      .map((e) => e.out ?? e.error?.text ?? '')
      .join('\n')
}
test('the shell looks names up, remembers them, and follows nicknames', () => {
  const ask = shell(
    '@ns shop.example ns1.shop.example',
    '@name shop.example A 203.0.113.10 300',
    '@name www.shop.example CNAME shop.example 3600',
    '@name shop.example MX 10 mail.shop.example 3600',
    '@cached shop.example A 198.51.100.7 60',
  )
  assert.match(ask('dig +short shop.example'), /198\.51\.100\.7/)
  assert.match(ask('dig +short @ns1.shop.example shop.example'), /203\.0\.113\.10/)
  assert.match(ask('dig shop.example MX'), /mail\.shop\.example/)
  assert.match(ask('dig nobody.example'), /NXDOMAIN/)
  assert.match(ask('dig www.shop.example CNAME'), /CNAME\s+shop\.example/)
})
test('ping, traceroute and curl tell three kinds of trouble apart', () => {
  const ask = shell(
    '@name shop.example A 203.0.113.10 300',
    '@name quiet.example A 203.0.113.66 300',
    '@name old.example A 203.0.113.12 300',
    '@route 203.0.113.10 router.home/192.168.1.1/2 * shop.example/203.0.113.10/21',
    '@dead 203.0.113.66',
    '@loss 203.0.113.10 25',
    '@web https://shop.example/ 200 Lamps',
    '@web https://old.example/ 200 Old',
    '@web https://shop.example/old 301',
    '@head https://shop.example/old Location: https://shop.example/',
    '@cert old.example 2020-01-01',
  )
  assert.match(ask('ping -c 4 shop.example'), /25% packet loss/)
  assert.match(ask('ping -c 2 quiet.example'), /100% packet loss/)
  assert.match(ask('traceroute shop.example'), /2\s+\* \* \*/)
  assert.match(ask('curl https://shop.example/'), /Lamps/)
  assert.match(ask('curl -L https://shop.example/old'), /Lamps/)
  assert.match(ask('curl https://quiet.example/'), /timed out/)
  assert.match(ask('curl https://old.example/'), /expired/)
  assert.match(ask('curl https://missing.example/'), /Could not resolve/)
})
const page = (code) =>
  run(
    online(`server('a.example', 40, () => 'A')\nserver('b.example', 100, () => 'B')`, code, '', '', ''),
  )
test('requests that start together also end together', async () => {
  const one = `await fetch('https://a.example/')
await fetch('https://b.example/')
console.log(now())`
  const both = `await Promise.all(['a', 'b'].map((n) => fetch('https://' + n + '.example/')))
console.log(now())`
  const first = `const quickest = await Promise.race(['b', 'a'].map((n) => fetch('https://' + n + '.example/')))
console.log(await quickest.text(), now())`
  const [x, y, z] = [await page(one), await page(both), await page(first)]
  assert.deepEqual([x, y, z].map((r) => printed(r).trim()), ['140', '100', 'A 40']) // prettier-ignore
})
