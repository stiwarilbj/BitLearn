import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { FormEvent, KeyboardEvent, ReactNode } from 'react'
import { ArrowUp, CornerDownLeft, CornerDownRight, FileText, Folder, Star } from 'lucide-react'
import type { Entry } from '../run/shell'
import { Do, Goal, Reset, Row, Say, Stats, Toggle, plural } from './kit'
import { machines } from './machines'
import { catches, caught, said, session, type Session } from './shells'
import type { Sims } from './model'
import './terminal.css'

export const tilde = (p: string) => p.replace(/^\/home\/ann(?=\/|$)/, '~')
export type Said = { kind: 'ask' | 'out' | 'bad'; text: string; at?: string }

// Tables with up to 60 letters in a line get smaller on narrow screens, so their columns stay whole.
const fit = (r: Said) => {
  const lines = r.text.split('\n'),
    cols = Math.max(...lines.map((l) => l.length))
  const table = r.kind === 'out' && lines.length > 1 && /\S {2,}\S|^[d-][rwx-]{9} /m.test(r.text)
  return table && cols <= 60 ? ({ '--cols': cols } as CSSProperties) : undefined
}
// What a shell printed, in the colors of a terminal
export function Paper({ rows, children }: { rows: Said[]; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [rows])
  return (
    <div className="tm-paper" ref={box} tabIndex={0} role="log" aria-label="Terminal output">
      {rows.map((r, i) => (
        <pre key={i} className={r.kind} style={fit(r)}>
          {r.at && <b>{r.at} </b>}
          {r.kind === 'ask' && <i>$ </i>}
          {r.kind === 'ask' ? r.text : r.text.split('\n').map((l, k) => <span key={k}>{l || ' '}</span>)}
        </pre>
      ))}
      {children}
    </div>
  )
}
// A line to type into, with a button for people who'd rather tap
export function Prompt(p: {
  label: string
  value: string
  set: (s: string) => void
  run?: () => void
  keys?: (e: KeyboardEvent<HTMLInputElement>) => void
  sign?: string
  go?: string
}) {
  const send = (e: FormEvent) => {
    e.preventDefault()
    p.run?.()
  }
  return (
    <form className="tm-line" onSubmit={send}>
      <span aria-hidden>{p.sign ?? '$'}</span>
      <input
        aria-label={p.label}
        value={p.value}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        onChange={(e) => p.set(e.target.value)}
        onKeyDown={p.keys}
      />
      {p.run && (
        <button type="submit" data-main>
          {p.go ?? 'Run'} <CornerDownLeft aria-hidden />
        </button>
      )}
    </form>
  )
}
export function Lines({ list, pick }: { list: string[]; pick: (s: string) => void }) {
  return (
    <div className="tm-chips" role="group" aria-label="Commands to try">
      {list.map((l) => (
        <button key={l} onClick={() => pick(l)}>
          <code>{l}</code>
        </button>
      ))}
    </div>
  )
}

const by = (a: string, b: string) => {
  const [x, y] = [a.split('/'), b.split('/')]
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1
  return x.length - y.length
}
const faces = { dir: Folder, file: FileText, link: CornerDownRight }
// The folders as they are now, with everything marked that the last command changed
function Tree({ now, was, here }: { now: Entry[]; was: Entry[]; here: string }) {
  const [before, after] = [was, now].map((l) => new Map(l.map((e) => [e.path, e])))
  const all = [...new Set([...before.keys(), ...after.keys()])].sort(by)
  const rows: ReactNode[] = []
  const skip = new Map<string, number>()
  for (const path of all) {
    const e = after.get(path) ?? before.get(path)!,
      old = before.get(path),
      gone = !after.has(path)
    const parent = path.slice(0, path.lastIndexOf('/')) || '/'
    if ([...skip.keys()].some((k) => k !== parent && path.startsWith(k + '/') && (skip.get(k) ?? 0) < 0))
      continue
    // Full folders such as /usr/bin only show their first few entries.
    const seen = (skip.get(parent) ?? 0) + 1
    skip.set(parent, seen)
    if (seen > 9 || e.depth > 4) {
      if (seen === 10)
        rows.push(
          <li key={path} style={{ paddingLeft: e.depth * 20 }} className="more">
            and {all.filter((x) => x.slice(0, x.lastIndexOf('/')) === parent).length - 9} more
          </li>,
        )
      continue
    }
    const state = gone
      ? 'gone'
      : !old && was.length
        ? 'new'
        : old && (old.size !== e.size || old.mode !== e.mode || old.days !== e.days) && e.kind !== 'dir'
          ? 'changed'
          : ''
    const Face = faces[e.kind]
    rows.push(
      <li
        key={path}
        className={state + (path === here ? ' here' : '')}
        style={{ paddingLeft: e.depth * 20 }}
      >
        <Face className={e.kind} aria-hidden />
        <code>{e.depth ? e.name : tilde(path)}</code>
        {path === here && <em>you</em>}
        {state && <small>{state === 'gone' ? 'deleted' : state}</small>}
      </li>,
    )
  }
  return (
    <ul className="tm-tree" aria-label="Folders and files">
      {rows}
    </ul>
  )
}
function Tasks({ shell }: { shell: Session }) {
  const list = shell.procs().sort((a, b) => b.cpu - a.cpu)
  return (
    <ul className="tm-tasks" aria-label="Running programs">
      {list.map((p) => (
        <li key={p.pid}>
          <code>{p.pid}</code>
          <span>
            {p.name}
            <i style={{ width: Math.max(1, p.cpu) + '%' }} />
          </span>
          <b>{Math.round(p.cpu)}%</b>
        </li>
      ))}
      {!list.length && <li>Nothing else is running.</li>}
    </ul>
  )
}
const gb = (n: number) => (n / 1024 ** 3).toFixed(1) + ' GB'
function DiskBar({ shell }: { shell: Session }) {
  const { size, used } = shell.disk(),
    held = shell.ghosts().reduce((s, g) => s + g.size, 0),
    part = Math.min(100, (100 * used) / size)
  const large = shell
    .entries('/', true)
    .filter((e) => e.kind === 'file' && e.size > 1e8)
    .sort((a, b) => b.size - a.size)
  return (
    <div className="tm-disk">
      <p>
        <b>{Math.min(100, Math.ceil(part))}% full</b> · {gb(Math.min(used, size))} of {gb(size)}
      </p>
      <span className={part > 95 ? 'full' : undefined}>
        <i style={{ width: part + '%' }} />
        {held > 0 && (
          <u style={{ width: (100 * held) / size + '%', left: part - (100 * held) / size + '%' }} />
        )}
      </span>
      {held > 0 && <p className="tm-held">{gb(held)} belong to a deleted file that is still open.</p>}
      <ul>
        {large.map((e) => (
          <li key={e.path}>
            <code>
              {e.name}
              <small>{e.path.slice(0, e.path.lastIndexOf('/'))}</small>
            </code>
            <b>{gb(e.size)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

// A real shell with files, programs and a disk of its own. Everything typed here gets run.
export function TerminalSim({ set }: { set: Sims['terminal'] }) {
  const root = set.root ?? '/home/ann'
  const [shell, start] = useState(() => session(machines[set.world])),
    [log, write] = useState<Said[]>([]),
    [line, type] = useState(set.first ?? ''),
    [was, keep] = useState<Entry[]>([]),
    [count, add] = useState({ commands: 0, errors: 0 }),
    [back, go] = useState(0),
    [choices, offer] = useState<string[]>([])
  const run = (text = line) => {
    if (!text.trim()) return
    const at = tilde(shell.cwd())
    keep(shell.entries(root))
    const events = shell.type(text)
    const said: Said[] = events.flatMap((e): Said[] => {
      if (e.error) return [{ kind: 'bad', text: e.error.text.replace('Shell: ', 'bash: ') }]
      return e.out ? [{ kind: e.tone === 'bad' ? 'bad' : 'out', text: e.out }] : []
    })
    const mine: Said = { kind: 'ask', at, text }
    write((l) => (/^\s*clear\s*$/.test(text) ? [] : [...l.slice(-40), mine, ...said]))
    add((c) => ({ commands: c.commands + 1, errors: c.errors + +(shell.code() !== 0) }))
    type('')
    go(0)
    offer([])
  }
  // Up and down walk through the lines from before.
  const recall = (step: number) => {
    const old = shell.typed(),
      n = Math.max(0, Math.min(old.length, back + step))
    go(n)
    type(n ? old[old.length - n] : '')
  }
  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      recall(e.key === 'ArrowUp' ? 1 : -1)
    } else if (e.key === 'Tab' && !e.shiftKey && line.trim()) {
      // Tab finishes a word. With nothing to finish, it moves on to the next control as usual.
      const done = shell.finish(line)
      offer(done.choices)
      if (done.line === line && !done.choices.length) return
      e.preventDefault()
      type(done.line)
    } else if (e.ctrlKey && e.key === 'c') {
      const at = tilde(shell.cwd())
      write((l) => [...l, { kind: 'ask', at, text: line + '^C' }])
      type('')
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault()
      write([])
    }
  }
  const here = shell.cwd(),
    inside = here === root || here.startsWith(root === '/' ? '/' : root + '/'),
    top = inside ? root : '/',
    now = shell.entries(top)
  const disk = shell.disk()
  return (
    <>
      <Goal
        now={{
          ...count,
          files: now.filter((e) => e.kind === 'file').length,
          folders: now.filter((e) => e.kind === 'dir').length,
          used: Math.ceil((100 * disk.used) / disk.size),
          running: shell.procs().length,
          done: set.check && count.commands ? +(shell.probe(set.check) === 0) : 0,
        }}
      />
      <div className="tm-desk">
        <div className="tm-window">
          <header>
            <i />
            <i />
            <i />
            <span>ann@web-1: {tilde(here)}</span>
          </header>
          <Paper rows={log}>
            {!log.length && <pre className="tip">Type a command, or tap one below.</pre>}
          </Paper>
          {!!choices.length && <pre className="tm-choices">{choices.slice(0, 12).join('  ')}</pre>}
          <Prompt label="Command" value={line} set={type} run={() => run()} keys={keys} />
        </div>
        <div className="tm-side">
          {set.side === 'tasks' ? (
            <Tasks shell={shell} />
          ) : set.side === 'disk' ? (
            <DiskBar shell={shell} />
          ) : (
            <Tree now={now} was={inside && was.length ? was : []} here={here} />
          )}
        </div>
      </div>
      {set.lines && <Lines list={set.lines} pick={run} />}
      <Row>
        <Do run={() => recall(1)} off={!shell.typed().length || back >= shell.typed().length}>
          <ArrowUp />
          Earlier command
        </Do>
        <Reset
          run={() => {
            start(session(machines[set.world]))
            write([])
            keep([])
            type(set.first ?? '')
            add({ commands: 0, errors: 0 })
            go(0)
            offer([])
          }}
          off={!count.commands}
          name="New machine"
        />
      </Row>
    </>
  )
}

// The same command with other switches. Each one says what it changes.
const switches = {
  ls: {
    files: `@system
photos/a.jpg=(a picture)
notes.txt=milk\\neggs
.hidden=(starts with a dot)
@file film.mov 1.4G 3
@file budget.csv 52K 40
@file talk.pdf 3.1M 12`,
    end: '',
    list: [
      ['-l', 'one line each, with owner, size and date'],
      ['-a', 'also names that start with a dot'],
      ['-h', 'sizes that people can read (with -l)'],
      ['-t', 'newest first'],
      ['-S', 'largest first'],
      ['-r', 'the other way around'],
    ],
  },
  sort: {
    files: 'scores.txt=Ben 9\\nCleo 120\\nAnn 45\\nBen 9\\nDan 8',
    end: ' scores.txt',
    list: [
      ['-k2', 'look at the second column'],
      ['-n', 'compare numbers, not letters'],
      ['-r', 'largest first'],
      ['-u', 'drop lines that are equal'],
    ],
  },
} as const
export function OptionsSim({ set }: { set: Sims['options'] }) {
  const kit = switches[set.command]
  const [on, turn] = useState<string[]>(set.on ?? []),
    [shell] = useState(() => session(kit.files))
  const list = kit.list.filter(([o]) => on.includes(o))
  const line = set.command + list.map(([o]) => ' ' + o).join('') + kit.end
  const out = said(shell, line)
  return (
    <>
      <Goal
        now={{
          on: list.length,
          lines: out.split('\n').length,
          ...Object.fromEntries(kit.list.map(([o]) => [o[1], +on.includes(o)])),
        }}
      />
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', text: line, at: '~' },
            { kind: 'out', text: out },
          ]}
        />
      </div>
      <div className="tm-options">
        {kit.list.map(([o, what]) => (
          <Toggle
            key={o}
            on={on.includes(o)}
            set={(yes) => turn(yes ? [...on, o] : on.filter((x) => x !== o))}
          >
            <code>{o}</code>
            <span>{what}</span>
          </Toggle>
        ))}
      </div>
    </>
  )
}

const dots = (s: string) => s.replace(/ /g, '␣').replace(/\n/g, '⏎')
// Shows what a program is handed once the shell has read the line.
export function SplitterSim({ set }: { set: Sims['splitter'] }) {
  const world = 'notes.txt=milk\nmy notes.txt=secret\nmy.txt=x\nhello.txt=hi'
  const [line, type] = useState(set.line)
  const shell = session(world)
  shell.run('name="my notes.txt"; empty=""', false)
  let words: string[] = [],
    fault = ''
  try {
    words = shell.words(line)
  } catch (e) {
    fault = (e as Error).message
  }
  const events = fault ? [] : shell.run(line, false)
  const bad = events.filter((e) => e.tone === 'bad' || e.error)
  const files = shell.entries().filter((e) => e.kind === 'file').length
  return (
    <>
      <Goal
        now={{
          args: Math.max(0, words.length - 1),
          errors: bad.length + +!!fault,
          files,
          changed: +(line !== set.line),
        }}
      />
      <Prompt label="Command line" value={line} set={type} />
      <p className="tm-cap">
        The shell already knows <code>name=&quot;my notes.txt&quot;</code>. This is what it hands over:
      </p>
      <div className="tm-args" aria-live="polite">
        {fault ? (
          <p>The line isn’t finished: {fault}.</p>
        ) : (
          words.map((w, i) => (
            <span key={i} className={i ? undefined : 'program'}>
              <small>{i ? 'argument ' + i : 'program'}</small>
              <code>{dots(w) || '(empty)'}</code>
            </span>
          ))
        )}
      </div>
      {!fault && (
        <div className="tm-window">
          <Paper
            rows={
              events.length
                ? events.map((e) => ({
                    kind: e.tone === 'bad' || e.error ? 'bad' : 'out',
                    text: e.out ?? e.error?.text ?? '',
                  }))
                : [{ kind: 'out', text: '(nothing printed, so it worked)' }]
            }
          />
        </div>
      )}
      <Lines list={set.lines} pick={type} />
      <Say>
        {fault
          ? 'A quote that opens has to close somewhere.'
          : `${plural(Math.max(0, words.length - 1), 'argument')}, and ${files} of 4 files are there afterward. ␣ stands for a space.`}
      </Say>
    </>
  )
}

// Files that light up when a pattern catches them
export function GlobsSim({ set }: { set: Sims['globs'] }) {
  const [pattern, type] = useState(set.pattern)
  const files = caught(set.files, pattern)
  const hit = files.filter((f) => f.hit)
  const [right, wrong] = [hit.filter((f) => f.want).length, hit.filter((f) => !f.want).length],
    want = files.filter((f) => f.want).length
  return (
    <>
      <Goal now={{ right, wrong, missing: want - right, caught: hit.length, letters: pattern.length }} />
      <Prompt label="Pattern" value={pattern} set={type} sign="$ ls" />
      <ul className="tm-files" aria-label="Files">
        {files.map((f) => (
          <li key={f.name} className={(f.hit ? 'hit' : '') + (f.hit && !f.want ? ' wrong' : '')}>
            <FileText aria-hidden />
            <code>{f.name}</code>
            {f.want && <Star role="img" aria-label="wanted" />}
          </li>
        ))}
      </ul>
      <div className="tm-window">
        <Paper
          rows={[
            {
              kind: hit.length ? 'ask' : 'bad',
              text: hit.length
                ? 'ls ' + hit.map((f) => f.name).join(' ')
                : `ls: cannot access '${pattern}': No such file or directory`,
            },
          ]}
        />
      </div>
      <Lines list={set.lines ?? Object.keys(helps)} pick={type} />
      <Say>
        {right} of {want} wanted files caught{wrong ? `, and ${wrong} too many` : ''}.{' '}
        {helps[pattern] ?? ''}
      </Say>
    </>
  )
}
const helps: Record<string, string> = {
  '*': 'A star stands for anything, also for nothing.',
  '*.jpg': 'Anything, as long as it ends in .jpg.',
  '???.jpg': 'Each question mark stands for exactly one letter.',
  '{cat,dog}*': 'Braces write the line out twice, once for each word.',
}
export { catches }

const texts = {
  log: `08:51 INFO  order 1001 paid
08:52 WARN  slow answer from the bank
08:53 INFO  order 1002 paid
08:54 ERROR bank did not answer
08:54 ERROR order 1003 not saved
08:55 info  someone wrote this by hand
08:56 ERROR no such shoe: 77
08:57 INFO  no errors since a minute`,
  code: `const price = 40
const prices = [40, 60]
function total(price, tax) {
  return price * (1 + tax)
}
// the Price is shown with tax
show(total(price, 0.19))`,
}
const flags = [
  ['-i', 'ignore capitals'],
  ['-v', 'the lines without it'],
  ['-w', 'whole words only'],
  ['-n', 'with line numbers'],
  ['-c', 'only count'],
  ['-E', 'more signs: | + ( )'],
] as const
// Every line of a text, with the ones lit that grep would print
export function LensSim({ set }: { set: Sims['lens'] }) {
  const [what, type] = useState(set.pattern),
    [on, turn] = useState<string[]>(set.on ?? []),
    [shell] = useState(() => session('log.txt=' + texts[set.text].replaceAll('\n', '\\n')))
  const rows = texts[set.text].split('\n')
  const clean = "'" + what.replaceAll("'", '') + "'"
  const line = `grep ${on.length ? on.join(' ') + ' ' : ''}${clean} log.txt`
  const out = said(shell, line)
  const pick = on.filter((o) => o !== '-c' && o !== '-n')
  const hits = what
    ? said(shell, `grep -n ${pick.join(' ')} ${clean} log.txt`)
        .split('\n')
        .map((l) => parseInt(l) - 1)
        .filter((i) => i >= 0)
    : []
  const found = new Set(
    on.includes('-v') || !what
      ? []
      : said(shell, `grep -o ${pick.join(' ')} ${clean} log.txt`)
          .split('\n')
          .filter(Boolean),
  )
  const want = set.want ? rows.flatMap((r, i) => (new RegExp(set.want!).test(r) ? [i] : [])) : []
  const right = want.filter((i) => hits.includes(i)).length
  return (
    <>
      <Goal
        now={{ hits: hits.length, right, wrong: hits.length - right, missing: want.length - right }}
      />
      <Prompt label="Look for" value={what} set={type} sign="grep" />
      <div className="tm-options">
        {flags.map(([o, say]) => (
          <Toggle
            key={o}
            on={on.includes(o)}
            set={(yes) => turn(yes ? [...on, o] : on.filter((x) => x !== o))}
          >
            <code>{o}</code>
            <span>{say}</span>
          </Toggle>
        ))}
      </div>
      <ol className="tm-text" aria-label="The text">
        {rows.map((r, i) => (
          <li key={i} className={hits.includes(i) ? 'hit' : undefined}>
            <code>{mark(r, hits.includes(i) ? found : new Set())}</code>
            {want.includes(i) && <Star role="img" aria-label="wanted" />}
          </li>
        ))}
      </ol>
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', text: line, at: '~' },
            { kind: 'out', text: what ? out || '(nothing)' : '(type a word above)' },
          ]}
        />
      </div>
      <Stats
        items={[
          ['Lines printed', hits.length],
          ['Lines in all', rows.length],
        ]}
      />
    </>
  )
}
function mark(row: string, found: Set<string>): ReactNode {
  const parts = [...found].filter((f) => row.includes(f))
  if (!parts.length) return row
  const rule = new RegExp(
    '(' + parts.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')',
  )
  return row.split(rule).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s))
}
