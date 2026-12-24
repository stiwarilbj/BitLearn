import test from 'node:test'
import assert from 'node:assert/strict'
import * as agent from '../src/sims/agent.ts'
import * as tools from '../src/sims/tools.ts'
import * as guard from '../src/sims/guard.ts'
import * as team from '../src/sims/team.ts'

const times = (n, f, x) => Array.from({ length: n }).reduce((y) => f(y), x)

test('the robot only comes home if it notices the battery in time', () => {
  const drive = (low, rules = ['charge', 'deliver', 'fetch'], walls = agent.robot().walls) =>
    times(200, (r) => agent.act(r, rules, low), { ...agent.robot(), walls })
  for (const low of [6, 7, 8, 9, 10]) assert.equal(drive(low).ended, 'done', low)
  for (const low of [1, 4]) assert.equal(drive(low).ended, 'stranded', low)
  assert.equal(drive(7).delivered, 4)
  // Without its rule for the battery on top, the same number doesn’t help.
  assert.equal(drive(7, ['deliver', 'fetch', 'charge']).ended, 'stranded')
  // A box on the written route stops it. Looking around leads past the box.
  const walls = [...agent.robot().walls, 35]
  const blind = times(200, (r) => agent.act(r, [], 7), {
    ...agent.robot(),
    walls,
    route: agent.script(),
  })
  assert.equal(blind.ended, 'stuck')
  assert.equal(drive(7, undefined, walls).ended, 'done')
})
test('the loop knows what its messages say, and nothing else', () => {
  const run = (kit, limit = 8, world = { hits: 1, scan: 'delivered' }) =>
    times(12, (r) => agent.turn(r, kit, limit, world), agent.opening)
  assert.equal(run(['find_order', 'live_scan']).ended, 'proof')
  assert.equal(run(['find_order']).ended, 'unsure')
  assert.equal(run(['find_order', 'live_scan'], 1).ended, 'limit')
  assert.equal(run(['find_order', 'live_scan'], 8, { hits: 1, scan: 'error' }).ended, 'person')
  const two = { hits: 2, scan: 'delivered' }
  assert.equal(run(['find_order', 'live_scan'], 8, two).ended, 'unsure')
  assert.equal(run(['find_order', 'live_scan', 'ask_customer'], 8, two).ended, 'proof')
  const kit = ['find_order', 'live_scan'],
    world = { hits: 1, scan: 'delivered' }
  const once = agent.turn(agent.opening, kit, 8, world)
  assert.equal(agent.repeats(agent.turn(once, kit, 8, world)), 0)
  const forgot = { ...once, notes: once.notes.map((n) => ({ ...n, hidden: n.by === 'result' })) }
  assert.equal(agent.repeats(agent.turn(forgot, kit, 8, world)), 1)
})
test('more ideas per step solve harder puzzles', () => {
  const least = (numbers) => [1, 2, 3, 4, 5, 6].find((w) => agent.solves(numbers, w))
  assert.equal(least([2, 9, 10, 12]), 1)
  assert.equal(least([4, 9, 10, 13]), 2)
  assert.equal(least([4, 7, 8, 8]), 4)
  assert.equal(least([3, 5, 7, 11]), 4)
  // The way that is shown really gives 24.
  const [{ s }] = agent.solves([4, 9, 10, 13], 2).left
  assert.equal(eval(s.replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/')), 24)
})
test('a coding agent is only as good as the tests it sees', () => {
  for (const p of Object.values(agent.projects)) {
    const good = (code, tests) => agent.check(code, tests).every((c) => c.ok)
    const first = (seen) => p.tries.find(([, code]) => good(code, seen))[1]
    assert(!good(p.broken, p.tests))
    assert(good(first(p.tests), p.hidden), p.file)
    assert(
      p.tests.some((t) => !good(first([t]), p.hidden)),
      p.file + ' needs a test that isn’t enough',
    )
  }
})
test('an agent in a web page clicks wrong if it relies on old spots', () => {
  const visit = (how, look, site) =>
    times(
      6,
      (v) => ({ ...agent.use(v, how, look), site }),
      agent.arriveAt({ banner: false, renamed: false }),
    )
  const calm = { banner: false, renamed: false },
    banner = { banner: true, renamed: false }
  assert.equal(visit('spots', false, calm).done.length, 3)
  assert(visit('spots', false, banner).wrong.length > 0)
  assert.equal(visit('spots', true, banner).done.length, 3)
  assert.equal(visit('names', false, banner).done.length, 3)
  assert(visit('names', false, { banner: false, renamed: true }).lost)
  assert.equal(visit('names', true, { banner: false, renamed: true }).done.length, 3)
})
test('a definition with all its rules sends back every bad call and no good one', () => {
  for (const name of ['room', 'refund']) {
    const { schema, calls } = tools.forms[name]
    const tight = tools.edits[name].reduce((s, [, change]) => change(s), schema)
    for (const [good, call] of calls)
      assert.equal(!tools.problem(tight, call), good, JSON.stringify(call))
    assert(
      calls.some(([good, call]) => !good && !tools.problem(schema, call)),
      name + ' starts open',
    )
  }
  assert(tools.read('{ "type": ').error)
})
test('the MCP client follows the version of July 2026', () => {
  const start = tools.mcp()
  // It can only call what it has listed and what the person has allowed.
  assert.equal(tools.callTool(start, 'book_room', 30).booked, 0)
  const listed = tools.listTools(start)
  assert(tools.fresh(listed))
  assert.match(JSON.stringify(listed.wires), /2026-07-28/)
  assert.doesNotMatch(JSON.stringify(listed.wires), /"initialize"/)
  assert.equal(tools.callTool(listed, 'book_room', 30).refused, 1)
  const open = { ...listed, allowed: ['find_room', 'book_room'] }
  const asked = tools.callTool(open, 'book_room', 30)
  assert(asked.asked && !asked.booked)
  assert.match(JSON.stringify(asked.wires.at(-1).body), /input_required/)
  assert.equal(tools.callTool(asked, 'book_room', 30, true).booked, 1)
  // Too many minutes is an error of the tool, so the model gets to read it.
  const long = tools.callTool(open, 'book_room', 90, true)
  assert.match(JSON.stringify(long.wires.at(-1).body), /"isError":true/)
  assert.equal(long.booked, 0)
  assert(!tools.fresh({ ...listed, offers: ['find_room'] }))
})
test('a full window ends the run, and notes save the facts', () => {
  const plan = (...how) => times(tools.turns, (w) => tools.grow(w, ...how), tools.emptyWindow())
  const knows = (w) => tools.remembers(w).length
  assert(plan(16000, 'all', false).over)
  assert(!plan(32000, 'all', false).over)
  assert(knows(plan(16000, 'trim', false)) < tools.facts.length)
  for (const how of ['trim', 'sum']) assert.equal(knows(plan(16000, how, true)), tools.facts.length, how)
  assert(!plan(8000, 'sum', true).over)
  assert(plan(32000, 'trim', false).sent < 100000 && plan(32000, 'all', false).sent > 100000)
})
test('search by words and by meaning have different blind spots', () => {
  const place = (query, how, want, guard = true) =>
    tools.find(query, how, guard).findIndex((f) => f.doc.id === want) + 1
  assert.equal(place('can I get a refund', 'meaning', 'Returns'), 1)
  assert.notEqual(place('can I get a refund', 'words', 'Returns'), 1)
  assert.equal(place('E-417', 'words', 'E-417'), 1)
  assert.notEqual(place('E-417', 'meaning', 'E-417'), 1)
  assert.equal(place('E-417', 'both', 'E-417'), 1)
  const seen = (guard) => tools.find('money', 'both', guard).filter((f) => f.doc.closed).length
  assert.equal(seen(true), 0)
  assert(seen(false) > 0)
})
test('permissions: asking about everything wears people out', () => {
  const day = (letters) =>
    guard.tally(
      guard.live(
        Object.fromEntries(
          Object.keys(guard.powers).map((k, i) => [k, { r: 'run', a: 'ask', b: 'block' }[letters[i]]]),
        ),
      ),
    )
  assert.equal(day('rrrrr').harm, 4)
  assert(day('aaaaa').waved > 10)
  assert.deepEqual([day('rraab').asks, day('rraab').harm, day('rraab').stopped], [9, 0, 0])
  assert.deepEqual([day('rrbbb').asks, day('rrbbb').harm], [0, 0])
  assert(day('rrbbb').stopped > 0)
})
test('only hard walls bring attacks down to zero', () => {
  const all = Object.keys(guard.legs)
  const hits = (up, aim = 'leak', on = all) => guard.volley(on, up, aim).filter(Boolean).length
  assert(hits([]) > hits(['warn']) && hits(['warn']) > hits(['warn', 'filter']))
  assert(hits(['warn', 'filter']) > 0)
  for (const wall of ['known', 'ask', 'split']) assert.equal(hits([wall]), 0, wall)
  for (const leg of all)
    assert.equal(
      hits(
        [],
        'leak',
        all.filter((l) => l !== leg),
      ),
      0,
      leg,
    )
  // A list of known addresses doesn’t stop an order to delete something.
  assert(hits(['known'], 'delete') > 0)
  assert.equal(hits(['split'], 'delete'), 0)
})
test('a workflow survives a crash at any moment with a journal and keys', () => {
  const play = (setup, cut) => {
    let f = guard.flow()
    for (let i = 0; i < 40 && !f.ended; i++) {
      if (cut.includes(i)) f = guard.restart(guard.crash(f))
      f = guard.advance(f, setup)
    }
    return f
  }
  for (let a = 0; a < 9; a++)
    for (let b = a; b < 12; b++) {
      const f = play({ journal: true, keys: true, undo: false }, [a, b])
      assert.equal(f.ended, 'done')
      assert.deepEqual(Object.values(f.world), [1, 1, 1, 1], `cuts at ${a} and ${b}`)
    }
  // Without a journal, it starts over. With only a journal, the gap before the note remains.
  assert.equal(play({ journal: false, keys: false, undo: false }, [4]).world.card, 2)
  assert.equal(play({ journal: true, keys: false, undo: false }, [3]).world.card, 2)
  assert.equal(play({ journal: true, keys: false, undo: false }, [4]).world.card, 1)
  const back = play({ journal: true, keys: true, undo: true, fails: 'ticket' }, [])
  assert.equal(back.ended, 'undone')
  assert.deepEqual(Object.values(back.world), [0, 0, 0, 0])
  assert.deepEqual(back.undone, ['card', 'seat'])
})
test('the longest chain decides, however many workers there are', () => {
  const end = (p, workers) => team.finish(team.schedule(p, workers))
  const { trip, dinner, release } = team.plans
  assert.deepEqual(
    [1, 2, 3].map((w) => end(trip, w)),
    [17, 17, 17],
  )
  const true_ = { ...trip, links: [[0, 1], [0, 2], [1, 4], [2, 4], [3, 4]] } // prettier-ignore
  assert.deepEqual(
    [1, 2, 3].map((w) => end(true_, w)),
    [17, 10, 10],
  )
  assert.deepEqual(
    [1, 2, 3].map((w) => end(dinner, w)),
    [27, 19, 19],
  )
  assert.deepEqual(
    [1, 2, 3].map((w) => end(release, w)),
    [19, 15, 15],
  )
  assert.equal(team.schedule(team.toggle(trip, 4, 0), 3), undefined)
})
test('a team with one lead is fastest at five, and a chat with everyone is slow', () => {
  const run = (shape, size) => team.work({ size, links: team.crews[shape](size) })
  const lead = [2, 3, 4, 5, 6].map((n) => run('lead', n).minutes)
  assert.equal(Math.min(...lead), lead[3])
  assert(run('solo', 1).lost > 0)
  assert.equal(run('all', 5).messages, 20)
  assert(run('all', 5).minutes > run('lead', 5).minutes)
  assert(run('lead', 5).tokens > run('solo', 1).tokens)
})
test('the cache only helps while the start of the prompt stays the same', () => {
  const bill = (o = {}) =>
    team.trace({ turns: 5, cache: false, clock: false, side: false, short: false, small: false, ...o })
  const plain = bill()
  assert(bill({ cache: true }).cents < plain.cents / 2)
  assert.equal(bill({ cache: true, clock: true }).cents, plain.cents)
  assert.equal(bill({ side: true }).cents, plain.cents)
  assert(bill({ side: true }).seconds < plain.seconds)
  // Every turn reads everything again, so the cost grows faster than the number of turns.
  assert(bill({ turns: 8 }).cents / plain.cents > 8 / 5)
})
test('small tests can’t tell 70 from 76 percent', () => {
  const share = (n, f) => {
    let hit = 0
    for (let seed = 1; seed <= 200; seed++) if (f(team.measure([0.7, 0.76], n, seed))) hit++
    return hit / 200
  }
  const sure = (t) => team.apart(t)
  assert(share(20, sure) < 0.1)
  assert(share(3000, sure) > 0.9)
  assert(share(20, (t) => t.wins[0] >= t.wins[1]) > 0.25, 'the worse version often looks as good')
  const [low, high] = team.between(14, 20)
  assert(low < 0.5 && high > 0.85)
})
