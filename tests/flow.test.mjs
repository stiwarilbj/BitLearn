import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { flow } from '../src/run/flow/run.ts'
import { check } from '../src/run/flow/check.ts'
import { fill, parse, work } from '../src/run/flow/say.ts'
import { desk } from '../src/run/flow/desk.ts'
import { compare } from '../src/run/flow/diff.ts'
import { digest, hex, sha1 } from '../src/run/flow/hash.ts'
import { gitTool } from '../src/run/flow/git.ts'
import { pytest, python } from '../src/run/flow/snake.ts'
import { ruff } from '../src/run/flow/lint.ts'
import { chosen, fits, starts } from '../src/run/flow/scene.ts'
import { keeps } from '../src/run/flow/tools.ts'
import { shelves } from '../src/run/flow/shelf.ts'
import { spread } from '../src/run/flow/run.ts'
import { printed, repaired, reached } from '../src/run/model.ts'
import { samples } from '../src/run/samples.ts'
import { session } from '../src/run/shell.ts'

// What GitHub's own packages, pytest, difflib and git answered
const real = JSON.parse(readFileSync(new URL('./flow-real.json', import.meta.url)))

test('expressions mean what they mean on GitHub', () => {
  const { names, cases } = real.expressions
  for (const [x, want] of cases) {
    let got = null
    try {
      const v = work(parse(x, Object.keys(names)), names)
      got =
        v === null
          ? ''
          : Array.isArray(v)
            ? 'Array'
            : typeof v === 'object'
              ? 'Object'
              : fill('x${{ ' + x + ' }}', names).slice(1)
    } catch {}
    assert.equal(got, want, x)
  }
  assert(cases.length > 400)
})

test('broken workflow files get GitHub’s own messages, with the right line', () => {
  for (const [source, want] of real.workflows) {
    let got = null
    try {
      check('.github/workflows/ci.yml', source)
    } catch (e) {
      got = e.message
      assert(e.line > 0)
    }
    assert.equal(got, want, source)
  }
})

test('text is compared the way Python’s difflib does it', () => {
  for (const [a, b, want] of real.diffs) assert.deepEqual(compare(a, b), want)
})

const place = (files, env) => {
  const all = new Map(Object.entries(files))
  return {
    cwd: '/w',
    env,
    seed: 1,
    read: (p) => all.get(p),
    write: (p, t) => all.set(p, t),
    list: () => [...all.keys()],
  }
}
const tidy = (s) => s.replace(/(at 0x)[0-9a-f]+/g, '$1…').replace(/ in \d+\.\d+s/g, ' in 0.01s')
test('python and pytest print what the real ones print', () => {
  for (const { files, args, env, out, err, code } of real.runs) {
    const [tool, ...rest] = args,
      got = (tool === 'pytest' ? pytest : python)(place(files, env), rest)
    assert.equal(tidy(got.out), out, args.join(' '))
    assert.equal(tidy(got.err), err, args.join(' '))
    assert.equal(got.code, code, args.join(' '))
  }
  assert(real.runs.length >= 35)
})

test('several machines share the tests like pytest-split', () => {
  for (const { args, known, ran } of real.split.shares) {
    const got = pytest(
      place(
        { 'test_a.py': real.split.file, ...(known ? { '.test_durations': real.split.times } : {}) },
        { CI: 'true' },
      ),
      ['-v', ...args],
    )
    assert.deepEqual(
      [...got.out.matchAll(/^(\S+::\S+) PASSED/gm)].map((m) => m[1]),
      ran,
      args.join(' ') + known,
    )
  }
})

test('git gives the same commits, names and messages as git 2.43', () => {
  let n = 0
  for (const [name, rows] of Object.entries(real.git.runs)) {
    const lines = Object.entries(real.git.files).map(
      ([k, v]) => k + '=' + v.replace(/\n$/, '').replaceAll('\n', '\\n'),
    )
    const env = {
      GIT_AUTHOR_NAME: 'Jonna',
      GIT_AUTHOR_EMAIL: 'jonna@arven.example',
      GIT_AUTHOR_DATE: '1798102440 +0000',
    }
    const sh = session(lines.join('\n'), (now) => gitTool(now), { env })
    for (const [line, out, err, code] of rows) {
      const got = sh
        .run(line, false)
        .map((e) => e.out ?? e.error.text)
        .join('\n')
      assert(
        [out + err, err + out].map((s) => s.replace(/\n$/, '')).includes(got),
        `${name}: ${line}\n${got}\n--- real\n${out + err}`,
      )
      assert.equal(sh.code(), code, line)
      n++
    }
  }
  assert(n > 220)
})

test('fingerprints are real SHA-1 and SHA-256', () => {
  for (let i = 0; i < 200; i += 7) {
    const s = 'wind é '.repeat(i).slice(0, i * 3)
    assert.equal(hex(sha1(s)), createHash('sha1').update(s).digest('hex'))
    assert.equal(digest(s), createHash('sha256').update(s).digest('hex'))
  }
})

test('ruff finds what it finds in real life', () => {
  const r = ruff(
    place(
      {
        'cable.py':
          'import os\nimport json\n\ndef f(x):\n    n = 1\n    return jsn.dumps(x)\n\nprint(json, f)\n',
      },
      {},
    ),
    ['check', '.'],
  )
  assert.match(r.out, /cable\.py:1:8: F401 \[\*\] `os` imported but unused/)
  assert.match(r.out, /cable\.py:5:5: F841 .*`n`/)
  assert.match(r.out, /cable\.py:6:12: F821 Undefined name `jsn`/)
  assert.equal(r.code, 1)
})

test('versions keep their promises', () => {
  for (const [v, rules, yes] of [
    ['1.4.2', '~=1.4', true],
    ['2.0', '~=1.4', false],
    ['1.5.0', '~=1.4.1', false],
    ['1.10', '>=1.9', true],
    ['1.4', '==1.*', true],
    ['2.0.1', '<2,>=1', false],
    ['1.9.9', '<2,>=1', true],
    ['3.0', '', true],
    ['1.0.0', '!=1.0', false],
  ])
    assert.equal(keeps(v, rules), yes, v + ' ' + rules)
})

test('patterns choose branches and paths', () => {
  for (const [p, s, yes] of [
    ['*', 'main', true],
    ['*', 'release/1', false],
    ['**', 'release/1', true],
    ['release/**', 'release/1/a', true],
    ['v*', 'v1.2.0', true],
    ['**.md', 'docs/a.md', true],
    ['docs/*', 'docs/a/b.md', false],
    ['**/test_*.py', 'test_a.py', true],
    ['v[12].*', 'v3.0', false],
  ])
    assert.equal(fits(p, s), yes, p + ' ' + s)
  assert.equal(chosen(['src/**', '!src/docs/**'], 'src/docs/a.md'), false)
  const push = { kind: 'push', name: 'main', changed: ['docs/a.md'] }
  assert.equal(starts('push', push), true)
  assert.match(starts({ push: { paths: ['src/**'] } }, push), /only docs\/a\.md changed/)
  assert.match(starts({ push: { branches: ['release/*'] } }, push), /the push went to main/)
  assert.match(
    starts({ push: { branches: ['main'] } }, { ...push, tag: true, name: 'v1' }),
    /pushed tags don’t count/,
  )
})

test('a matrix spreads like on GitHub', () => {
  // The example from GitHub's documentation
  const all = spread({
    fruit: ['apple', 'pear'],
    animal: ['cat', 'dog'],
    include: [
      { color: 'green' },
      { color: 'pink', animal: 'cat' },
      { fruit: 'apple', shape: 'circle' },
      { fruit: 'banana' },
      { fruit: 'banana', animal: 'cat' },
    ],
  })
  assert.deepEqual(all, [
    { fruit: 'apple', animal: 'cat', color: 'pink', shape: 'circle' },
    { fruit: 'apple', animal: 'dog', color: 'green', shape: 'circle' },
    { fruit: 'pear', animal: 'cat', color: 'pink' },
    { fruit: 'pear', animal: 'dog', color: 'green' },
    { fruit: 'banana' },
    { fruit: 'banana', animal: 'cat' },
  ])
  assert.equal(spread({ a: [1, 2], b: [1, 2], exclude: [{ a: 1, b: 2 }] }).length, 3)
})

// ---- whole pipelines ----
const file = (on, jobs, top = '') => `name: CI\non: ${on}\n${top}jobs:\n${jobs}`
const job = (id, steps, more = '') =>
  `  ${id}:\n    runs-on: ubuntu-latest\n${more}    steps:\n${steps.map((s) => '      - ' + s).join('\n')}\n`
const go = (before, code) => {
  const list = flow(before, code)
  return { text: printed(list), runs: list.flatMap((e) => (e.flow ? [e.flow] : [])), list }
}
const states = (r) => Object.fromEntries(r.jobs.map((j) => [j.name, j.state]))
const code =
  'a.py=def f():\\n    return 1\ntest_a.py=from a import f\\n\\ndef test_f():\\n    assert f() == 2\n'

test('a pipe hides a failure unless the shell is told to look', () => {
  const steps = [
    'uses: actions/checkout@v6',
    'run: pip install -q pytest',
    'run: pytest -q | tee log.txt',
  ]
  const { runs } = go(
    code + '@push main',
    file(
      'push',
      job('quiet', steps) +
        job('loud', steps.with(2, 'shell: bash\n        run: pytest -q | tee log.txt')),
    ),
  )
  assert.deepEqual(states(runs[0]), { quiet: 'ok', loud: 'bad' })
})

test('every job starts in an empty room', () => {
  const { text, runs } = go(code + '@push main', file('push', job('a', ['run: ls', 'run: pytest'])))
  assert.equal(runs[0].state, 'bad')
  assert.match(text, /line 1: pytest: command not found/)
  assert.match(text, /exit code 127/)
})

test('jobs wait for each other, and time passes side by side', () => {
  const { runs } = go(
    'x=1\n@push main',
    file(
      'push',
      job('a', ['run: sleep 20']) +
        job('b', ['run: sleep 30']) +
        job('c', ['run: sleep 5'], '    needs: [a, b]\n'),
    ),
  )
  const [a, b, c] = runs[0].jobs
  assert.equal(a.from, b.from)
  assert.equal(c.from, b.to)
  assert(Math.abs(runs[0].took - 39.5) < 1, String(runs[0].took))
})

test('a failure cancels its neighbors and skips what comes after', () => {
  const { runs, text } = go(
    'x=1\n@push main',
    file(
      'push',
      job(
        't',
        [
          'run: |\n          sleep ${{ matrix.n }}0\n          exit $(( ${{ matrix.n }} == 2 ))',
          'if: always()\n        run: echo sweep',
        ],
        '    strategy:\n      matrix:\n        n: [1, 2, 3]\n',
      ) +
        job('after', ['run: echo no'], '    needs: t\n') +
        job('tell', ['run: echo "it was ${{ needs.t.result }}"'], '    needs: t\n    if: failure()\n') +
        job('soft', ['run: exit 1'], '    continue-on-error: true\n') +
        job('rest', ['run: echo rest'], '    needs: soft\n'),
    ),
  )
  assert.deepEqual(states(runs[0]), {
    't (1)': 'ok',
    't (2)': 'bad',
    't (3)': 'stop',
    after: 'skip',
    tell: 'ok',
    soft: 'soft',
    rest: 'ok',
  })
  assert.equal(text.match(/^ {4}sweep$/gm).length, 3)
  assert.match(text, /it was failure/)
})

test('newer pushes cancel older ones, or wait their turn', () => {
  const scene =
    'x=1\n@push main\n@on main say=Two\nx=2\n@push main +10s\n@on main say=Three\nx=3\n@push main +10s'
  const cut = go(
    scene,
    file(
      'push',
      job('t', ['run: sleep 60']),
      'concurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\n',
    ),
  )
  assert.deepEqual(
    cut.runs.map((r) => r.state),
    ['stop', 'stop', 'ok'],
  )
  const wait = go(scene, file('push', job('t', ['run: sleep 60'], '    concurrency: deploy\n')))
  assert.deepEqual(
    wait.runs.map((r) => r.state),
    ['ok', 'stop', 'ok'],
  )
  assert(wait.runs[2].jobs[0].from > 40)
})

test('caches, artifacts, outputs and secrets', () => {
  const steps = [
    'uses: actions/checkout@v6',
    'uses: actions/setup-python@v6\n        with:\n          cache: pip',
    'run: pip install -r requirements.txt',
  ]
  const { runs, text } = go(
    `requirements.txt=ruff==0.16.9\n@push main\n@on main say=Two\nx=2\n@push main`,
    file('push', job('a', steps)),
  )
  assert.match(text, /pip cache is not found/)
  assert.match(text, /Cache restored from key/)
  assert(runs[1].took < runs[0].took)
  const b = go(
    'x=1\n@secret KEY=abc123\n@push main',
    file(
      'push',
      job(
        'build',
        [
          'uses: actions/checkout@v6',
          'id: v\n        run: echo "v=1.${{ github.run_number }}" >> "$GITHUB_OUTPUT"',
          'run: |\n          mkdir dist\n          tar -czf dist/a.tar x\n          sha256sum dist/a.tar\n          echo "key $KEY"\n        env:\n          KEY: ${{ secrets.KEY }}',
          'uses: actions/upload-artifact@v7\n        with:\n          name: a\n          path: dist',
        ],
        '    outputs:\n      v: ${{ steps.v.outputs.v }}\n      leak: ${{ secrets.KEY }}\n',
      ) +
        job(
          'ship',
          [
            'uses: actions/download-artifact@v8\n        with:\n          name: a',
            'run: sha256sum a.tar && echo "version ${{ needs.build.outputs.v }}, [${{ needs.build.outputs.leak }}]"',
          ],
          '    needs: build\n',
        ),
    ),
  )
  const sums = [...b.text.matchAll(/^ {4}([0-9a-f]{64}) {2}/gm)].map((m) => m[1])
  assert.equal(sums.length, 2)
  assert.equal(sums[0], sums[1])
  assert.match(b.text, /key \*\*\*/)
  assert(!b.text.includes('abc123'))
  assert.match(b.text, /version 1\.1, \[\]/)
})

test('forks get no secrets, and required checks decide', () => {
  const echo = 'run: echo "key=[$KEY]"\n        env:\n          KEY: ${{ secrets.KEY }}'
  const { text } = go(
    'x=1\n@secret KEY=abc\n@on f\nx=2\n@fork f\n@pull f',
    file('pull_request', job('t', [echo])),
  )
  assert.match(text, /key=\[\]/)
  assert.match(text, /key=\[\*\*\*\]/)
  const scene = 'x=1\n@require test\n@on f\ndocs/a.md=hi\n@pull f'
  const no = go(scene, file('\n  pull_request:\n    paths: [src/**]', job('test', ['run: echo hi'])))
  assert.equal(no.runs[0].checks.open, false)
  const yes = go(scene, file('pull_request', job('test', ['run: echo hi'], '    if: false\n')))
  assert.equal(yes.runs[0].checks.open, true)
})

test('two green branches can be red together', () => {
  const scene = `price.py=ADULT = 24\\n\\ndef price():\\n    return ADULT
bill.py=from price import price\\n\\ndef bill(n):\\n    return n * price()
test_bill.py=from bill import bill\\n\\ndef test_two():\\n    assert bill(2) == 48
@on rename by=Emre say=Better name
price.py=ADULT = 24\\n\\ndef fare():\\n    return ADULT
bill.py=from price import fare\\n\\ndef bill(n):\\n    return n * fare()
@pull rename
@on groups say=Groups
group.py=from price import price\\n\\ndef group(n):\\n    return n * price() - 5
test_group.py=from group import group\\n\\ndef test_ten():\\n    assert group(10) == 235
@pull groups
@merge rename
@merge groups`
  const { runs, text } = go(
    scene,
    file(
      '\n  push:\n    branches: [main]\n  pull_request:',
      job('test', ['uses: actions/checkout@v6', 'run: pip install -q pytest', 'run: pytest -q']),
    ),
  )
  assert.deepEqual(
    runs.map((r) => r.state),
    ['ok', 'ok', 'ok', 'bad'],
  )
  assert.match(text, /cannot import name 'price' from 'price'/)
})

test('approvals, timeouts, runners and reruns', () => {
  const room = 'x=1\n@environment production reviewers=Wim\n'
  const ship = file('push', job('ship', ['run: echo up'], '    environment: production\n'))
  assert.equal(go(room + '@push main', ship).runs[0].state, 'wait')
  const ok = go(room + '@approve production after=3m\n@push main', ship).runs[0]
  assert.equal(ok.state, 'ok')
  assert(ok.jobs[0].from >= 180)
  assert.equal(go(room + '@reject production after=3m\n@push main', ship).runs[0].state, 'bad')
  const slow = go(
    'x=1\n@push main',
    file('push', job('t', ['run: sleep 300'], '    timeout-minutes: 2\n')),
  ).runs[0]
  assert.equal(slow.jobs[0].state, 'stop')
  assert.equal(Math.round(slow.took), 120)
  const one = go(
    'x=1\n@runners 1\n@push main',
    file('push', job('a', ['run: sleep 20']) + job('b', ['run: sleep 20'])),
  ).runs[0]
  assert.equal(one.jobs[1].from, one.jobs[0].to)
  const again = go(
    'x=1\n@push main\n@rerun failed',
    file('push', job('a', ['run: sleep 20']) + job('b', ['run: test $GITHUB_RUN_ATTEMPT -gt 1'])),
  )
  assert.deepEqual(
    again.runs.map((r) => [r.state, r.again]),
    [
      ['bad', undefined],
      ['ok', 2],
    ],
  )
  assert(again.runs[1].jobs[0].kept)
})

test('a pipeline can build, push and roll out with Docker and Kubernetes', () => {
  const scene = `@docker
@kube
server.js=page('/', () => 'Lift')\\nlisten(3000)
Dockerfile=FROM node:24-slim\\nCOPY server.js .\\nCMD ["node", "server.js"]
$ kubectl create deployment lift --image=nginx --replicas=2
> kubectl get deployment lift`
  const { runs, text } = go(
    scene + '\n@push main',
    file(
      'push',
      job('ship', [
        'uses: actions/checkout@v6',
        'run: |\n          docker build -t ghcr.io/arven/lift:${{ github.run_number }} .\n          docker push ghcr.io/arven/lift:${{ github.run_number }}',
        'run: |\n          kubectl set image deployment/lift nginx=ghcr.io/arven/lift:${{ github.run_number }}\n          kubectl rollout status deployment/lift',
      ]),
    ),
  )
  assert.equal(runs[0].state, 'ok', text)
  assert.match(text, /successfully rolled out/)
  assert.match(text, /lift +2\/2/)
})

test('errors in the file point at their line', () => {
  const { list } = go(
    'x=1\n@push main',
    file('push', job('a', ['run: echo hi']).replace('runs-on', 'run-on')),
  )
  assert.equal(list[0].error.line, 5)
  assert.match(list[0].error.text, /Unexpected value 'run-on'/)
})

test('the setup is told in words', () => {
  const { groups, notes } = shelves(
    'a.py=x\\ny\n@on fares by=Emre say=New prices\nb.py=1\n@secret KEY=abc\n@environment production reviewers=Wim wait=5m',
  )
  assert.deepEqual(
    groups.map((g) => g.title),
    ['In the repository:', 'Emre on fares: New prices'],
  )
  assert.equal(groups[0].files[0].text, 'x\ny')
  assert.deepEqual(notes, ['Secret KEY', 'Environment production: needs Wim, waits 5m'])
  assert(!JSON.stringify(notes).includes('abc'))
})

test('the workflow in the playground does its task', () => {
  const r = samples.find(([, x]) => x.lang === 'flow')[1]
  assert(!reached(r.want, flow(r.before, r.code)))
  assert(reached(r.want, flow(r.before, repaired(r))))
})

test('a clone brings as much of the past as it was told to', () => {
  const scene =
    'x=1\n@push main\n@on main say=Two\nx=2\n@push main\n@on main say=Three\nx=3\n@tag v1\n@push main'
  const at = (more) =>
    printed(
      flow(
        scene,
        file(
          '\n  push:\n    branches: [main]',
          job('t', [
            'uses: actions/checkout@v6' + more,
            'run: git log --oneline | wc -l',
            'run: git tag',
          ]),
        ),
      ),
    )
  const lines = (t) => [...t.matchAll(/^ {4}(\d)$/gm)].map((m) => +m[1]).at(-1)
  assert.equal(lines(at('')), 1)
  assert.equal(lines(at('\n        with:\n          fetch-depth: 2')), 2)
  assert.equal(lines(at('\n        with:\n          fetch-depth: 0')), 3)
  assert.match(at('\n        with:\n          fetch-depth: 0'), /^ {4}v1$/m)
})

test('a tag from long ago starts nothing, and can be read', () => {
  const { runs, text } = go(
    'x=1\n@tag v41 before\n@on main say=Two\nx=2\n@push main',
    file(
      'push',
      job('t', [
        'uses: actions/checkout@v6\n        with:\n          fetch-depth: 0',
        'run: git describe --tags && git show v41:x',
      ]),
    ),
  )
  assert.equal(runs.length, 1)
  assert.match(text, /^ {4}v41-1-g[0-9a-f]{7}\n {4}1$/m)
})

test('each environment has its own settings', () => {
  const { text, runs } = go(
    `x=1
@environment practice
@environment summit
@var DATABASE=everywhere.db
@var summit/DATABASE=guests.db
@push main`,
    file(
      'push',
      job(
        'up',
        ['run: echo "into $DATABASE"\n        env:\n          DATABASE: ${{ vars.DATABASE }}'],
        '    strategy:\n      matrix:\n        to: [practice, summit]\n    environment: ${{ matrix.to }}\n',
      ),
    ),
  )
  assert.equal(runs[0].state, 'ok')
  assert.deepEqual(
    [...text.matchAll(/^ {4}into (.*)$/gm)].map((m) => m[1]),
    ['everywhere.db', 'guests.db'],
  )
})

test('packages differ by the time inside, until it’s held still', () => {
  const pack = (options) => {
    const steps = [
      'uses: actions/checkout@v6',
      `run: tar ${options} -cf a.tar x.txt y.txt && tar --full-time -tvf a.tar && sha256sum a.tar`,
    ]
    const { text } = go(
      'x.txt=1\ny.txt=22\n@push main',
      file('push', job('one', steps) + job('two', steps, '    needs: one\n')),
    )
    return {
      sums: [...text.matchAll(/^ {4}([0-9a-f]{64}) /gm)].map((m) => m[1]),
      rows: [...text.matchAll(/^ {4}(-rw.*)$/gm)].map((m) => m[1]),
    }
  }
  const loose = pack(''),
    still = pack('--sort=name --mtime=2026-01-01')
  assert.notEqual(loose.sums[0], loose.sums[1])
  assert.equal(still.sums[0], still.sums[1])
  assert.equal(still.rows.length, 4)
  // Laid out like GNU tar does it
  assert.match(still.rows[0], /^-rw-r--r-- runner\/runner +2 2026-01-01 00:00:00 x\.txt$/)
})

test('a laptop can sign in to the cloud, and a missing deployment can be ignored', () => {
  const says = (before, code) => printed(desk({ before, code }))
  assert.match(says('@laptop cloud\nx=1', 'cloud whoami'), /jonna/)
  assert.doesNotMatch(says('@laptop\nx=1', 'cloud whoami'), /jonna/)
  const { runs, text } = go(
    'x=1\n@kube\n@push main',
    file(
      'push',
      job('calm', ['run: kubectl delete deployment lift --ignore-not-found']) +
        job('loud', ['run: kubectl delete deployment lift']),
    ),
  )
  assert.deepEqual(states(runs[0]), { calm: 'ok', loud: 'bad' })
  assert.match(text, /deployments\.apps "lift" not found/)
})
test('a goal that forbids a word looks at the whole output and not at single lines', () => {
  const out = (text) => [{ out: text }]
  const want = '/^(?![^]*changes)[^]*Fay/'
  assert(!reached(want, out('Ada new old ← changes\nFay new new')))
  assert(reached(want, out('Ada new new\nFay new new')))
  // Without that, “^” is still the start of any line.
  assert(reached('/^Fay/', out('Ada\nFay')))
})
