import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Minus, Plus, Trash2, X } from 'lucide-react'
import { night, traffic } from './machines'
import {
  Count,
  Do,
  Goal,
  Hit,
  paint,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
} from './kit'
import {
  awkFor,
  busy,
  clean,
  cleaner,
  due,
  jobs,
  lookUp,
  mishaps,
  relay,
  said,
  sales,
  schedule,
  second,
  session,
  shelves,
  signal,
  type Join,
  type Mishap,
  type Signal,
} from './shells'
import { Lines, Paper, Prompt } from './Terminal'
import type { Sims } from './model'
import './terminal.css'

const votes = 'tea coffee tea juice coffee tea cocoa tea juice tea coffee tea'.replaceAll(' ', '\\n')
const papers = {
  'votes.txt': 'votes.txt=' + votes,
  'access.log':
    'access.log=' +
    traffic()
      .map((h) => h.join(' '))
      .join('\\n'),
  'night.log':
    'night.log=' +
    night()
      .map((h) => h.join(' '))
      .join('\\n'),
  'guests.csv':
    'guests.csv=' +
    [
      'name,city,age',
      'Ben,Rome,31',
      'Cleo,Oslo,24',
      'Ann,Rome,45',
      'Dan,Lima,19',
      'Eve,Oslo,52',
      'Finn,Rome,28',
    ].join('\\n'),
}
const peek = (s: string) => (s ? s.replace(/\n$/, '').split('\n') : [])
// Commands in a row, with the text that goes from each one to the next. All of them really run.
export function StationsSim({ set }: { set: Sims['stations'] }) {
  const [list, change] = useState(set.start)
  const [shell] = useState(() => session(papers[set.file]))
  const { stages, events } = shell.belt(list.filter((l) => l.trim()).join(' | '))
  const fault = events.find((e) => e.error)?.error?.text.replace('Shell: ', '')
  const end = peek(stages.at(-1)?.out ?? '')
  const swap = (i: number, k: number) => {
    const next = [...list]
    ;[next[i], next[k]] = [next[k], next[i]]
    change(next)
  }
  const errors = stages.filter((s) => s.err).length + +!!fault
  return (
    <>
      <Goal
        now={{
          stages: list.length,
          rows: end.length,
          errors,
          right: +(!!set.want && end.map((l) => l.trim()).join('/') === set.want),
        }}
      />
      <ol className="tm-stations">
        {list.map((l, i) => {
          const s = fault ? undefined : stages[i],
            rows = peek(s?.out ?? '')
          return (
            <li key={i}>
              <div className="tm-station" style={{ background: paint(i + 2) }}>
                <span aria-hidden>{i ? '|' : '$'}</span>
                <input
                  aria-label={'Command ' + (i + 1)}
                  value={l}
                  spellCheck={false}
                  autoCapitalize="off"
                  onChange={(e) => change(list.map((x, k) => (k === i ? e.target.value : x)))}
                />
                {i > 0 && (
                  <>
                    <button
                      aria-label={`Move command ${i + 1} up`}
                      disabled={i < 2}
                      onClick={() => swap(i, i - 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      aria-label={`Move command ${i + 1} down`}
                      disabled={i === list.length - 1}
                      onClick={() => swap(i, i + 1)}
                    >
                      <ArrowDown />
                    </button>
                    <button
                      aria-label={`Remove command ${i + 1}`}
                      onClick={() => change(list.filter((_, k) => k !== i))}
                    >
                      <X />
                    </button>
                  </>
                )}
              </div>
              <pre className={s?.err ? 'bad' : undefined}>
                {s?.err
                  ? s.err.trim()
                  : rows.slice(0, i === list.length - 1 ? 8 : 4).join('\n') || '(nothing)'}
                {rows.length > (i === list.length - 1 ? 8 : 4) && (
                  <small>
                    {'\n'}… {plural(rows.length, 'line')} in all
                  </small>
                )}
              </pre>
            </li>
          )
        })}
      </ol>
      <Lines list={set.pool} pick={(l) => change([...list, l])} />
      <Row>
        <Reset run={() => change(set.start)} off={list === set.start} />
      </Row>
      <Say>
        {fault
          ? 'This line isn’t complete yet: ' + fault
          : `${plural(list.length, 'command')}, and ${plural(end.length, 'line')} at the end.`}
      </Say>
    </>
  )
}

const report = `#!/bin/bash
echo "shoes 12"
echo "cannot read hats.csv" >&2
echo "coats 7"
echo "cannot read bags.csv" >&2
echo "socks 31"`
const firsts = [
  ['', 'the screen'],
  ['> out.txt', 'a file'],
  ['>> out.txt', 'the end of a file'],
  ['| wc -l', 'the next program'],
  ['> /dev/null', 'nowhere'],
] as const
const seconds = [
  ['', 'the screen'],
  ['2> err.txt', 'a file of its own'],
  ['2>&1', 'wherever door 1 leads'],
  ['2> /dev/null', 'nowhere'],
] as const
// A program with two doors. Each door gets a pipe that leads somewhere.
export function PlumbingSim({ set }: { set: Sims['plumbing'] }) {
  const [one, lead] = useState<string>(set.one ?? ''),
    [two, guide] = useState<string>(set.two ?? ''),
    [early, turn] = useState(false),
    [times, again] = useState(1)
  const both = early && two === '2>&1' && one[0] === '>'
  const line =
    './report ' +
    (one[0] === '|' ? [two, one] : both ? [two, one] : [one, two]).filter(Boolean).join(' ')
  const shell = session('')
  shell.run(`cat > report <<'END'\n${report}\nEND\nchmod +x report`, false)
  const shown = range(times).flatMap(() =>
    shell
      .run(line, false)
      .flatMap((e) => (e.out ? peek(e.out).map((text) => ({ text, bad: e.tone === 'bad' })) : [])),
  )
  const out = peek(shell.text('out.txt') ?? ''),
    err = peek(shell.text('err.txt') ?? '')
  const errors = (l: string[]) => l.filter((x) => x.startsWith('cannot')).length
  const screen = shown.map((s) => s.text)
  const total = 5 * times
  const kept = screen.filter((l) => /^(cannot|\w+ \d)/.test(l)).length + out.length + err.length
  // Where each pipe ends in the drawing: screen, file, own file, next program, nowhere
  const end = (d: string) =>
    d === '' ? 0 : /out/.test(d) ? 1 : /err/.test(d) ? 2 : d[0] === '|' ? 3 : 4
  const a = end(one),
    b = two === '2>&1' ? (both ? 0 : a) : end(two)
  const names = ['Screen', 'out.txt', 'err.txt', 'wc -l', '/dev/null']
  const y = (i: number) => 26 + i * 47
  return (
    <>
      <Goal
        now={{
          screen: screen.length,
          screenErrors: errors(screen),
          file: out.length,
          fileErrors: errors(out),
          errfile: err.length,
          piped: a === 3 ? 1 : 0,
          lost: one[0] === '|' ? 0 : Math.max(0, total - kept),
          runs: times,
        }}
      />
      <Stage h={252} label={`Results go to ${names[a]}, errors go to ${names[b]}.`}>
        <rect className="tm-place here" x="6" y="78" width="104" height="96" rx="11" />
        <text className="tm-label here" x="58" y="122" textAnchor="middle">
          report
        </text>
        <text className="tm-label here small" x="58" y="140" textAnchor="middle">
          a program
        </text>
        <path className="tm-tube one" d={`M110 104C200 104 190 ${y(a) - 6} 278 ${y(a) - 6}`} />
        <path className="tm-tube two" d={`M110 150C200 150 190 ${y(b) + 7} 278 ${y(b) + 7}`} />
        <circle cx="110" cy="104" r="12" fill="#7fe5b4" stroke="#15171b" strokeWidth="2" />
        <circle cx="110" cy="150" r="12" fill="#ffa593" stroke="#15171b" strokeWidth="2" />
        <text className="tm-label here" x="110" y="109" textAnchor="middle" children="1" />
        <text className="tm-label here" x="110" y="155" textAnchor="middle" children="2" />
        {names.map((n, i) => (
          <g key={n} transform={`translate(278 ${y(i) - 18})`} opacity={i === a || i === b ? 1 : 0.38}>
            <rect className="tm-place" width="116" height="36" rx="8" />
            <text className="tm-label" x="58" y="23" textAnchor="middle" children={n} />
          </g>
        ))}
      </Stage>
      <Pick label="Door 1, the results, leads to" options={firsts} value={one} set={lead} />
      <Pick label="Door 2, the errors, leads to" options={seconds} value={two} set={guide} />
      <Row>
        {two === '2>&1' && one[0] === '>' && (
          <Toggle on={early} set={turn}>
            Write 2&gt;&amp;1 first
          </Toggle>
        )}
        <Count label="Times it runs" value={times} set={again} max={3} />
      </Row>
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', at: '~', text: line },
            ...(shown.length
              ? shown.map((s) => ({
                  kind: s.bad || s.text.startsWith('cannot') ? ('bad' as const) : ('out' as const),
                  text: s.text,
                }))
              : [{ kind: 'out' as const, text: '' }]),
          ]}
        />
      </div>
      <Stats
        items={[
          ['On the screen', plural(screen.length, 'line')],
          ['In out.txt', plural(out.length, 'line')],
          ['In err.txt', plural(err.length, 'line')],
        ]}
      />
      <Say>
        {both
          ? 'Door 2 was told to go where door 1 leads at that moment: the screen. Only then was door 1 moved.'
          : a === 3 && two !== '2>&1'
            ? 'Only door 1 is connected to the next program. It counts three lines and never hears of the errors.'
            : times > 1 && one === '> out.txt'
              ? 'A single > empties the file before every run.'
              : times > 1 && one === '>> out.txt'
                ? 'With >>, every run adds its lines at the end.'
                : `${errors(screen) ? 'The errors stay in view.' : 'No error shows up on the screen.'}`}
      </Say>
    </>
  )
}

const heads = ['name', 'price', 'item', 'state']
// Click together an awk program, and see which rows and columns it touches.
export function ColumnsSim({ set }: { set: Sims['columns'] }) {
  const [cols, pick] = useState(set.cols ?? [1]),
    [least, raise] = useState(set.least ?? 0),
    [paid, only] = useState(false),
    [sum, add] = useState(false),
    [by, group] = useState(false)
  const rows = sales.split('\n').map((l) => l.split(' '))
  const rule = awkFor({ cols, least, paid, sum, by })
  const [shell] = useState(() => session('sales.txt=' + sales.replaceAll('\n', '\\n')))
  const out = said(shell, `awk '${rule}' sales.txt`)
  const lit = rows.map((r) => +r[1] >= least && (!paid || r[3] === 'paid'))
  const used = sum ? (by ? [1, 2] : [2]) : cols
  return (
    <>
      <Goal
        now={{
          rows: lit.filter(Boolean).length,
          cols: cols.length,
          lines: peek(out).length,
          sum: sum && !by ? +out || 0 : 0,
          by: +(sum && by),
          least,
          paid: +paid,
        }}
      />
      <table className="tm-table">
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={h}>
                <button
                  aria-pressed={used.includes(i + 1)}
                  disabled={sum}
                  aria-label={'Column ' + (i + 1) + ', ' + h}
                  onClick={() =>
                    pick(
                      cols.includes(i + 1) ? cols.filter((c) => c !== i + 1) : [...cols, i + 1].sort(),
                    )
                  }
                >
                  ${i + 1} <small>{h}</small>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={lit[i] ? undefined : 'off'}>
              {r.map((c, k) => (
                <td key={k} className={lit[i] && used.includes(k + 1) ? 'on' : undefined}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Slide
        label="Price is at least"
        value={least}
        set={raise}
        max={100}
        step={5}
        show={least ? '$' + least : 'any'}
      />
      <Row>
        <Toggle on={paid} set={only}>
          Only paid ones
        </Toggle>
        <Toggle on={sum} set={add}>
          Add up the prices
        </Toggle>
        {sum && (
          <Toggle on={by} set={group}>
            One sum per name
          </Toggle>
        )}
      </Row>
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', at: '~', text: `awk '${rule}' sales.txt` },
            { kind: 'out', text: out || '(nothing)' },
          ]}
        />
      </div>
      <Say>
        {plural(lit.filter(Boolean).length, 'row')} pass the test in front of the braces. What’s inside
        the braces happens for each of them.
      </Say>
    </>
  )
}

const joins = [
  [';', '; always'],
  ['&&', '&& if it worked'],
  ['||', '|| if it failed'],
] as const
export function ChainSim({ set }: { set: Sims['chain'] }) {
  const [links, join] = useState<Join[]>(set.joins),
    [ok, fail] = useState(set.ok),
    [strict, turn] = useState(false)
  const { ran, code } = relay(links, ok, strict)
  const line = set.steps
    .map((s, i) => (i ? (links[i - 1] === ';' ? '; ' : ` ${links[i - 1]} `) : '') + s)
    .join('')
  const slot = 400 / set.steps.length
  return (
    <>
      <Goal
        now={{
          ran: ran.filter(Boolean).length,
          code,
          strict: +strict,
          semis: links.filter((l) => l === ';').length,
          ...Object.fromEntries(ran.map((r, i) => ['r' + (i + 1), +r])),
          ...Object.fromEntries(ok.map((r, i) => ['ok' + (i + 1), +r])),
        }}
      />
      <Stage
        h={128}
        live
        label={`${line}. ${plural(ran.filter(Boolean).length, 'command')} ran, exit status ${code}.`}
      >
        {set.steps.map((s, i) => {
          const x = i * slot + 5,
            w = slot - 26
          return (
            <g key={s}>
              {i > 0 && (
                <text className="tm-join" x={i * slot - 10} y="51" textAnchor="middle">
                  {links[i - 1]}
                </text>
              )}
              <Hit
                label={`Let ${s} ${ok[i] ? 'fail' : 'work'}`}
                on={!ok[i]}
                run={() => fail(ok.map((x, k) => (k === i ? !x : x)))}
                at={`translate(${x} 22)`}
              >
                <rect
                  className={'tm-step' + (ran[i] ? (ok[i] ? ' good' : ' bad') : '')}
                  width={w}
                  height="48"
                  rx="9"
                />
                <text
                  className={'tm-label' + (ran[i] ? ' here' : '')}
                  x={w / 2}
                  y="29"
                  textAnchor="middle"
                  children={s}
                />
              </Hit>
              <text
                x={x + w / 2}
                y="92"
                textAnchor="middle"
                children={ran[i] ? (ok[i] ? 'worked: 0' : 'failed: 1') : 'skipped'}
              />
            </g>
          )
        })}
        <text x="200" y="118" textAnchor="middle">
          Tap a command to let it fail
        </text>
      </Stage>
      {links.map((l, i) => (
        <Pick
          key={i}
          label={`Between ${set.steps[i]} and ${set.steps[i + 1]}`}
          options={joins}
          value={l}
          set={(v) => join(links.map((x, k) => (k === i ? v : x)))}
        />
      ))}
      {links.includes(';') && (
        <Row>
          <Toggle on={strict} set={turn}>
            set -e at the top
          </Toggle>
        </Row>
      )}
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', at: '~', text: (strict ? 'set -e; ' : '') + line },
            { kind: 'ask', at: '~', text: 'echo $?' },
            { kind: code ? 'bad' : 'out', text: String(code) },
          ]}
        />
      </div>
      <Say>
        {plural(ran.filter(Boolean).length, 'command')} ran.{' '}
        {code ? 'The line as a whole counts as failed.' : 'The line as a whole counts as a success.'}
      </Say>
    </>
  )
}

const every = Object.keys(shelves)
// The shell looks through the folders of PATH from left to right and takes the first hit.
export function LookupSim({ set }: { set: Sims['lookup'] }) {
  const [path, order] = useState(set.path),
    [name, ask] = useState(set.name)
  const found = lookUp(path, name)
  const swap = (i: number, k: number) => {
    const next = [...path]
    ;[next[i], next[k]] = [next[k], next[i]]
    order(next)
  }
  const left = every.filter((d) => !path.includes(d))
  return (
    <>
      <Goal
        now={{
          found: +!!found.folder,
          tries: found.tries,
          version: found.version ? +found.version : 0,
          folders: path.length,
        }}
      />
      <Pick
        label="Somebody types"
        options={set.names.map((n) => [n, n] as const)}
        value={name}
        set={ask}
      />
      <ol className="tm-path" aria-label="PATH">
        {path.map((d, i) => {
          const state =
            i < found.tries - 1 || (i === found.tries - 1 && !found.folder)
              ? 'no'
              : i === found.tries - 1
                ? 'yes'
                : ''
          return (
            <li key={d} className={state}>
              <b>{i + 1}</b>
              <div>
                <code>{d}</code>
                <small>
                  {Object.entries(shelves[d]).map(([n, v]) => (
                    <span key={n} className={n === name ? 'hit' : undefined}>
                      {n} {v}
                    </span>
                  ))}
                </small>
              </div>
              <em>{state === 'yes' ? 'found it' : state === 'no' ? 'not here' : 'never looked'}</em>
              <button aria-label={`Move ${d} up`} disabled={!i} onClick={() => swap(i, i - 1)}>
                <ArrowUp />
              </button>
              <button aria-label={`Take ${d} out`} onClick={() => order(path.filter((x) => x !== d))}>
                <Minus />
              </button>
            </li>
          )
        })}
      </ol>
      {!!left.length && (
        <Row>
          {left.map((d) => (
            <Do key={d} run={() => order([...path, d])} label={`Add ${d}`}>
              <Plus />
              <code>{d}</code>
            </Do>
          ))}
        </Row>
      )}
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', at: '~', text: 'echo $PATH' },
            { kind: 'out', text: path.join(':').replaceAll('~', '/home/ann') || '(empty)' },
            { kind: 'ask', at: '~', text: 'which ' + name },
            found.folder
              ? { kind: 'out', text: found.folder.replace('~', '/home/ann') + '/' + name }
              : { kind: 'bad', text: `${name}: command not found` },
          ]}
        />
      </div>
      <Say>
        {found.folder
          ? `${plural(found.tries, 'folder')} opened, then version ${found.version} started. ${every.filter((d) => path.includes(d) && name in shelves[d]).length > 1 ? 'The other copies never get a chance.' : ''}`
          : `The shell looked in ${plural(path.length, 'folder')} and gave up. The program may well exist somewhere else.`}
      </Say>
    </>
  )
}

const orders: [Signal, string][] = [
  ['TERM', 'kill'],
  ['KILL', 'kill -9'],
  ['STOP', 'kill -STOP'],
  ['CONT', 'kill -CONT'],
]
// Programs with a will of their own. Some save their work when asked to stop, and one doesn't listen.
export function TasksSim({ set }: { set: Sims['tasks'] }) {
  const [list, change] = useState(jobs),
    [on, pick] = useState(set.on ?? 501),
    [log, write] = useState<string[]>([]),
    [lost, lose] = useState(0),
    [forced, force] = useState(0)
  const ending = list.some((j) => j.state === 'ending')
  useEffect(() => {
    if (!ending) return
    const id = setTimeout(() => change(second), 900)
    return () => clearTimeout(id)
  }, [ending, list])
  const send = (how: Signal, name: string) => {
    const j = list.find((x) => x.pid === on)!
    if (how === 'KILL' && j.open) lose(lost + j.open)
    if (how === 'KILL') force(forced + 1)
    change(signal(list, on, how))
    write([...log.slice(-4), `${name} ${on}`])
  }
  const now = list.find((j) => j.pid === on)!,
    load = busy(list)
  return (
    <>
      <Goal
        now={{
          load,
          lost,
          forced,
          running: list.filter((j) => j.state !== 'gone').length,
          port: +(list[0].state === 'gone'),
          paused: list.filter((j) => j.state === 'paused').length,
        }}
      />
      <ul className="tm-jobs" aria-label="Running programs">
        {list.map((j) => (
          <li key={j.pid}>
            <button
              className={j.state}
              aria-pressed={on === j.pid}
              disabled={j.state === 'gone'}
              onClick={() => pick(j.pid)}
            >
              <code>{j.pid}</code>
              <span>
                <b>{j.name}</b>
                <small>
                  {j.state === 'gone'
                    ? 'gone'
                    : j.state === 'ending'
                      ? 'cleaning up…'
                      : j.state === 'paused'
                        ? 'paused'
                        : j.open
                          ? j.open + ' minutes not saved'
                          : j.port
                            ? 'holds port ' + j.port
                            : j.deaf
                              ? 'stuck'
                              : 'busy'}
                </small>
              </span>
              <i>
                <u
                  style={{ width: (j.state === 'running' || j.state === 'ending' ? j.cpu : 0) + '%' }}
                />
              </i>
              <em>{j.state === 'running' || j.state === 'ending' ? j.cpu : 0}%</em>
            </button>
          </li>
        ))}
      </ul>
      <Row>
        {orders.map(([how, name]) => (
          <Do key={how} main={how === 'TERM'} run={() => send(how, name)} off={now.state === 'gone'}>
            <code>
              {name} {on}
            </code>
          </Do>
        ))}
      </Row>
      <div className="tm-window">
        <Paper
          rows={
            log.length
              ? log.map((text) => ({ kind: 'ask', text }))
              : [{ kind: 'out', text: 'Pick a program above, then send it a signal.' }]
          }
        />
      </div>
      <Stats
        items={[
          ['Processor', load + '%'],
          ['Work lost', lost + ' min'],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            change(jobs())
            pick(set.on ?? 501)
            write([])
            lose(0)
            force(0)
          }}
          off={!log.length}
        />
      </Row>
      <Say>
        {lost
          ? 'With -9, the program gets no chance to save anything.'
          : now.deaf && log.at(-1) === 'kill 733'
            ? '733 got the message and ignored it. That’s its right, until you send -9.'
            : now.state === 'ending'
              ? 'It heard you, and is putting its things away.'
              : 'A plain kill asks. kill -9 doesn’t.'}
      </Say>
    </>
  )
}

const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const clock = (h: number, m: number) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')
// Five fields, and a week that shows when they come true
export function ScheduleSim({ set }: { set: Sims['schedule'] }) {
  const [line, type] = useState(set.line)
  const plan = schedule(line),
    fields = line.trim().split(/\s+/)
  const runs = plan
    ? week.map((_, d) =>
        due(plan, 21 + d, 12, (d + 1) % 7)
          ? plan.hours.map((h) => [h, plan.minutes.length] as const)
          : [],
      )
    : week.map(() => [])
  const count = (keep: (d: number, h: number) => boolean) =>
    runs.reduce((s, list, d) => s + list.reduce((t, [h, n]) => t + (keep(d, h) ? n : 0), 0), 0)
  const all = count(() => true)
  // Now is Thursday the 24th, 8:54.
  const next = plan
    ? range(8 * 24).flatMap((i) => {
        const at = new Date(Date.UTC(2026, 11, 24, 8 + i))
        return due(plan, at.getUTCDate(), at.getUTCMonth() + 1, at.getUTCDay()) &&
          plan.hours.includes(at.getUTCHours())
          ? plan.minutes
              .filter((m) => i || m > 54)
              .map(
                (m) =>
                  `${week[(at.getUTCDay() + 6) % 7]} ${at.getUTCDate()}, ${clock(at.getUTCHours(), m)}`,
              )
          : []
      })
    : []
  return (
    <>
      <Goal
        now={{
          runs: plan ? all : -1,
          night: count((_, h) => h < 6),
          work: count((d, h) => d < 5 && h >= 9 && h < 17),
          weekend: count((d) => d > 4),
          days: runs.filter((r) => r.length).length,
          valid: +!!plan,
        }}
      />
      <Prompt label="Schedule" value={line} set={type} sign="crontab:" />
      <div className="tm-fields">
        {['minute', 'hour', 'day', 'month', 'weekday'].map((n, i) => (
          <span key={n}>
            <code style={{ background: paint(i) }}>{fields[i] ?? '?'}</code>
            <small>{n}</small>
          </span>
        ))}
      </div>
      <Stage h={196} label={plan ? `This week it runs ${all} times.` : 'The schedule isn’t complete.'}>
        {range(9).map((i) => (
          <text
            key={i}
            x={46 + i * 3 * 14.6 + (i === 8 ? -8 : 0)}
            y="13"
            textAnchor="middle"
            children={i * 3}
          />
        ))}
        {week.map((d, y) => (
          <g key={d}>
            <text x="2" y={38 + y * 23.5} children={d} />
            {range(24).map((h) => {
              const n = runs[y].find((r) => r[0] === h)?.[1] ?? 0
              return (
                <rect
                  key={h}
                  className={'tm-hour' + (n ? ' on' : '') + (h < 6 ? ' night' : '')}
                  x={40 + h * 14.6}
                  y={22 + y * 23.5}
                  width="12.6"
                  height="21"
                  rx="3"
                  style={n ? { fillOpacity: 0.45 + 0.55 * Math.min(1, n / 4) } : undefined}
                />
              )
            })}
          </g>
        ))}
      </Stage>
      <Lines list={set.lines} pick={type} />
      <Say>
        {!plan
          ? 'Five fields are needed, and each one has its own range.'
          : all
            ? `${plural(all, 'run')} in this week. The next one: ${next[0] ?? 'later'}.`
            : 'Nothing happens this week.'}
      </Say>
    </>
  )
}

// A script that empties a folder, and four situations it may meet
export function DrySim({ set }: { set: Sims['dry'] }) {
  const [how, meet] = useState<Mishap>(set.how ?? 'fine'),
    [quotes, wrap] = useState(false),
    [strict, turn] = useState(false),
    [echo, say] = useState(false)
  const o = { quotes, strict, echo },
    kinds = Object.keys(mishaps) as Mishap[]
  const all = kinds.map((k) => clean(o, k))
  const harm = all.map((r) => r.files.filter((f) => f.gone && !f.trash).length)
  const r = all[kinds.indexOf(how)]
  return (
    <>
      <Goal
        now={{
          harm: harm.filter(Boolean).length,
          works: +(all[0].files.filter((f) => f.gone).length === 2),
          space: +all[3].files.some((f) => f.name.startsWith('old trash') && f.gone),
          lost: harm[kinds.indexOf(how)],
          echo: +echo,
        }}
      />
      <div className="tm-dry">
        <pre className="tm-code">{cleaner(o)}</pre>
        <ul className="tm-tree" aria-label="Files afterward">
          {r.files.map((f) => (
            <li key={f.name} className={f.gone ? (f.trash ? 'gone' : 'gone harm') : undefined}>
              {f.gone ? <Trash2 className="bin" aria-hidden /> : <Check aria-hidden />}
              <code>{f.name}</code>
              {f.gone && <small>{f.trash ? 'cleaned' : 'lost'}</small>}
            </li>
          ))}
        </ul>
      </div>
      <Pick
        label="Situation"
        options={kinds.map((k) => [k, mishaps[k].name] as const)}
        value={how}
        set={meet}
      />
      <Row>
        <Toggle on={quotes} set={wrap}>
          Quotes around $FOLDER
        </Toggle>
        <Toggle on={strict} set={turn}>
          set -eu
        </Toggle>
        <Toggle on={echo} set={say}>
          Only print it (echo)
        </Toggle>
      </Row>
      <div className="tm-window">
        <Paper
          rows={[
            {
              kind: 'ask',
              at: '~',
              text: (mishaps[how].set ? mishaps[how].set + ' ' : '') + './clean.sh',
            },
            {
              kind: r.code || /No such|too many|unbound/.test(r.out) ? 'bad' : 'out',
              text: r.out || '(nothing printed)',
            },
          ]}
        />
      </div>
      <Row>
        {kinds.map((k, i) => (
          <span key={k} className={'tm-badge' + (harm[i] ? ' bad' : '')}>
            {harm[i] ? <X aria-hidden /> : <Check aria-hidden />}
            {mishaps[k].name}
          </span>
        ))}
      </Row>
      <Say>
        {harm[kinds.indexOf(how)]
          ? `${plural(harm[kinds.indexOf(how)], 'file')} lost that had nothing to do with the trash.`
          : r.code
            ? 'The script stopped before it reached the rm.'
            : echo
              ? 'Nothing was deleted. You see the line as it would run.'
              : 'Only the trash is gone.'}
      </Say>
    </>
  )
}
