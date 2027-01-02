import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Check,
  ChevronRight,
  FileText,
  Folder,
  Play,
  RotateCcw,
  Square,
  WandSparkles,
} from 'lucide-react'
import { Inline } from '../read/Text'
import {
  inviting,
  languages,
  lit,
  manifest,
  reached,
  repaired,
  tables,
  type Chart,
  type Event,
  type Fault,
  type Lang,
  type Run,
  type Table,
  type Cells,
} from './model'
import { start, webpage } from './engine'
import { pieces } from './highlight'
import { LaneView, OrderView } from './Threads'
import { NetView } from './Machines'
import { ShelvesView } from './Shelves'
import { ReplayView, worth } from './Replay'
import { HallView } from './Hall'
import { clocks, FlowView, Shelves, tongue } from './Pipeline'
import { FilmView } from './Film'
import type { Film } from './flow/film'
import { MeterView, PicView, StrandView, TrackView, TrayView } from './Kernel'
import './run.css'

const colors = ['#3f7de8', '#e0702f', '#12a66a', '#a35be0', '#d9a514', '#e0528b']
const tidy = (n: number) =>
  Math.abs(n) >= 1e6 || (n && Math.abs(n) < 0.001)
    ? n.toExponential(1)
    : String(+n.toFixed(Math.abs(n) < 10 ? 2 : 1))

const isPython = (l: Lang) => /^(python|threads|cluster|shapes|steps|hall)$/.test(l)

// The simulators of the compiler course use it as well, with lines that light up.
export function Editor({
  lang,
  code,
  original,
  wrong,
  change,
  run,
  out,
  lit,
  times,
  name,
}: {
  lang: Lang
  code: string
  original: string
  wrong?: number
  change: (s: string) => void
  run: () => void
  out: () => void
  lit?: Set<number>
  // How often each line ran
  times?: Map<number, number>
  name?: string
}) {
  const help = useId()
  const lines = useMemo(() => pieces(code, lang), [code, lang]),
    text = code.split('\n'),
    was = useMemo(() => new Set(original.split('\n')), [original])
  // The browser's own way to insert text keeps undo working.
  const insert = (s: string) => document.execCommand('insertText', false, s)
  const top = Math.max(1, ...(times?.values() ?? []))
  const short = (n: number) => (n < 10000 ? String(n) : Math.round(n / 1000) + 'K')
  return (
    <div className="run-editor" data-times={times ? '' : undefined}>
      <pre aria-hidden="true">
        {lines.map((l, i) => (
          <span
            key={i}
            className={
              'run-line' +
              (lit?.has(i + 1) ? ' lit' : '') +
              (wrong === i + 1 ? ' wrong' : inviting(text[i]) ? ' try' : !was.has(text[i]) ? ' own' : '')
            }
            data-n={i + 1}
            data-times={times?.has(i + 1) ? short(times.get(i + 1)!) + '×' : undefined}
            style={
              times?.has(i + 1)
                ? ({
                    '--heat':
                      Math.round((100 * Math.log(1 + times.get(i + 1)!)) / Math.log(1 + top)) + '%',
                  } as CSSProperties)
                : undefined
            }
          >
            {l.map(([k, s], j) => (k ? <i key={j} className={'run-' + k} children={s} /> : s))}
            {'\n'}
          </span>
        ))}
      </pre>
      <textarea
        aria-label={name ?? languages[lang] + ' code'}
        aria-describedby={help}
        value={code}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => {
          const box = e.currentTarget,
            { selectionStart: a, selectionEnd: b } = box
          const line = code.slice(0, a).split('\n').at(-1)!
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            run()
          } else if (e.key === 'Escape') {
            e.stopPropagation()
            out()
          } else if (e.key === 'Tab') {
            e.preventDefault()
            const step = isPython(lang) ? 4 : 2
            if (!e.shiftKey) insert(' '.repeat(step - (line.length % step)))
            else {
              const from = a - line.length,
                n = Math.min(step, code.slice(from).match(/^ */)![0].length)
              if (!n) return
              box.setSelectionRange(from, from + n)
              document.execCommand('delete')
              box.setSelectionRange(Math.max(from, a - n), Math.max(from, b - n))
            }
          } else if (e.key === 'Enter' && a === b) {
            const pad = line.match(/^ */)![0]
            if (!pad && !/[:{([]\s*$/.test(line)) return
            e.preventDefault()
            insert('\n' + pad + (/[:{([]\s*$/.test(line) ? (isPython(lang) ? '    ' : '  ') : ''))
          }
        }}
      />
      <span id={help} hidden>
        Tab indents. Press Escape to leave the editor.
      </span>
    </div>
  )
}

function Grid({ t }: { t: Table }) {
  return (
    <div className="run-table" tabIndex={0} role="group" aria-label="Table">
      <table>
        <thead>
          <tr>
            {t.columns.map((c, i) => (
              <th key={i} children={c} />
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j} className={x === null ? 'none' : typeof x === 'number' ? 'num' : ''}>
                  {x === null ? 'NULL' : String(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!t.rows.length && <p>No rows</p>}
      {!!t.more && <p>and {t.more.toLocaleString('en-US')} more rows</p>}
    </div>
  )
}

function Plot({ c, old }: { c: Chart; old?: Chart }) {
  if (c.kind === 'bars') {
    const rows = c.rows as [string, number][],
      top = Math.max(...rows.map((r) => Math.abs(r[1])), 1e-9)
    return (
      <figure className="run-chart">
        {c.title && <figcaption>{c.title}</figcaption>}
        {rows.map(([name, v], i) => (
          <div key={i} className="run-bar">
            <span>{name}</span>
            <i>
              <i
                style={{
                  width: (100 * Math.abs(v)) / top + '%',
                  background: v < 0 ? colors[1] : colors[0],
                }}
              />
            </i>
            <b>{tidy(v)}</b>
          </div>
        ))}
      </figure>
    )
  }
  const rows = c.rows as [string, number[]][],
    past =
      old?.kind === 'line' && old.rows.length === rows.length ? (old.rows as [string, number[]][]) : []
  const all = [...rows, ...past].flatMap((r) => r[1])
  let low = Math.min(...all),
    high = Math.max(...all)
  if (low > 0 && low < high * 0.6) low = 0
  if (low === high) high = low + 1
  const W = 420,
    H = 190,
    left = 46,
    longest = Math.max(...[...rows, ...past].map((r) => r[1].length)) - 1
  const x = (i: number) => left + (i / longest) * (W - left - 10),
    y = (v: number) => 12 + (1 - (v - low) / (high - low)) * (H - 40)
  const line = (v: number[]) =>
    v.map((n, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(n).toFixed(1)).join('')
  const same = JSON.stringify(past) === JSON.stringify(rows)
  return (
    <figure className="run-chart">
      {c.title && <figcaption>{c.title}</figcaption>}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          (c.title || 'Chart') +
          ': ' +
          rows.map(([n, v]) => `${n} from ${tidy(v[0])} to ${tidy(v.at(-1)!)}`.trim()).join(', ')
        }
      >
        {[low, (low + high) / 2, high].map((v) => (
          <g key={v}>
            <path className="rule" d={`M${left} ${y(v)}H${W - 10}`} />
            <text x={left - 6} y={y(v) + 5} textAnchor="end" children={tidy(v)} />
          </g>
        ))}
        <text x={left} y={H - 6} children="0" />
        <text x={W - 10} y={H - 6} textAnchor="end" children={longest} />
        {!same && past.map((r, i) => <path key={i} className="old" d={line(r[1])} />)}
        {rows.map((r, i) => (
          <path key={i} className="now" d={line(r[1])} stroke={colors[i % colors.length]} />
        ))}
        {longest < 24 &&
          rows.map((r, i) =>
            r[1].map((v, j) => (
              <circle key={i + '.' + j} cx={x(j)} cy={y(v)} r="3" fill={colors[i % colors.length]} />
            )),
          )}
      </svg>
      {(rows.length > 1 || (past.length > 0 && !same)) && (
        <p className="run-legend">
          {rows.length > 1 &&
            rows.map(([n], i) => (
              <span
                key={n}
                style={{ '--dot': colors[i % colors.length] } as CSSProperties}
                children={n}
              />
            ))}
          {past.length > 0 && !same && (
            <span style={{ '--dot': 'var(--run-old)' } as CSSProperties}>your last run</span>
          )}
        </p>
      )}
    </figure>
  )
}

// The lamp of the lighthouse as a strip of film: one box for every beat
export function Lamp({ film }: { film: NonNullable<Event['lamp']> }) {
  const all = film.reduce((n, [, w]) => n + w, 0),
    cut = 96
  let left = cut
  return (
    <figure className="run-lamp" role="img" aria-label={lit(film)}>
      {film.map(([on, n], i) => {
        const w = Math.min(n, left)
        left -= w
        return (
          w > 0 && (
            <i key={i} className={on ? 'on' : undefined} style={{ '--beats': w } as CSSProperties} />
          )
        )
      })}
      {all > cut && <span>and {all - cut} more beats</span>}
    </figure>
  )
}

// A picture made of cells. Numbers are shaded from low to high. Each word has its own color, a "#"
// is a wall, and a dot or a space stays empty.
function Board({ g }: { g: Cells }) {
  const all = g.rows.flat(),
    numbers = all.filter((v) => typeof v === 'number'),
    names = [...new Set(all.map(String))].filter((s) => !/^[.# ]?$/.test(s) && !/^\d+$/.test(s))
  const low = Math.min(0, ...numbers),
    high = Math.max(...numbers, low + 1e-9),
    wide = Math.max(...g.rows.map((r) => r.length)),
    long = Math.max(...all.map((v) => tidyCell(v).length))
  return (
    <figure className="run-chart">
      {g.title && <figcaption>{g.title}</figcaption>}
      <div
        className="run-cells"
        role="img"
        aria-label={(g.title || 'Grid') + ', ' + g.rows.length + ' rows of ' + wide}
        style={
          { '--wide': wide, '--cell': (long > 4 ? 4.6 : long > 2 ? 3 : 2.1) + 'em' } as CSSProperties
        }
      >
        {g.rows.map((r, y) =>
          Array.from({ length: wide }, (_, x) => {
            const v = r[x] ?? ''
            const number = typeof v === 'number'
            const share = number ? (v - low) / (high - low) : 0
            const kind = v === '#' ? 'wall' : /^[. ]?$/.test(String(v)) ? 'none' : ''
            return (
              <span
                key={y + '.' + x}
                className={kind || (number ? (share > 0.55 ? 'deep' : 'shade') : 'word')}
                style={
                  number
                    ? {
                        background: `color-mix(in srgb, ${colors[0]} ${Math.round(share * 100)}%, var(--bg))`,
                      }
                    : kind
                      ? undefined
                      : {
                          background: `color-mix(in srgb, ${named[v] ?? colors[names.indexOf(String(v)) % colors.length] ?? colors[3]} ${named[v] ? 75 : 38}%, var(--bg))`,
                        }
                }
                children={kind || wide > 16 || named[v] ? '' : tidyCell(v)}
              />
            )
          }),
        )}
      </div>
    </figure>
  )
}
// Words that are colors look like that color and need no text.
const named: Record<string, string> = {
  red: '#e5484d',
  blue: '#3e7bfa',
  green: '#2f9e5b',
  yellow: '#f2c230',
  orange: '#f08c3a',
  gray: '#8b8f98',
}
const tidyCell = (v: string | number) => (typeof v === 'number' ? tidy(v) : v)

// The files next to a Dockerfile or a manifest. A tap opens one, because no `cat` can show it here.
function Shelf({ r }: { r: Run }) {
  const [seen, see] = useState('')
  const files = manifest(r)
    .setup.split('\n')
    .filter((l) => l.includes('=') && !/^(\$|@\w+)/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replaceAll('\\n', '\n')])
  if (!files.length) return null
  const text = files.find((f) => f[0] === seen)?.[1]
  return (
    <div className="run-shelf">
      <p className="run-files">
        <span>In this folder:</span>
        {files.map(([name]) => (
          <button
            key={name}
            aria-expanded={seen === name}
            onClick={() => see(seen === name ? '' : name)}
          >
            <FileText />
            {name}
          </button>
        ))}
      </p>
      {text !== undefined && <pre tabIndex={0} aria-label={seen} children={text} />}
    </div>
  )
}

// What runs before the visible code: more code, tables or files.
function Ahead({ r }: { r: Run }) {
  if (!r.before || r.lang === 'html') return null
  if (r.lang === 'sql') {
    const all = tables(r.before)
    return (
      <details className="run-ahead" open>
        <summary>
          <ChevronRight />
          The tables
        </summary>
        <div className="run-tables">
          {all.map((t) => (
            <figure key={t.name}>
              <figcaption>{t.name}</figcaption>
              <Grid t={{ ...t, rows: t.rows.slice(0, 6), more: Math.max(0, t.rows.length - 6) }} />
            </figure>
          ))}
        </div>
      </details>
    )
  }
  if (r.lang === 'flow' || onLaptop(r)) return <Shelves r={r} />
  if (inSongs(r)) return null
  if (inHarbor(r) && r.lang !== 'cluster') return <Shelf r={r} />
  if (r.lang === 'shell') {
    // "@file path size days" is a file with a size, and "path=text" one with contents.
    const files = r.before
      .split('\n')
      .filter((l) => l && !/^(\$|@(?!file)\w+) /.test(l))
      .map((l) => (l[0] === '@' ? l.split(' ').slice(1, 3) : [l.split('=')[0]]))
    if (!files.length) return null
    return (
      <p className="run-files">
        <span>In this folder:</span>
        {files.map(([name, size]) => (
          <span key={name}>
            {name.endsWith('/') ? <Folder /> : <FileText />}
            {name}
            {size && <small>{size}</small>}
          </span>
        ))}
      </p>
    )
  }
  // Lines with @ are notes for the machine, not code.
  const code =
    isPython(r.lang) || r.lang === 'gpu'
      ? r.before.replace(/^@[a-z]+( .*)?\n?/gm, '').trimEnd()
      : r.before
  if (!code) return null
  return (
    <details className="run-ahead">
      <summary>
        <ChevronRight />
        Code that runs first
      </summary>
      <pre>
        {pieces(code, r.lang).map((l, i) => (
          <span key={i}>
            {l.map(([k, s], j) => (k ? <i key={j} className={'run-' + k} children={s} /> : s))}
            {'\n'}
          </span>
        ))}
      </pre>
    </details>
  )
}

// Docker and kubectl answer with wide tables. They get the full width, and their columns stay in line.
// A shell in the practice repository, with git
const onLaptop = (r: Run) => r.lang === 'shell' && /^@laptop\b/m.test(r.before ?? '')
// A shell in the songs of a band, with git and a picture of the history
const inSongs = (r: Run) => r.lang === 'shell' && /^@(git|people)\b/m.test(r.before ?? '')
const inHarbor = (r: Run) =>
  r.lang === 'flow' ||
  r.lang === 'cluster' ||
  onLaptop(r) ||
  inSongs(r) ||
  (/^(shell|docker|yaml)$/.test(r.lang) && /^@(docker|kube)\b/m.test(r.before ?? ''))
const columns = (text: string) => /^[A-Z][A-Z-]+( ID|\([A-Z]\))? {2,}[A-Z]/.test(text)

// A double-click on Run lands its second press on Stop, because both share one place. Presses on Stop
// don’t count for this many milliseconds, which is how long most systems wait for a second click.
const settle = 500

const flat = (list: Event[]) => new Set(list.flatMap((e) => e.out?.split('\n') ?? []))

export function Runner({ r, solved }: { r: Run; solved?: () => void }) {
  const [code, write] = useState(r.code),
    [events, set] = useState<Event[]>([]),
    [past, keep] = useState<Event[]>([]),
    [ran, mark] = useState<string | null>(null),
    [state, go] = useState<'idle' | 'busy' | 'done'>('idle'),
    [stopped, halt] = useState(false),
    [height, grow] = useState(120)
  const stop = useRef<(() => void) | null>(null),
    began = useRef(0),
    main = useRef<HTMLButtonElement>(null),
    list = useRef<Event[]>([]),
    view = useRef<HTMLIFrameElement>(null)
  const [pages, open] = useState<string[]>([])
  const [won, win] = useState(false)
  // Every run plays its pictures from the beginning.
  const [turn, again] = useState(0)
  // Where the history stands before the first command
  const [opening, setOpening] = useState<Film>()
  useEffect(() => {
    if (!inSongs(r)) return
    let here = true
    import('./flow/band').then((b) => here && setOpening(b.opening(r.before)))
    return () => {
      here = false
    }
  }, [r])
  useEffect(() => () => stop.current?.(), [])
  const web = r.lang === 'html'
  const add = (e: Event) => {
    list.current = [...list.current, e]
    set(list.current)
    if (r.want && reached(r.want, list.current)) win(true)
  }
  useEffect(() => {
    if (won) solved?.()
  }, [won])
  useEffect(() => {
    if (!web) return
    const hear = (e: MessageEvent) => {
      if (e.source !== view.current?.contentWindow || !e.data?.page) return
      if (e.data.height) grow(Math.min(420, Math.max(60, Math.ceil(e.data.height))))
      else add(e.data)
    }
    addEventListener('message', hear)
    return () => removeEventListener('message', hear)
  }, [web])
  const run = (what = code) => {
    stop.current?.()
    if (ran !== null) keep(list.current)
    list.current = []
    set([])
    mark(what)
    halt(false)
    again((n) => n + 1)
    if (web) {
      // A comment makes every run a new document, even for the same code.
      const page =
        webpage(what, r.before, document.documentElement.classList.contains('dark')) +
        `<!-- ${performance.now()} -->`
      open((all) => [...all.slice(-1), page])
      return go('done')
    }
    go('busy')
    began.current = performance.now()
    let over = false
    const end = start({ lang: r.lang, code: what, before: r.before }, (e) => {
      if (over) return
      if (e.done) {
        over = true
        stop.current = null
        go('done')
      } else if (!e.started) add(e)
    })
    stop.current = () => {
      over = true
      stop.current = null
      end()
      halt(true)
      go('done')
    }
    if (over) stop.current = null
  }
  // A page is drawn right away, and again whenever the reader stops typing for a moment.
  const latest = useRef(run)
  useEffect(() => {
    latest.current = run
  })
  useEffect(() => {
    if (!web || ran === code) return
    const id = setTimeout(() => latest.current(), ran === null ? 0 : 450)
    return () => clearTimeout(id)
  }, [web, code, ran])
  const fault: Fault | undefined = events.find((e) => e.error)?.error,
    stale = ran !== null && ran !== code,
    repeat = ran === code && state !== 'idle'
  const seen = useMemo(() => flat(past), [past])
  const old = past.filter((e) => e.chart)
  let charts = 0,
    flows = 0
  const times = clocks(events.flatMap((e) => (e.flow ? [e.flow] : [])))
  const found = events.find((e) => e.replay)?.replay,
    replay = found && worth(found) ? found : undefined
  // The replay starts at its end, where everything has been done.
  const [spot, move] = useState<number | null>(null)
  useEffect(() => move(null), [turn])
  const moment = replay ? (spot ?? replay.steps.length - 1) : 0
  const pictures = events.flatMap((e) => (e.shape ? [e.shape] : []))
  const film = events.find((e) => e.film)?.film,
    side = film && film.frames.at(-1)!.places.length < 2
  const body: ReactNode[] = events.map((e, i) =>
    e.film || e.shape || e.replay ? null : e.table ? (
      <Grid key={i} t={e.table} />
    ) : e.chart ? (
      <Plot key={i} c={e.chart} old={old[charts++]?.chart} />
    ) : e.grid ? (
      <Board key={i} g={e.grid} />
    ) : e.lamp ? (
      <Lamp key={i} film={e.lamp} />
    ) : e.net ? (
      <NetView key={i} n={e.net} previous={past.find((event) => event.net)?.net} />
    ) : e.hall ? (
      <HallView key={i} h={e.hall} />
    ) : e.lanes ? (
      <LaneView key={i} l={e.lanes} />
    ) : e.orders ? (
      <OrderView key={i} o={e.orders} />
    ) : e.pic ? (
      <PicView key={i} p={e.pic} />
    ) : e.meter ? (
      <MeterView key={i} m={e.meter} />
    ) : e.strands ? (
      <StrandView key={i} s={e.strands} />
    ) : e.trays ? (
      <TrayView key={i} t={e.trays} />
    ) : e.tracks ? (
      <TrackView key={i} t={e.tracks} />
    ) : e.flow ? (
      <FlowView key={ran + ':' + i} f={e.flow} clock={times[flows++]} calm={times.length > 2} />
    ) : e.out !== undefined ? (
      <span
        key={i}
        className={
          'run-out' +
          (e.tone ? ' ' + e.tone : past.length && !seen.has(e.out) ? ' new' : '') +
          (columns(e.out) ? ' columns' : '')
        }
        children={e.out || ' '}
      />
    ) : null,
  )
  return (
    <div
      className="run"
      data-lang={r.lang}
      data-state={state}
      data-won={won || undefined}
      data-wide={inHarbor(r) || undefined}
      data-film={inSongs(r) || undefined}
    >
      <Ahead r={r} />
      <div className="run-panes">
        <div className="run-code">
          <div className="run-bar-top">
            <b>{r.lang === 'yaml' || r.lang === 'flow' ? manifest(r).name : languages[r.lang]}</b>
            {code !== r.code && (
              <button
                onClick={() => {
                  write(r.code)
                  main.current?.focus()
                }}
              >
                <RotateCcw />
                Reset
              </button>
            )}
          </div>
          <Editor
            lang={r.lang === 'flow' ? tongue(manifest(r).name) : r.lang}
            code={code}
            original={r.code}
            wrong={stale ? undefined : (fault?.line ?? events.find((e) => e.at)?.at)}
            lit={replay && !stale ? new Set([replay.steps[moment]?.[0] ?? 0]) : undefined}
            times={replay && !stale ? new Map(replay.times) : undefined}
            change={write}
            run={() => run()}
            out={() => main.current?.focus()}
          />
        </div>
        <div className="run-result">
          <div className="run-bar-top">
            <b>{web ? 'Page' : 'Output'}</b>
            {state === 'busy' ? (
              <button
                className="run-go stop"
                // The time of the press itself. A busy page may only hear about it later.
                onClick={(e) => e.timeStamp - began.current > settle && stop.current?.()}
              >
                <Square />
                Stop
              </button>
            ) : (
              <button ref={main} className="run-go" onClick={() => run()}>
                <Play />
                {repeat ? 'Run again' : 'Run'}
              </button>
            )}
          </div>
          <div className={'run-screen' + (stale && !web ? ' stale' : '')} role="log" aria-live="polite">
            {/* Each run gets a frame of its own, because a frame that is still loading ignores a new
                page. The old one stays in sight until the new one is ready. */}
            {pages.map((page, i) => {
              const last = i === pages.length - 1
              return (
                <iframe
                  key={page}
                  className={last ? undefined : 'before'}
                  title="The page"
                  aria-hidden={!last || undefined}
                  sandbox="allow-scripts"
                  style={{ height }}
                  // The frame gets its size first. Otherwise, a page that measures itself while it
                  // loads would sometimes find itself in a frame that's 0 pixels wide.
                  ref={(frame) => {
                    if (last) view.current = frame
                    if (!frame || frame.srcdoc === page) return
                    frame.getBoundingClientRect()
                    frame.srcdoc = page
                  }}
                  onLoad={(e) => {
                    // The empty frame has loaded as well, before the page was put in.
                    if (e.currentTarget.srcdoc === page)
                      open((all) => (all.length > 1 && all.at(-1) === page ? [page] : all))
                  }}
                />
              )
            })}
            {ran === null && opening && <FilmView f={opening} start />}
            {ran === null && !web && <p className="run-hint">Press Run to see what it does.</p>}
            {pictures.length > 0 && (
              <ShelvesView key={'shape' + ran + turn} list={pictures} busy={state === 'busy'} />
            )}
            {film ? (
              <div className="run-split" data-side={side || undefined}>
                <FilmView key={ran} f={film} />
                <div>{body}</div>
              </div>
            ) : (
              body
            )}
            {fault && (
              <p className="run-fault">
                {fault.line! > 0 && fault.line! <= code.split('\n').length && !stale && (
                  <b>Line {fault.line}: </b>
                )}
                {fault.text}
              </p>
            )}
            {state === 'done' && !web && !events.some((e) => !e.replay) && (
              <p className="run-hint">
                {stopped ? 'You stopped it.' : 'It ran, but it didn’t print anything.'}
              </p>
            )}
            {replay && !stale && <ReplayView r={replay} at={moment} go={move} code={code.split('\n')} />}
          </div>
          {stale && !web && (
            <p className="run-stale">You changed the code. Run it again to see what happens.</p>
          )}
        </div>
      </div>
      {r.task && (
        <div className="run-task" data-done={won || undefined}>
          <p>
            {won && <Check aria-label="Done" />}
            <span>
              <Inline text={r.task} />
            </span>
          </p>
          {r.fix.length > 0 && (!won || code === r.code) && (
            <button
              onClick={() => {
                const next = r.fix.every(([from]) => code.includes(from))
                  ? repaired({ ...r, code })
                  : repaired(r)
                write(next)
                run(next)
              }}
            >
              <WandSparkles />
              Change it for me
            </button>
          )}
        </div>
      )}
    </div>
  )
}
