import type { Interview } from './model.ts'
export type Step = { cells: string[]; active: number[]; note: string }
// Keep tracing within the worker's existing output limit, including long or custom inputs.
const trace = `import json
_steps = 0
_chars = 0
def trace(cells, active, note):
    global _steps, _chars
    if _steps == -1:
        return
    if _steps >= 48 or _chars >= 6500:
        print("Trace shortened.")
        _steps = -1
        return
    shown = [str(x)[:16] for x in cells[:20]]
    data = json.dumps([shown, list(active)[:20], str(note)[:88]])
    print("@step@" + data)
    _steps += 1
    _chars += len(data)+7
`
export function program(lesson: Interview, code: string, args: string, tests: boolean) {
  if (!tests) return trace + '\n' + code + '\nprint(solve(' + args + '))'
  return (
    'def trace(*args): pass\n' +
    code +
    '\n' +
    lesson.examples
      .map(
        ({ args, expected }, i) =>
          `actual = solve(${args})
print("Case ${i + 1}", "PASS" if actual == ${expected} else "FAIL", "  got", repr(actual), " expected", repr(${expected}))`,
      )
      .join('\n')
  )
}
export function readTrace(text: string) {
  const steps: Step[] = [],
    lines: string[] = []
  for (const line of text.split('\n')) {
    if (line.startsWith('@step@')) {
      try {
        const [cells, active, note] = JSON.parse(line.slice(6))
        if (Array.isArray(cells) && Array.isArray(active) && typeof note === 'string') {
          steps.push({
            cells: cells.slice(0, 20).map(String),
            active: active.filter(Number.isInteger),
            note,
          })
          continue
        }
      } catch {
        /* Keep malformed trace lines visible as ordinary user output. */
      }
    }
    lines.push(line)
  }
  return { steps, output: lines.join('\n') }
}
export function draft(lesson?: Interview) {
  if (!lesson) return
  try {
    const stored = JSON.parse(localStorage.getItem('bitlearn.python.' + lesson.id) ?? 'null')
    if (
      stored?.base === lesson.code &&
      typeof stored?.code === 'string' &&
      typeof stored?.args === 'string'
    )
      return { code: stored.code as string, args: stored.args as string }
  } catch {
    /* A blocked storage API should not block the editor. */
  }
  return { code: lesson.code, args: lesson.examples[0].args }
}
