import test from 'node:test'
import assert from 'node:assert/strict'
import * as dock from '../src/sims/dock.ts'
import * as crew from '../src/sims/crew.ts'
import * as keep from '../src/sims/keeping.ts'

// The models behind the 18 simulators of Docker and Kubernetes. Most of them ask the practice engine
// themselves. Those that are drawn by hand are compared with it here.
const { files, yard } = dock
const kept = (built) => built.tags.map((t) => t.cached)
const sum = (list) => list.reduce((a, b) => a + b, 0)
const subsets = (list) => list.reduce((all, x) => [...all, ...all.map((s) => [...s, x])], [[]])

test('a changed line of code repeats the libraries only if it comes before them', () => {
  const y = yard(dock.workshop),
    first = dock.bake(y, dock.recipe)
  assert(kept(first).every((c) => !c))
  dock.edit(y, 'code', 1)
  const again = dock.bake(y, dock.recipe)
  assert(again.secs > 5, 'the libraries are loaded again')
  const good = dock.recipe.replace(
    'COPY . .\nRUN npm install',
    'COPY package.json .\nRUN npm install\nCOPY . .',
  )
  assert.notEqual(good, dock.recipe)
  dock.bake(y, good)
  dock.edit(y, 'code', 2)
  const quick = dock.bake(y, good)
  assert(quick.secs < again.secs / 5)
  // A new library is the reason why that line exists, so it still takes its time.
  dock.edit(y, 'library', 1)
  assert(dock.bake(y, good).secs > quick.secs * 3)
  const typo = dock.bake(y, 'FROM node:24-slim\nRUM npm install')
  assert.equal(typo.bad.no, 2)
})
test('two stages and an ignore list make an image smaller, and keep the password out', () => {
  const all = [0, 1, 2, 3].flatMap((base) =>
    [false, true].flatMap((two) =>
      [false, true].map((ignore) => ({ base, two, ignore, ...dock.xray({ base, two, ignore }) })),
    ),
  )
  const at = (base, two, ignore) =>
    all.find((x) => x.base === base && x.two === two && x.ignore === ignore)
  for (const x of all) {
    // The parts of the picture add up to what `docker image ls` says.
    assert(Math.abs(sum(x.blocks.map((b) => b.mb)) - x.mb) < x.mb * 0.01)
    assert(x.sent < x.mb)
    const password = x.blocks.some((b) => b.need === 'danger')
    assert.equal(password, !x.two && x.base !== 3 && !x.ignore)
  }
  for (const base of [0, 1, 2]) {
    assert(at(base, false, true).mb < at(base, false, false).mb)
    assert(at(base, true, true).mb < at(base, false, true).mb)
  }
  assert(at(0, true, true).mb > at(1, true, true).mb)
  assert(at(1, true, true).mb > at(2, true, true).mb)
  // Distroless always needs a second stage, so the switch makes no difference.
  assert.equal(at(3, false, true).mb, at(3, true, true).mb)
})
test('the sheets of glass keep notes exactly when the engine does', () => {
  const book = `const notes = () => has('/data/notes') ? read('/data/notes').split('x').length - 1 : 0
page('/', () => notes())
page('/note', () => { append('/data/notes', 'x'); return 'ok' })
listen(3000)`
  // Every way through four moves: write a note, replace the box, or switch the volume for the next one
  const moves = ['save', 'replace', 'switch']
  for (let n = 0; n < 81; n++) {
    let g = dock.glass(),
      box = 0
    const y = yard(`${files({ 'book.js': book })}\n@docker\n@image book book.js`)
    const start = () => {
      y.shell.run(
        `docker rm -f book; docker run -d --name book ${g.pipe ? '-v notes:/data ' : ''}book; sleep 1`,
        false,
      )
      box++
    }
    start()
    for (let i = 0; i < 4; i++) {
      const move = moves[Math.floor(n / 3 ** i) % 3]
      if (move === 'switch') g = { ...g, next: !g.next }
      else if (move === 'save') {
        g = dock.save(g)
        y.shell.run('docker exec book wget -qO- http://localhost:3000/note', false)
      } else {
        g = dock.replace(g)
        start()
      }
      const found = y.shell.run('docker exec book wget -qO- http://localhost:3000/', false)
      assert.equal(+found.map((e) => e.out ?? '').join(''), dock.sees(g).notes, `way ${n}, move ${i}`)
    }
    assert.equal(g.box, box)
  }
})
test('the switchboard connects what Docker would connect', () => {
  const plugs = [['front'], ['back'], ['front', 'back']]
  let seen = 0
  for (const web of plugs)
    for (const api of plugs)
      for (const db of plugs)
        for (const call of ['localhost', 'api']) {
          const b = { ...dock.patch(), plugs: { web, api, db }, call, doors: ['web'] }
          const y = yard(`${files({
            'web.js': `page('/', () => get('http://${call}:3000/weight'))\nlisten(3000)`,
            'api.js': `page('/weight', () => { connect('db', 5432); return '31 kg' })\nlisten(3000)`,
            'db.js': 'listen(5432)',
          })}
@docker
@image web web.js
@image api api.js
@image db db.js`)
          y.shell.run('docker network create front; docker network create back', false)
          for (const who of dock.people) {
            const [first, ...more] = b.plugs[who],
              door = b.doors.includes(who) ? `-p ${dock.outer[who]}:${dock.inner[who]} ` : ''
            y.shell.run(`docker run -d --name ${who} --network ${first} ${door}${who}`, false)
            for (const net of more) y.shell.run(`docker network connect ${net} ${who}`, false)
          }
          y.shell.wait(1000)
          const a = y.docks.fetch('localhost:8080')
          assert.equal(dock.open(b).page, a?.body.trim() === '31 kg', JSON.stringify(b))
          seen += +dock.open(b).page
        }
  assert(seen > 5 && seen < 25)
  // What the engine can’t show: a program that only listens to itself, and doors nobody needs
  const good = {
    ...dock.patch(),
    call: 'api',
    doors: ['web'],
    plugs: { web: ['front'], api: ['front', 'back'], db: ['back'] },
  }
  assert.deepEqual([dock.open(good).page, dock.open(good).spare], [true, []])
  assert.equal(dock.open({ ...good, ear: 'self' }).page, false)
  assert.equal(dock.open({ ...good, doors: ['web', 'db'] }).spare.length, 1)
  assert.equal(dock.open({ ...good, doors: [] }).page, false)
})
test('the API crashes until it waits for a database that has been asked', () => {
  const film = (...extras) => dock.start(extras.reduce(dock.swap, dock.composed))
  const plain = film(),
    calm = film('check', 'wait'),
    stubborn = film('again')
  assert.deepEqual([plain.crashes, plain.rows.api.at(-1)], [1, 'dead'])
  assert(plain.first < 0)
  assert.deepEqual([calm.crashes, calm.page], [0, 'Hive 4 weighs 31 kg'])
  assert(stubborn.crashes > 0 && stubborn.first > 0)
  // Waiting for an answer to a question nobody asks can’t work.
  assert(film('wait').bad)
  for (const extra of Object.keys(dock.extras)) {
    const once = dock.swap(dock.composed, extra)
    assert(dock.holds(once, extra) && !dock.holds(dock.composed, extra))
    assert.equal(dock.swap(once, extra), dock.composed)
  }
})
test('the notes on the board end up like the cluster, whoever is missing', () => {
  const rest = (w) => {
    for (let i = 0; i < 200; i++) {
      const next = crew.step(w)
      if (!next) return w
      w = next
    }
    assert.fail('the board never comes to rest')
  }
  const manifest = (n) =>
    `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: ${n}
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - {name: web, image: 'bees/web:1'}`
  for (const off of subsets(['control', 'plan'])) {
    const y = yard(`${files({ 'web.js': 'listen(3000)', 'web.yaml': manifest(3) })}
@kube
@image bees/web:1 web.js`)
    y.shell.wait(1000)
    y.crew.parts.controllers = !off.includes('control')
    y.crew.parts.scheduler = !off.includes('plan')
    let w = rest({ ...crew.wall(3), off })
    const same = (when) => {
      const pods = y.crew.pods('default').filter((p) => !p.dying)
      assert.equal(crew.running(w), pods.filter((p) => p.ready).length, `${off}: running, ${when}`)
      assert.equal(crew.waiting(w), pods.filter((p) => !p.node).length, `${off}: waiting, ${when}`)
    }
    y.shell.run('kubectl apply -f web.yaml', false)
    y.shell.wait(15000)
    same('at the start')
    for (const n of [5, 2]) {
      w = rest({ ...w, want: n })
      y.shell.run(`kubectl scale deployment web --replicas=${n}`, false)
      y.shell.wait(60000)
      same(n + ' copies')
    }
    // Whoever is taken down gets a successor, if somebody is there to notice.
    const one = w.pods.find((p) => p.runs)
    if (one) {
      w = rest(crew.cross(w, one.id))
      y.shell.run(`kubectl delete pod ${y.crew.pods('default')[0].name}`, false)
      y.shell.wait(40000)
      same('after a loss')
    }
  }
  const spread = rest(crew.wall(6)).pods.map((p) => p.on)
  assert.deepEqual(
    [0, 1, 2].map((r) => spread.filter((x) => x === r).length),
    [2, 2, 2],
  )
})
test('a Service finds pods by their label and calls the port it was told', () => {
  for (const pick of crew.picks)
    for (const port of crew.ports) {
      const y = yard(crew.street)
      crew.lead(y, { pick, port })
      const { ok, legs } = crew.call(y, { pick, port })
      assert.equal(ok, pick === 'app: web' && port === 3000)
      const last = legs.at(-1).say
      assert.match(last, ok ? /31 kg/ : pick === 'app: web' ? /502/ : /503/)
    }
})
test('a new setting arrives in a folder, but not in a variable or a single file', () => {
  for (const how of Object.keys(crew.ways)) {
    const y = crew.flat(how)
    crew.pin(y, 'live', 'lb')
    y.shell.wait(120000)
    assert.match(crew.screen(y, 'live'), how === 'file' ? /68 lb/ : /31 kg/, how)
    assert.match(crew.screen(y, 'test'), /31 kg/, 'the other room keeps its own')
    crew.restart(y, 'live')
    assert.match(crew.screen(y, 'live'), /68 lb/, how + ' after a restart')
  }
})
test('guests only sit where there is room, a card and a permit', () => {
  const at = (s, name) => s.rows.find((r) => r.guest.name === name).at
  const seat = (o) => crew.seating({ ...crew.house, ...o })
  const first = seat({})
  assert.equal(at(first, 'video'), undefined)
  assert.equal(at(first, 'report'), undefined)
  assert.equal(at(seat({ pass: true }), 'video'), 3)
  assert.equal(seat({ apart: true }).pairs, 0)
  const best = seat({ apart: true, pass: true, report: 0.5 })
  assert(best.rows.every((r) => r.at !== undefined))
  // Nobody has promised more than a machine has.
  for (const i of [0, 1, 2, 3]) {
    const here = best.rows.filter((r) => r.at === i).map((r) => r.guest)
    assert(sum(here.map((g) => (g.name === 'report' ? 0.5 : g.cpu))) <= 2)
    assert(sum(here.map((g) => g.mem)) <= 4)
  }
})
test('three evenings pass without a loss only with a question and a rule', () => {
  const film = (evening, copies, ask, keep) => crew.film(evening, { copies, ask, keep })
  assert(film('good', 2, false, false).lost > 0)
  assert.equal(film('good', 2, true, false).lost, 0)
  const bad = film('bad', 2, false, false)
  assert(bad.lost > bad.served / 2, 'without a question, the broken version replaces the good one')
  const caught = film('bad', 2, true, false)
  assert.deepEqual([caught.lost, caught.up], [0, 2])
  assert(film('empty', 1, true, false).lost > 0)
  assert.equal(film('empty', 2, true, true).lost, 0)
  // With one copy and the rule that one has to stay, the machine can’t be emptied at all.
  assert(film('empty', 1, true, true).stuck)
})
test('each of the four broken programs shows its own symptom', () => {
  const y = yard(crew.clinic)
  crew.open(y)
  const says = Object.fromEntries(crew.parts.map((p) => [p, crew.health(y, p)]))
  assert.match(says.web.say, /ImagePullBackOff|ErrImagePull/)
  assert.match(says.api.say, /CrashLoopBackOff|Error/)
  assert(says.api.again > 1)
  assert.equal(says.db.say, 'Pending')
  assert.deepEqual([says.scale.say, says.scale.ready], ['Running', '0/1'])
  assert(crew.parts.every((p) => !says[p].ok))
})
test('only a StatefulSet leads a pod back to its disk', () => {
  const settle = (y, many) => {
    for (let i = 0; i < 90 && !keep.settled(y, many); i++) y.shell.wait(1000)
    assert(keep.settled(y, many))
  }
  for (const kind of ['StatefulSet', 'Deployment']) {
    const y = keep.lockers(kind)
    let b = keep.books()
    const change = (many, thrown) => {
      b = keep.remember(b, keep.doors(y), thrown)
      if (thrown) keep.toss(y, thrown)
      else keep.crowd(y, kind, many)
      settle(y, many)
      b = keep.balance(b, kind, keep.doors(y))
    }
    const own = kind === 'StatefulSet'
    keep.jot(y, keep.doors(y)[1].name)
    keep.jot(y, keep.doors(y)[1].name)
    change(3, keep.doors(y)[1].name)
    assert.deepEqual([b.back, b.lost], own ? [1, 0] : [0, 1])
    if (!own) continue
    // Pod 1 with the notes doesn’t have to leave yet, so nothing has come back from the shelf.
    change(2)
    change(3)
    assert.equal(b.shelf, 0)
    change(1)
    assert.deepEqual(keep.lonely(y), ['data-db-1', 'data-db-2'])
    change(3)
    assert.deepEqual([b.shelf, b.lost, keep.doors(y)[1].notes], [1, 0, 2])
  }
})
test('a drawn night with jobs is the night the cluster would have', () => {
  const [start, end] = keep.away
  const nights = [
    [20, 'Allow', false],
    [20, 'Forbid', false],
    [20, 'Replace', false],
    [15, 'Forbid', true],
    [30, 'Allow', true],
  ]
  for (const [every, policy, outage] of nights) {
    const n = { ...keep.night, every, policy, outage },
      want = keep.shift(n)
    const y = yard(`report.yaml=${`${keep.plan(n)}
  successfulJobsHistoryLimit: 99
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - {name: report, image: 'bees/report:1'}`.replaceAll('\n', '\\n')}
report.js=if (!has('/tmp/x')) sleep(Number(env.MINUTES ?? 12) * 60)
@kube
@image bees/report:1 report.js`)
    // The clock of the cluster starts at some minute. The night starts at the next one that fits.
    const now = () => y.crew.now() / 60000
    const from = Math.ceil((now() + 1) / 60) * 60
    y.shell.wait((from - now()) * 60000 - 20000)
    y.shell.run('kubectl apply -f report.yaml', false)
    const set = (minutes) =>
      y.shell.run(
        `kubectl patch cronjob report -p '{"spec":{"jobTemplate":{"spec":{"template":{"spec":{"containers":[{"name":"report","env":[{"name":"MINUTES","value":"${minutes}"}]}]}}}}}}'`,
        false,
      )
    const seen = new Map()
    for (let t = 0; t < keep.dark; t++) {
      if (t === keep.slow[0] || t === keep.slow[1]) set(keep.takes(n, t))
      y.crew.parts.controllers = !outage || t < start || t >= end
      y.shell.wait((from + t - now()) * 60000 + 30000)
      for (const j of y.crew.all('Job', 'default')) if (!seen.has(j.name)) seen.set(j.name, t)
    }
    assert.deepEqual(
      [...seen.values()],
      want.runs.map((r) => r.from),
      `${every} ${policy} ${outage}`,
    )
  }
})
test('a policy decides who waits, who is cut off, and how many run at once', () => {
  const night = (o) => keep.shift({ ...keep.night, ...o })
  const allow = night({}),
    forbid = night({ policy: 'Forbid' }),
    replace = night({ policy: 'Replace' })
  assert(allow.most > 1 && !allow.cut && !allow.skipped.length)
  assert.deepEqual([forbid.most, forbid.cut], [1, 0])
  assert(forbid.skipped.length > 0)
  assert.equal(replace.most, 1)
  assert(replace.cut > 0)
  assert.deepEqual([keep.clock(65), keep.clock(605)], ['1:05', '10:05'])
})
test('the autoscaler calculates like the real one, and pays for what it keeps', () => {
  const flat = Array.from({ length: keep.minutes + 1 }, () => 96)
  const t = { ...keep.team, goal: 60, boot: 5 }
  // 96 visitors, 20 for each pod, and pods should be 60 percent busy
  assert.equal(keep.day(flat, t).beats.at(-1).pods, Math.ceil(96 / 20 / 0.6))
  assert.equal(keep.day(flat, { ...t, most: 3 }).crowd, 3)
  const paper = keep.spread(keep.days.paper.line),
    late = keep.day(paper, keep.team),
    early = keep.day(paper, { ...keep.team, goal: 50, boot: 5 })
  assert(late.lost > 10000)
  assert.equal(early.lost, 0)
  // After the rush, the pods stay for five more minutes.
  const drop = keep.day(
    flat.map((x, i) => (i < 10 ? x : 4)),
    t,
  )
  const full = drop.beats.find((b) => b.at === 600).pods
  assert.equal(drop.beats.find((b) => b.at === 840).pods, full)
  assert(drop.beats.at(-1).pods < full)
  assert.deepEqual([paper.length, paper[0], paper.at(-1)], [31, 12, 30])
})
test('the robot needs four holes in one room, and every other one does harm or nothing', () => {
  const need = ['get deployments', 'patch deployments', 'list pods', 'get pods/log']
  const did = (p) => {
    const r = keep.rob(p),
      yes = (o) => Object.keys(o).filter((k) => o[k].ok)
    return [yes(r.errands), yes(r.tricks)]
  }
  assert.deepEqual(did({ holes: need, everywhere: false }), [['ship', 'read'], []])
  assert.deepEqual(did({ holes: need, everywhere: true })[1], ['next'])
  for (const hole of need) {
    const [ok] = did({ holes: need.filter((h) => h !== hole), everywhere: false })
    assert(ok.length < 2, hole + ' isn’t needed')
  }
  assert.equal(did(keep.punched())[1].length, Object.keys(keep.tricks).length)
  assert(!keep.fits('patch', 'pods/log') && keep.fits('get', 'pods/log'))
})
test('the robot from Git repairs changes made by hand only if it may', () => {
  let l = keep.round(keep.release(keep.loop()))
  assert(keep.same(l))
  l = keep.round(keep.meddle(l, 'less'))
  assert.deepEqual([keep.same(l), l.last, l.healed], [false, 'saw', 0])
  l = keep.round({ ...l, heal: true })
  assert.deepEqual([keep.same(l), l.healed], [true, 1])
  l = keep.round(keep.meddle(l, 'gone'))
  assert.deepEqual([keep.same(l), l.healed], [true, 2])
  // Taking something back is one more commit, and the first version runs again.
  const before = l.log.length
  l = keep.round(keep.revert(l))
  assert.deepEqual([l.log.length, l.log.at(-1).v, l.undone, keep.same(l)], [before + 1, 1, 1, true])
  l = keep.round(keep.release({ ...l, robot: false }))
  assert(!keep.same(l))
})
test('a Saturday gets better with every precaution', () => {
  const day = (copies, grow, ask, again) => keep.saturday({ copies, grow, ask, again })
  const bare = day(1, false, false, false),
    three = day(3, false, true, false),
    all = day(3, true, true, true)
  assert(bare.share < 55 && three.share > 90 && three.share < 99)
  assert.equal(all.lost, 0)
  for (const r of [bare, three, all]) {
    assert.equal(r.slices.length, keep.length / 15)
    assert(Math.abs(sum(r.slices.map((s) => s.ok + s.failed)) - r.all) <= r.slices.length)
    assert(r.dead >= 0)
  }
})
