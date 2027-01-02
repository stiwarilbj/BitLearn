// Python step by step: the calls that are put between the lines never change what a program does, and the
// counts are the same as those that CPython finds by watching the program.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { weave } from '../src/run/steps/weave.ts'
import { printed } from '../src/run/model.ts'
import { run } from './engines.mjs'
import { stepPrograms } from './step-programs.mjs'

const file = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const python = `
import json, sys, types, io, contextlib
job = json.load(sys.stdin)
for name in ("shapes", "steps"):
    module = types.ModuleType(name)
    sys.modules[name] = module
    exec(compile(job["files"][name], name + ".py", "exec"), module.__dict__)
steps = sys.modules["steps"]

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
    steps._log.__init__()
    steps._me_ = steps._all_ = steps._log.frames[0]
    space = {"__name__": "program"}
    exec("from steps import *\\nfrom steps import _at_, _see_, _for_, _in_, _out_, _me_, _all_, _done_\\n" + job_["before"], space)
    plain = dict(space)
    times, watch = count()
    was = io.StringIO()
    with contextlib.redirect_stdout(was):
        code = compile(job_["code"], "<program>", "exec")
        sys.settrace(watch)
        try:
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
const broken = (l) => {
  const open = (l.match(/[([{]/g) ?? []).length,
    shut = (l.match(/[)\]}]/g) ?? []).length
  return open !== shut
}
const clear = (code) =>
  code.split('\n').flatMap((l, i, all) => {
    if (/^\s*(for|while|def|class|else|try|except|finally|global|import|from|@|#|""")/.test(l)) return []
    if (/\bfor\b|\blambda\b|"""/.test(l) || broken(l) || broken(all[i - 1] ?? '')) return []
    if (/^\s*(if|elif)\b.*:\s*[^\s#]/.test(l)) return []
    if (/^class\b/.test(all[i - 1] ?? '')) return []
    return l.trim() ? [i + 1] : []
  })

const programs = stepPrograms.map((code) => ({ code, before: '' }))
const answers = JSON.parse(
  execFileSync('python3', ['-I', '-B', '-c', python], {
    input: JSON.stringify({
      files: { shapes: file('../src/run/shapes/shapes.py'), steps: file('../src/run/steps/steps.py') },
      programs: programs.map(({ code, before = '' }) => ({ code, before, woven: weave(code).code })),
    }),
    encoding: 'utf8',
    maxBuffer: 1e9,
  }),
)

test('a program prints the same with and without the calls between its lines', () => {
  programs.forEach(({ code }, i) => assert.equal(answers[i].woven, answers[i].plain, code))
})
test('the counts are what CPython sees', () => {
  let lines = 0
  programs.forEach(({ code }, i) => {
    for (const n of clear(code)) {
      assert.equal(answers[i].times[n] ?? 0, answers[i].trace[n] ?? 0, `line ${n} of\n${code}`)
      lines++
    }
  })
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
