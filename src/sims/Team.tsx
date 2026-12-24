import { useMemo, useState } from 'react'
import { ArrowRight, Bot, Dices } from 'lucide-react'
import {
  apart,
  between,
  crews,
  finish,
  join,
  measure,
  plans,
  schedule,
  streaks,
  tails,
  toggle,
  trace,
  work,
  type Bill,
  type Crew,
  type Test,
} from './team.ts'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  paint,
  plural,
  range,
} from './kit'
import type { Sims } from './model'
import './agents.css'

const letter = (i: number) => 'ABCDEF'[i]
export function PlanSim({ set }: { set: Sims['plan'] }) {
  const first = plans[set.plan ?? 'trip']
  const [p, change] = useState(first),
    [workers, hire] = useState(set.workers ?? 2),
    [from, start] = useState<number>()
  const slots = schedule(p, workers),
    tail = tails(p),
    end = slots ? finish(slots) : 0,
    longest = tail ? Math.max(...tail) : 0
  // Jobs that may not slip: what comes before them and what comes after fills the whole length.
  const critical = (i: number) => {
    if (!tail || !slots) return false
    const before = (k: number): number =>
      Math.max(0, ...p.links.filter((l) => l[1] === k).map((l) => before(l[0]) + p.jobs[l[0]].min))
    return before(i) + tail[i] === longest
  }
  const spot = (i: number) => {
    const n = p.jobs.length,
      a = (i / n) * 2 * Math.PI - Math.PI / 2
    return [180 + 128 * Math.cos(a), 92 + 68 * Math.sin(a)]
  }
  const tap = (i: number) => {
    if (from === undefined) return start(i)
    if (from !== i) change(toggle(p, from, i))
    start(undefined)
  }
  const wide = 330 / Math.max(end, 12)
  const total = p.jobs.reduce((s, j) => s + j.min, 0)
  return (
    <>
      <Goal
        now={{
          minutes: slots ? end : 999,
          workers,
          links: p.links.length,
          longest: tail ? longest : 999,
          stuck: +!slots,
          idle: slots ? end * workers - total : 999,
        }}
      />
      <Stage
        w={360}
        h={190}
        live
        label="Jobs and what they wait for. Choose two jobs to link or unlink them"
      >
        <defs>
          <marker
            id="ag-tip"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="9"
            markerHeight="9"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" fill="var(--ink)" />
          </marker>
        </defs>
        {p.links.map(([a, b]) => {
          const [x1, y1] = spot(a),
            [x2, y2] = spot(b),
            d = Math.hypot(x2 - x1, y2 - y1),
            [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d]
          // Leave the box at its edge, whichever side that is.
          const gap = Math.min(42 / Math.abs(ux || 0.01), 17 / Math.abs(uy || 0.01))
          return (
            <path
              key={a + '-' + b}
              d={`M${x1 + ux * gap} ${y1 + uy * gap}L${x2 - ux * (gap + 3)} ${y2 - uy * (gap + 3)}`}
              className={'sim-axis ag-link' + (critical(a) && critical(b) ? ' hot' : '')}
              markerEnd="url(#ag-tip)"
            />
          )
        })}
        {p.jobs.map((j, i) => {
          const [x, y] = spot(i)
          return (
            <Hit
              key={j.name}
              at={`translate(${x - 41} ${y - 16})`}
              label={`${j.name}, ${j.min} minutes`}
              on={from === i}
              run={() => tap(i)}
            >
              <rect
                width={82}
                height={32}
                rx={9}
                className="sim-dot"
                fill={from === i ? '#fff' : critical(i) ? '#ffa593' : '#9fc3ff'}
                strokeDasharray={from === i ? '5 3' : undefined}
              />
              <text x={41} y={14} textAnchor="middle" className="on small">
                {j.name}
              </text>
              <text x={41} y={27} textAnchor="middle" className="on small">
                {j.min} min
              </text>
            </Hit>
          )
        })}
      </Stage>
      {slots ? (
        <Stage
          w={360}
          h={workers * 32 + 24}
          label={'The schedule. Everything is done after ' + end + ' minutes'}
        >
          {range(workers).map((k) => (
            <g key={k}>
              <rect x={24} y={k * 32 + 3} width={332} height={26} rx={6} className="ag-lane" />
              <text x={10} y={k * 32 + 21} textAnchor="middle" className="small">
                {k + 1}
              </text>
            </g>
          ))}
          {slots.map((s) => (
            <g key={s.job}>
              <rect
                x={24 + s.from * wide}
                y={s.worker * 32 + 3}
                width={(s.to - s.from) * wide}
                height={26}
                rx={6}
                className="sim-dot"
                fill={critical(s.job) ? '#ffa593' : '#9fc3ff'}
              />
              <text x={28 + s.from * wide} y={s.worker * 32 + 20} className="on small">
                {p.jobs[s.job].name.slice(
                  0,
                  Math.max(1, Math.floor(((s.to - s.from) * wide - 6) / 6.4)),
                )}
              </text>
            </g>
          ))}
          <text x={24 + end * wide} y={workers * 32 + 17} textAnchor="end" className="small">
            done at {end} min
          </text>
        </Stage>
      ) : (
        <p className="sim-bad">This plan waits for itself. No job in the circle can ever start.</p>
      )}
      <Options
        set={{ workers: 1, ...set }}
        items={[
          ['workers', <Count key="workers" label="Workers" max={4} value={workers} set={hire} />],
          [
            'edit',
            <div key="edit" className="ag-minutes">
              {p.jobs.map((j, i) => (
                <Slide
                  key={j.name}
                  label={'Minutes: ' + j.name}
                  min={1}
                  max={12}
                  value={j.min}
                  set={(min) =>
                    change({ ...p, jobs: p.jobs.map((x, k) => (k === i ? { ...x, min } : x)) })
                  }
                />
              ))}
            </div>,
          ],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            change(first)
            start(undefined)
          }}
          off={p === first && from === undefined}
        />
      </Row>
      <Say>
        {from !== undefined ? (
          <>
            {p.jobs[from].name} <ArrowRight className="ag-inline" /> now choose the job that has to wait
            for it.
          </>
        ) : slots ? (
          end > longest ? (
            `The longest chain takes ${longest} minutes. With more hands, it could be faster than ${end}.`
          ) : (
            `The red chain takes ${longest} minutes. More workers can’t make it shorter.`
          )
        ) : (
          'Remove one of the links in the circle.'
        )}
      </Say>
    </>
  )
}

const shapes = [
  ['solo', 'One agent'],
  ['chain', 'A chain'],
  ['lead', 'One lead'],
  ['all', 'Everyone'],
] as const
export function TeamSim({ set }: { set: Sims['team'] }) {
  const [c, change] = useState<Crew>(() => {
      const size = set.size ?? 4
      return { size, links: crews[set.shape ?? 'lead'](size) }
    }),
    [from, start] = useState<number>()
  const w = work(c)
  const spot = (i: number) => {
    if (!i) return [150, 34]
    const n = c.size - 1,
      a = n === 1 ? Math.PI / 2 : Math.PI - (Math.PI * (i - 1)) / (n - 1)
    return [150 + 116 * Math.cos(a), 88 + 88 * Math.sin(a)]
  }
  const tap = (i: number) => {
    if (from === undefined) return start(i)
    if (from !== i) change(join(c, from, i))
    start(undefined)
  }
  const same = (key: (typeof shapes)[number][0]) =>
    JSON.stringify([...c.links].sort()) === JSON.stringify([...crews[key](c.size)].sort())
  return (
    <>
      <Goal now={{ ...w, far: 0, links: c.links.length }} />
      <Pick
        label="Who talks to whom"
        options={shapes}
        value={shapes.find(([k]) => same(k))?.[0] ?? ('own' as 'solo')}
        set={(k) => {
          change({ ...c, links: crews[k](c.size) })
          start(undefined)
        }}
      />
      <Stage
        w={300}
        h={208}
        live
        label="Agents and their connections. Choose two to connect or separate them"
      >
        {c.links.map(([a, b]) => {
          const [x1, y1] = spot(a),
            [x2, y2] = spot(b)
          return <path key={a + '-' + b} d={`M${x1} ${y1}L${x2} ${y2}`} className="ag-bond" />
        })}
        {range(c.size).map((i) => {
          const [x, y] = spot(i),
            alone = w.far[i] < 0,
            tired = w.lost > 0 && !alone && (w.team === 1 ? !i : !!i)
          return (
            <Hit
              key={i}
              at={`translate(${x} ${y})`}
              label={`Agent ${letter(i)}${alone ? ', not connected' : ''}`}
              on={from === i}
              run={() => tap(i)}
            >
              <circle
                r={22}
                className="sim-dot"
                strokeDasharray={from === i ? '5 3' : undefined}
                fill={alone ? '#d9dee8' : tired ? '#ffa593' : i ? '#9fc3ff' : '#ffcf4a'}
              />
              <Bot x={-11} y={-17} width={22} height={22} color="#15171b" />
              <text y={16} textAnchor="middle" className="on small">
                {letter(i)}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Count
        label="Agents"
        max={6}
        value={c.size}
        set={(size) => {
          const kept = shapes.find(([k]) => same(k))?.[0]
          change({
            size,
            links: kept ? crews[kept](size) : c.links.filter((l) => l.every((i) => i < size)),
          })
          start(undefined)
        }}
      />
      <Stats
        items={[
          ['Done after', plural(w.minutes, 'minute')],
          ['Tokens', w.tokens + 'k'],
          ['Messages', w.messages],
          ['Details lost', w.lost],
        ]}
      />
      <Say>
        {from !== undefined
          ? `Now choose who agent ${letter(from)} should talk to, or stop talking to.`
          : w.lost
            ? `${w.share} pieces of work don’t fit into one agent’s memory. It forgets ${plural(w.lost, 'detail')}.`
            : w.alone
              ? `${plural(w.alone, 'agent')} without a connection never hears about the job.`
              : `Each helper takes ${plural(w.share, 'piece')} of the 12. The rest of the time is spent talking.`}
      </Say>
    </>
  )
}

export function SpansSim({ set }: { set: Sims['spans'] }) {
  const [b, change] = useState<Bill>({
    turns: set.turns ?? 5,
    cache: !!set.cache,
    clock: !!set.clock,
    side: !!set.side,
    short: !!set.short,
    small: !!set.small,
  })
  const t = useMemo(() => trace(b), [b]),
    plain = useMemo(
      () =>
        trace({ turns: b.turns, cache: false, clock: false, side: false, short: false, small: false }),
      [b.turns],
    )
  const wide = 270 / plain.seconds,
    colors = { read: '#ffcf4a', write: '#cbb5ff', tool: '#9fc3ff' }
  const rows = t.spans.filter((s) => s.kind !== 'read')
  const slow = t.spans.reduce((a, s) => (s.to - s.from > a.to - a.from ? s : a))
  const flag = (key: 'cache' | 'clock' | 'side' | 'short' | 'small', text: string) =>
    [
      key,
      <Toggle key={key} on={b[key]} set={(on) => change({ ...b, [key]: on })}>
        {text}
      </Toggle>,
    ] as const
  return (
    <>
      <Goal
        now={{
          seconds: t.seconds,
          cents: t.cents,
          kept: t.kept,
          turns: b.turns,
          changes: [b.cache, b.side, b.short, b.small].filter(Boolean).length,
        }}
      />
      <Stage
        w={360}
        h={t.rows * 17 + 22}
        label={`A run of ${b.turns} turns, from left to right. It takes ${t.seconds.toFixed(1)} seconds`}
      >
        {rows.map((s) => (
          <text key={s.row} x={66} y={s.row * 17 + 13} textAnchor="end" className="small">
            {s.name}
          </text>
        ))}
        <path d={`M${72 + plain.seconds * wide} 0V${t.rows * 17 + 4}`} className="sim-axis dash" />
        {t.spans.map((s, i) => (
          <rect
            key={i}
            x={72 + s.from * wide}
            y={s.row * 17 + 2}
            width={Math.max(1.5, (s.to - s.from) * wide)}
            height={13}
            rx={3}
            className="sim-dot still"
            fill={colors[s.kind]}
          />
        ))}
        <text x={72 + t.seconds * wide} y={t.rows * 17 + 18} textAnchor="end" className="small">
          {t.seconds.toFixed(1)} s
        </text>
      </Stage>
      <ul className="ag-legend">
        {(['Reading the prompt', 'Writing', 'Tools'] as const).map((name, i) => (
          <li key={name}>
            <i style={{ background: Object.values(colors)[i] }} />
            {name}
          </li>
        ))}
      </ul>
      <Options
        set={{ ...set }}
        items={[
          flag('cache', 'Reuse what was already read'),
          flag('clock', 'Put the time at the top of the prompt'),
          flag('side', 'Run tools side by side'),
          flag('short', 'Shorten tool results'),
          flag('small', 'Let a small model decide'),
          [
            'turns',
            <Slide
              key="turns"
              label="Turns"
              min={2}
              max={8}
              value={b.turns}
              set={(turns) => change({ ...b, turns })}
            />,
          ],
        ]}
      />
      <Stats
        items={[
          ['Time', t.seconds.toFixed(1) + ' s'],
          ['Cost', t.cents.toFixed(1) + ' cents'],
          ['Read from the cache', t.kept + '%'],
        ]}
      />
      <Say>
        {b.cache && b.clock
          ? 'The clock changes the first line every time. Nothing after it can be reused, so the cache never helps.'
          : `The longest bar is ${slow.kind === 'read' ? 'reading' : slow.kind === 'write' ? 'writing' : 'a tool'} in the line “${rows.find((s) => s.row === slow.row)?.name}”. The dashed line shows how long the plain version takes.`}
      </Say>
    </>
  )
}

export function TrialsSim({ set }: { set: Sims['trials'] }) {
  return set.k ? <Streak set={set} /> : <Duel set={set} />
}
function Duel({ set }: { set: Sims['trials'] }) {
  const rates = set.rates ?? [70, 76]
  const [n, size] = useState(set.n ?? 20),
    [real, tell] = useState(false),
    [tests, add] = useState<Test[]>([])
  const now = tests.at(-1),
    wrong = tests.filter((t) => t.wins[0] >= t.wins[1]).length,
    sure = now ? apart(now) : 0
  const x = (p: number) => 40 + 300 * p
  return (
    <>
      <Goal now={{ tests: tests.length, n, sure: +(sure === 1), wrong, rate: 0, k: 1, all: 0 }} />
      <Stage
        w={360}
        h={128}
        label="Measured success of two versions, with the range that fits the result"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <g key={p}>
            <path d={`M${x(p)} 14V104`} className="sim-axis thin" />
            <text x={x(p)} y={122} textAnchor="middle" className="small">
              {100 * p}%
            </text>
          </g>
        ))}
        {['Old', 'New'].map((name, i) => {
          const y = 36 + i * 44,
            wins = now?.wins[i] ?? 0,
            [low, high] = now ? between(wins, now.n) : [0, 1]
          return (
            <g key={name}>
              <text x={34} y={y + 5} textAnchor="end" className="small">
                {name}
              </text>
              <rect
                x={x(low)}
                y={y - 9}
                width={x(high) - x(low)}
                height={18}
                rx={9}
                fill={paint(i + 1)}
                opacity={now ? 0.75 : 0.25}
                className="sim-dot still"
              />
              {now && (
                <circle cx={x(wins / now.n)} cy={y} r={6} fill="#15171b" stroke="#fff" strokeWidth={2} />
              )}
              {real && <path d={`M${x(rates[i] / 100)} ${y - 16}v32`} className="sim-line" />}
            </g>
          )
        })}
      </Stage>
      <Slide
        label="Tasks per test"
        min={0}
        max={5}
        value={[20, 50, 100, 300, 1000, 3000].indexOf(n)}
        show={n.toLocaleString('en-US')}
        set={(i) => {
          size([20, 50, 100, 300, 1000, 3000][i])
          add([])
        }}
      />
      <Row>
        <Do
          main
          run={() => add([...tests, measure([rates[0] / 100, rates[1] / 100], n, tests.length + 1)])}
        >
          <Dices />
          Test both versions
        </Do>
        <Toggle on={real} set={tell}>
          Show the truth
        </Toggle>
        <Reset run={() => add([])} off={!tests.length} />
      </Row>
      {!!tests.length && (
        <ol className="ag-past" aria-label="Earlier tests">
          {tests.slice(-24).map((t, i) => (
            <li key={i} className={t.wins[1] > t.wins[0] ? 'ok' : t.wins[1] < t.wins[0] ? 'no' : ''}>
              {t.wins[1] > t.wins[0] ? 'new' : t.wins[1] < t.wins[0] ? 'old' : 'tie'}
            </li>
          ))}
        </ol>
      )}
      <Say>
        {!now
          ? 'Two versions of an agent get the same tasks. Which one does better?'
          : `Old ${now.wins[0]}, new ${now.wins[1]} of ${n.toLocaleString('en-US')}. ` +
            (sure
              ? 'The ranges don’t overlap. That’s hard to explain with luck.'
              : 'The ranges overlap, so this could still be luck.')}
      </Say>
    </>
  )
}
function Streak({ set }: { set: Sims['trials'] }) {
  const [rate, to] = useState(set.rate ?? 80),
    [k, times] = useState(set.k ?? 1),
    [spread, mix] = useState(false)
  const rows = useMemo(() => streaks(rate, k, spread ? 20 : 0), [rate, k, spread]),
    all = Math.round((100 * rows.filter((r) => r.every(Boolean)).length) / rows.length)
  return (
    <>
      <Goal now={{ rate, k, all, tests: 0, n: 0, sure: 0, wrong: 0 }} />
      <div className="ag-streaks" role="img" aria-label={`${all}% of 40 tasks work ${k} times in a row`}>
        {rows.map((r, i) => (
          <span key={i} className={r.every(Boolean) ? 'ok' : ''}>
            {r.map((good, j) => (
              <i key={j} className={good ? 'ok' : 'no'} />
            ))}
          </span>
        ))}
      </div>
      <Slide label="Success rate of one try" min={50} max={99} value={rate} show={rate + '%'} set={to} />
      <Slide label="Tries in a row" min={1} max={8} value={k} set={times} />
      <Options
        set={set}
        items={[
          [
            'spread',
            <Toggle key="spread" on={spread} set={mix}>
              Some tasks are harder than others
            </Toggle>,
          ],
        ]}
      />
      <Stats
        items={[
          ['One try works', rate + '%'],
          [k === 1 ? 'Tasks that worked' : `Worked all ${k} times`, all + '%'],
        ]}
      />
      <Say>
        Each group is one task, tried {plural(k, 'time')}. A single red dot is a customer who got a
        different result from the one before.
      </Say>
    </>
  )
}
