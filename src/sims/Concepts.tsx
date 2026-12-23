import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Undo2 } from 'lucide-react'
import type { Sims, Story } from './model'
import { Do, Goal, Hit, Options, Pick, Reset, Row, Say, Slide, Stage, Stats, Toggle, paint } from './kit'
import { query, tables, type Cell } from './sql'
import {
  begin,
  everyMix,
  latest,
  levels,
  next,
  sees,
  tales,
  transfer,
  type Base,
  type Level,
} from './transfer'

const show = (v: Cell) =>
  v === null ? <em>NULL</em> : typeof v === 'number' ? String(+v.toFixed(2)) : String(v)
export function Sql({ set }: { set: Sims['sql'] }) {
  const [code, write] = useState(set.query),
    [at, move] = useState(0)
  const { stages, error } = useMemo(() => query(code), [code])
  const k = Math.min(at, stages.length - 1),
    s = stages[k],
    done = !error && k === stages.length - 1
  const used = Object.keys(tables).filter((t) => new RegExp(`\\b${t}\\b`, 'i').test(code))
  const only = stages.at(-1)
  return (
    <>
      <Goal
        now={{
          rows: done ? s.rows.length : NaN,
          edited: +(code.trim() !== set.query.trim()),
          failed: +!!error,
          answer:
            done && only!.rows.length === 1 && only!.cols.length === 1 ? Number(only!.rows[0][0]) : NaN,
        }}
      />
      <textarea
        className="code-edit"
        aria-label="SQL query"
        rows={Math.max(4, code.split('\n').length)}
        value={code}
        spellCheck={false}
        onChange={(e) => {
          write(e.target.value)
          move(0)
        }}
      />
      <div className="sql-steps" role="group" aria-label="Stages of the query">
        {stages.map((x, i) => (
          <button key={i} aria-pressed={i === k} onClick={() => move(i)}>
            {x.name.match(/^(LEFT JOIN|CROSS JOIN|INNER JOIN|GROUP BY|ORDER BY|\w+)/)![0]}
          </button>
        ))}
      </div>
      {error && (
        <p className="sim-say sim-bad" role="status">
          {error}
        </p>
      )}
      {s && (
        <>
          <Say>
            <b>{s.name}</b>
          </Say>
          <div className="sql-table sim-scroll">
            <table>
              <thead>
                <tr>
                  {s.cols.map((c, i) => (
                    <th key={i}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r, i) => (
                  <tr key={i} className={s.out?.[i] ? 'out' : ''}>
                    {r.map((v, j) => (
                      <td
                        key={j}
                        style={
                          s.group && {
                            background: `color-mix(in srgb, ${paint(s.group[i])} 45%, var(--bg))`,
                          }
                        }
                      >
                        {show(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {!s.rows.length && <p className="sim-note">No rows are left.</p>}
          </div>
          <Say>{s.say}</Say>
        </>
      )}
      <Row>
        <Do off={k < 1} run={() => move(k - 1)}>
          <ChevronLeft />
          Back
        </Do>
        <Do main off={k >= stages.length - 1} run={() => move(k + 1)}>
          Next stage
          <ChevronRight />
        </Do>
        <Reset
          off={code === set.query}
          name="First query"
          run={() => {
            write(set.query)
            move(0)
          }}
        />
      </Row>
      <details className="sql-tables">
        <summary>All tables you can use</summary>
        <ul>
          {Object.entries(tables).map(([name, t]) => (
            <li key={name}>
              <b>{name}</b> ({t.cols.join(', ')}), {t.rows.length} rows
              {used.includes(name) ? ', used here' : ''}
            </li>
          ))}
        </ul>
      </details>
    </>
  )
}

const packets = 12
export function Tcp({ set }: { set: Sims['tcp'] }) {
  const [lost, lose] = useState<number[]>(set.loss === undefined ? [] : [set.loss]),
    [delay, far] = useState(set.delay ?? 5),
    [size, open] = useState(set.window ?? 1),
    [fixed, hold] = useState(false)
  const run = useMemo(
    () => transfer({ packets, delay, window: size, lost, fixed }),
    [delay, size, lost, fixed],
  )
  const { trips, answers, end } = run,
    h = 330,
    Y = (t: number) => 24 + (t / Math.max(40, end)) * (h - 40)
  const top = Math.max(4, ...run.windows)
  return (
    <>
      <Goal
        now={{
          time: end,
          sent: trips.length,
          lost: trips.filter((t) => t.lost).length,
          window: Math.floor(top),
          arrived: packets,
        }}
      />
      <Stage h={h} live label="Packets on their way from left to right. Choose one to lose it.">
        <text x={64} y={13} textAnchor="middle">
          Sender
        </text>
        <text x={262} y={13} textAnchor="middle">
          Receiver
        </text>
        <path d={`M64 20V${h - 8}M262 20V${h - 8}`} className="sim-axis" />
        {answers.map((a, i) => (
          <path key={i} d={`M262 ${Y(a.sent)}L64 ${Y(a.arrives)}`} className="tcp-answer" />
        ))}
        {trips.map((t) => {
          const x = t.lost ? 180 : 262,
            y = t.lost ? Y(t.sent) + (Y(t.arrives) - Y(t.sent)) * 0.58 : Y(t.arrives)
          return (
            <Hit
              key={t.id}
              label={`Packet ${t.n + 1}${t.again ? ', sent again' : ''}${t.lost ? ', lost. Let it through' : '. Lose it'}`}
              on={t.lost}
              run={() => lose(t.lost ? lost.filter((x) => x !== t.id) : [...lost, t.id])}
            >
              <path d={`M64 ${Y(t.sent)}L262 ${Y(t.arrives)}`} stroke="transparent" strokeWidth={9} />
              <path
                d={`M64 ${Y(t.sent)}L${x} ${y}`}
                stroke={t.lost ? '#e4572e' : t.again ? '#7d5fd6' : '#2f80ed'}
                strokeWidth={2.4}
              />
              {t.lost && (
                <path d={`M${x - 5} ${y - 5}l10 10m0-10l-10 10`} stroke="#e4572e" strokeWidth={3} />
              )}
              <text x={56} y={Y(t.sent) + 4} textAnchor="end" className="small">
                {(!trips.some((o) => o.id < t.id && Y(t.sent) - Y(o.sent) < 9) || t.again) && t.n + 1}
              </text>
            </Hit>
          )
        })}
        <g transform="translate(296 0)">
          <text x={48} y={13} textAnchor="middle">
            Window to {Math.floor(top)}
          </text>
          <path d={`M4 20V${h - 8}`} className="sim-axis" />
          {run.windows.map((w, t) => (
            <rect
              key={t}
              x={4}
              y={Y(t)}
              width={(Math.floor(w) / top) * 88}
              height={Math.max(0.8, Y(1) - Y(0) + 0.3)}
              fill="#ffcf4a"
            />
          ))}
        </g>
      </Stage>
      <Say>
        {trips.some((t) => t.lost)
          ? `Lost packets are red, and what was sent again is purple. All ${packets} have arrived after ${end} ticks.`
          : `All ${packets} packets arrive after ${end} ticks. Tap a blue line to lose that packet.`}
      </Say>
      <Stats
        items={[
          ['Ticks', end],
          ['Packets sent', trips.length],
          ['Sent again', trips.filter((t) => t.again).length],
        ]}
      />
      <Slide
        label="Travel time one way"
        min={2}
        max={12}
        value={delay}
        set={(v) => (far(v), lose([]))}
      />
      <Slide
        label="Window at the start"
        min={1}
        max={12}
        value={size}
        set={(v) => (open(v), lose([]))}
      />
      <Row>
        <Toggle on={fixed} set={(v) => (hold(v), lose([]))}>
          Keep the window as it is
        </Toggle>
        <Do
          main
          run={() => {
            const free = trips.filter((t) => !t.lost && !t.again)
            if (free.length) lose([...lost, free[Math.floor(free.length / 2)].id])
          }}
          off={lost.length > 5}
        >
          Lose one
        </Do>
        <Reset off={!lost.length} name="Lose nothing" run={() => lose([])} />
      </Row>
      <p className="sim-note">
        Dotted lines are answers. They always name the next packet that’s missing.
      </p>
    </>
  )
}

export function Tx({ set }: { set: Sims['tx'] }) {
  const [story, open] = useState<Story>(set.story),
    [level, choose] = useState<Level>(set.level ?? 1),
    [path, walk] = useState<number[]>([])
  const tale = tales[story]
  const states = path.reduce<Base[]>(
      (all, i) => [...all, next(story, all.at(-1)!, i, level)!],
      [begin(story)],
    ),
    b = states.at(-1)!
  const can = [0, 1].map((i) => !!next(story, b, i, level)),
    over = !can[0] && !can[1],
    issue = over ? tale.check(latest(b), b.tx[0], b.tx[1]) : ''
  const stopped = b.tx.filter((t) => t.state === 'failed').length
  const every = useMemo(() => everyMix(story, level), [story, level])
  const wipe = () => walk([])
  return (
    <>
      <Goal now={{ wrong: +!!issue, done: +(over && !issue), aborted: stopped, level }} />
      <p className="sim-say">{tale.about}</p>
      <div className="threads">
        {tale.steps.map((steps, me) => {
          const t = b.tx[me]
          return (
            <section key={me} style={{ background: `color-mix(in srgb, ${paint(me)} 20%, var(--bg))` }}>
              <h4>Transaction {'AB'[me]}</h4>
              <ol>
                {steps.map((s, i) => (
                  <li
                    key={i}
                    className={
                      t.state === 'failed' ? 'past' : t.pc === i ? 'here' : t.pc > i ? 'past' : ''
                    }
                  >
                    <code>{s.text}</code>
                  </li>
                ))}
              </ol>
              <Do
                main={can[me]}
                off={!can[me]}
                run={() => walk([...path, me])}
                label={`Next step of ${'AB'[me]}`}
              >
                {t.state === 'failed'
                  ? 'Stopped'
                  : t.state !== 'open'
                    ? 'Finished'
                    : can[me]
                      ? 'Next step of ' + 'AB'[me]
                      : 'Has to wait'}
              </Do>
            </section>
          )
        })}
      </div>
      <div className="tx-data">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>saved</th>
              <th>A sees</th>
              <th>B sees</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(tale.start).map((k) => (
              <tr key={k}>
                <th>{tale.names[k]}</th>
                <td>{latest(b)[k]}</td>
                {[0, 1].map((me) => (
                  <td key={me} className={k in b.tx[me].mine ? 'mine' : ''}>
                    {b.tx[me].state === 'open' ? sees(b, me, k, level) : '–'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={'sim-say' + (issue ? ' sim-bad' : '')} role="status">
        {issue ||
          (over
            ? stopped
              ? 'One was stopped, so the data is still right.'
              : 'Everything is right.'
            : b.said)}
      </p>
      <Row>
        <Do off={!path.length} run={() => walk(path.slice(0, -1))}>
          <Undo2 />
          Back
        </Do>
        <Reset off={!path.length} run={wipe} />
      </Row>
      <Pick
        label="Isolation level"
        options={levels.map((l, i) => [i, l] as const)}
        value={level}
        set={(l) => {
          choose(l as Level)
          wipe()
        }}
      />
      <Stats
        items={[
          ['Possible orders', every.all],
          ['End badly', every.wrong.length],
          ['Need a second try', every.failed],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            ' story',
            <Pick
              label="Story"
              options={(Object.keys(tales) as Story[]).map((k) => [k, tales[k].name] as const)}
              value={story}
              set={(s) => {
                open(s)
                wipe()
              }}
            />,
          ],
        ]}
      />
      <p className="sim-note">
        You’re the scheduler. Yellow values are changes that aren’t committed yet.
      </p>
    </>
  )
}
