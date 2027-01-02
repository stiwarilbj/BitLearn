// Python step by step: the calls that are put between the lines never change what a program does, and the
// counts are the same as those that CPython finds by watching the program.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { weave } from '../src/run/steps/weave.ts'
import { printed, repaired } from '../src/run/model.ts'
import { run } from './engines.mjs'
import { stepPrograms } from './step-programs.mjs'
import { taught } from '../src/algorithms/pages/index.ts'
import { pagesOf } from '../src/read/screens.ts'

const file = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const python = `
import json, sys, types, io, contextlib
job = json.load(sys.stdin)
parts = {name: compile(job["files"][name], name + ".py", "exec") for name in ("shapes", "steps")}

def fresh():
    # Each program starts with nothing drawn and nothing counted
    for name in parts:
        module = types.ModuleType(name)
        sys.modules[name] = module
        exec(parts[name], module.__dict__)
    return sys.modules["steps"]

def count():
    # How often each line of the program runs, as the interpreter itself sees it
    times = {}
    def watch(frame, event, _):
        if frame.f_code.co_filename != "<program>":
            return None
        if event == "line":
            times[frame.f_lineno] = times.get(frame.f_lineno, 0) + 1
        return watch
    return times, watch

out = []
for job_ in job["programs"]:
    steps = fresh()
    space = {"__name__": "program"}
    exec("from steps import *\\nfrom steps import _at_, _see_, _for_, _in_, _out_, _me_, _all_, _done_\\n" + job_["before"], space)
    plain = dict(space)
    times, watch = count()
    was = io.StringIO()
    with contextlib.redirect_stdout(was):
        code = compile(job_["code"], "<program>", "exec")
        sys.settrace(watch)
        try:
            if not job_["counts"]:
                exec(code, plain)
        finally:
            sys.settrace(None)
    steps._log.__init__()
    steps._me_ = steps._all_ = steps._log.frames[0]
    space["_me_"] = space["_all_"] = steps._me_
    now = io.StringIO()
    with contextlib.redirect_stdout(now):
        exec(compile(job_["woven"], "<woven>", "exec"), space)
    log = steps._log
    out.append({"plain": was.getvalue(), "woven": now.getvalue(), "trace": times, "times": log.times, "total": log.total, "made": log.made})
print(json.dumps(out))
`
// Lines that CPython counts in its own way: “for” and “while” come back once more, “else” never counts,
// and a line break in the middle of something makes several lines of one step.
const depth = (l) => (l.match(/[([{]/g) ?? []).length - (l.match(/[)\]}]/g) ?? []).length
const clear = (code) =>
  code.split('\n').flatMap((l, i, all) => {
    if (/^\s*(for|while|def|class|else|try|except|finally|global|import|from|@|#|""")/.test(l)) return []
    if (/\bfor\b|\blambda\b|"""/.test(l) || depth(l) || depth(all.slice(0, i).join('\n'))) return []
    if (/^\s*(if|elif)\b.*:\s*[^\s#]/.test(l)) return []
    if (/^class\b/.test(all[i - 1] ?? '')) return []
    return l.trim() ? [i + 1] : []
  })

// The programs of the course, the way they start and the way they're meant to end. Each of these starts with
// a mistake or never ends, so only its repaired version is compared.
const faulty = [2984, 2986, 2987, 3015, 3022, 3042, 3057]
const lessons = Object.entries(taught).flatMap(([id, t]) =>
  pagesOf(t)
    .map((p) => p.act)
    .filter((a) => a?.touch === 'run' && a.lang === 'steps' && !/\b(random|time|hash|id)\b/.test(a.code))
    .flatMap((a) =>
      (faulty.includes(+id) ? [repaired(a)] : [a.code, repaired(a)]).map((code) => ({
        code,
        before: a.before ?? '',
      })),
    ),
)
const programs = [...stepPrograms.map((code) => ({ code, before: '' })), ...lessons]
// “steps” and “race” count, and without the calls between the lines there's nothing to count.
const counts = ({ before, code }) => /\b(steps|race)\(/.test(before + code)
const answers = JSON.parse(
  execFileSync('python3', ['-I', '-B', '-c', python], {
    input: JSON.stringify({
      files: { shapes: file('../src/run/shapes/shapes.py'), steps: file('../src/run/steps/steps.py') },
      programs: programs.map((p) => ({ ...p, counts: counts(p), woven: weave(p.code).code })),
    }),
    encoding: 'utf8',
    maxBuffer: 1e9,
  }),
)

const alone = programs.map((p, i) => [p.code, answers[i], counts(p)]).filter((p) => !p[2])
test('a program prints the same with and without the calls between its lines', () => {
  assert.ok(alone.length > 70, String(alone.length))
  // With the calls, some drawings know more. What's printed is the same.
  const said = (text) => text.replace(/^\x05.*\n/gm, '')
  for (const [code, a] of alone) assert.equal(said(a.woven), said(a.plain), code)
})
test('the counts are what CPython sees', () => {
  let lines = 0
  for (const [code, a] of alone)
    for (const n of clear(code)) {
      assert.equal(a.times[n] ?? 0, a.trace[n] ?? 0, `line ${n} of\n${code}`)
      lines++
    }
  assert.ok(lines > 60, String(lines))
})
test('the small Python of the site counts the same as CPython', async () => {
  for (const [i, { code, before }] of programs.entries()) {
    const events = await run({ lang: 'steps', code, before })
    assert.ok(!events.some((e) => e.error), printed(events) + '\n' + code)
    const r = events.find((e) => e.replay).replay
    assert.deepEqual(Object.fromEntries(r.times), answers[i].times, code)
    assert.equal(r.total, answers[i].total)
    assert.equal(r.made, answers[i].made)
    // Everything that's printed or drawn is the same, too.
    const here = events.filter((e) => e.out !== undefined || e.shape)
    const want = answers[i].woven
      .split('\n')
      .slice(0, -1)
      .map((line) => (line[0] === '\x05' ? { shape: JSON.parse(line.slice(1)) } : { out: line }))
    assert.deepEqual(JSON.parse(JSON.stringify(here)), want, code)
    // The film only goes to lines that exist, and ends at the end.
    const last = code.split('\n').length
    for (const [line, call] of r.steps) {
      assert.ok(line >= 0 && line <= last)
      assert.ok(call === 0 || call <= r.made)
    }
    if (r.total < 600) assert.equal(r.steps.at(-1)[0], 0)
    for (const [by, , , , from, to] of r.calls) assert.ok(by >= 0 && from >= 0 && to >= from, code)
  }
})
test('mistakes are found on the line where they are', async () => {
  for (const [code, text, line] of [
    ['x = 1\nfor i in range(3):\n    x = x / (i - 1)', /divide by zero/, 3],
    ['def f(n):\n    return n + "a"\n\n\nprint(f(2))', /TypeError/, 2],
    ['x = [1, 2\nprint(x)', /SyntaxError/, null],
    ['n = 1\nwhile n > 0:\n    n += 1', /still isn’t done/, null],
    ['def down(n):\n    return down(n + 1)\n\ndown(0)', /recursion depth|pystack/, null],
    ['if True\n    print(1)', /SyntaxError/, 1],
  ]) {
    const events = await run({ lang: 'steps', code })
    const fault = events.find((e) => e.error)?.error
    assert.match(fault?.text ?? '', text, code)
    if (line) assert.equal(fault.line, line, code)
  }
})
