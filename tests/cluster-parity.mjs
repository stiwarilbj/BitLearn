// Optional, only for the checked-in practice programs. Requires Python 3 on the path.
// This runs trusted lesson code locally. Learner edits never leave the browser.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { blueprints, systems } from '../src/courses.ts'
import { pagesOf } from '../src/read/screens.ts'
import { repaired, reached } from '../src/run/model.ts'
import { run } from './engines.mjs'
import { taught } from './lessons.mjs'

const programs = [systems, blueprints].flatMap(({ lessons }) =>
  lessons.flatMap(({ id }) =>
    pagesOf(taught[id])
      .filter((p) => p.act?.lang === 'cluster')
      .flatMap(({ title, act }) =>
        [false, true].map((fixed) => ({
          id,
          title,
          fixed,
          ...act,
          code: fixed ? repaired(act) : act.code,
        })),
      ),
  ),
)
const python = `
import contextlib, io, json, sys, types
source = open(sys.argv[1], encoding="utf-8").read()
compiled = compile(source, "cluster.py", "exec")
output = []
for p in json.load(sys.stdin):
    cluster = types.ModuleType("cluster")
    exec(compiled, vars(cluster))
    context = {name: getattr(cluster, name) for name in cluster.__all__}
    with contextlib.redirect_stdout(io.StringIO()) as buf:
        exec(p["before"], context)
        exec(p["code"], context)
        cluster._go(context, int(sys.argv[2]))
    rows = []
    for text in buf.getvalue().split("\\n")[:-1]:
        if text.startswith("\\x03"):
            rows.append({"net": json.loads(text[1:])})
        elif text.startswith("\\x04"):
            tally = json.loads(text[1:])
            rows.append({"orders": [[s, str(n), bool(b)] for s, n, b in tally["rows"][:12]]})
        else:
            rows.append({"out": text})
    output.append(rows)
json.dump(output, sys.stdout)
`
const source = fileURLToPath(new URL('../src/run/cluster/cluster.py', import.meta.url))
assert.equal(programs.length, 164)
const seeds = process.argv.slice(2).map(Number)
for (const seed of seeds.length ? seeds : [7]) {
  const expected = JSON.parse(
    execFileSync('python3', ['-I', '-B', '-c', python, source, String(seed)], {
      input: JSON.stringify(programs),
      maxBuffer: 32 * 1024 * 1024,
      encoding: 'utf8',
      timeout: 60000,
    }),
  )
  for (const [i, p] of programs.entries()) {
    const name = `${p.id} ${p.title}, seed ${seed}, edited ${p.fixed}`
    const result = await run({ ...p, seed })
    const events = result
      .filter((e) => !e.started && !e.done)
      .map((e) =>
        e.orders
          ? { orders: e.orders.rows.map((r) => [r.say, r.count.replaceAll(',', ''), !!r.bad]) }
          : e.net
            ? { net: e.net }
            : { out: e.out },
      )
    assert.deepEqual(events, expected[i], name)
    assert.equal(reached(p.want, result), p.fixed, name)
  }
  console.log(`PASS ${programs.length} cluster runs agree with CPython at seed ${seed}`)
}
