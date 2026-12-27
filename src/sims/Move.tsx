import { useRef, useState, type PointerEvent } from 'react'
import { Bot, RotateCcw } from 'lucide-react'
import { Chart } from './chart'
import {
  Do,
  Goal,
  Hit,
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
  useClock,
} from './kit'
import type { Sims } from './model'
import {
  align,
  away,
  chart,
  devices,
  far as reach,
  filtered,
  frames,
  guess,
  hand,
  journey,
  layouts,
  length,
  order,
  phrases,
  rate,
  rim,
  sample,
  scenes,
  seconds,
  shaky,
  smoother,
  spot,
  sum,
  tunnels,
  type Act,
  type Device,
  type Filter,
  type Letters,
  type Tap,
  type Tunnel,
} from './move'
import './hci.css'

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length)

type Round = { who: string; far: number; wide: number } & ReturnType<typeof rate>
export function AcrossSim({ set }: { set: Sims['across'] }) {
  const [far, move] = useState(set.far ?? 200),
    [wide, size] = useState(set.wide ?? 44),
    [taps, tap] = useState<Tap[]>([]),
    [log, add] = useState<Round[]>([]),
    [shown, show] = useState<Tap[]>([])
  const at = order(taps.length),
    mine = log.filter((l) => l.who === 'You'),
    best = [...new Set(log.map((l) => l.who))].map((who) => ({
      who,
      speed: mean(log.filter((l) => l.who === who).map((l) => l.speed)),
    }))
  const hit = (x: number, y: number) => {
    const now = { x, y, at: performance.now() }
    // The clock starts with the first circle, so that one has to be hit.
    const [tx, ty] = spot(at, far)
    if (!taps.length && Math.hypot(x - tx, y - ty) > wide / 2 + 4) return
    const next = [...taps, now]
    if (!taps.length) show([])
    if (next.length > rim) {
      add([...log, { who: 'You', far, wide, ...rate(next, far, wide) }])
      show(next)
      tap([])
    } else tap(next)
  }
  const again = () => {
    tap([])
    show([])
  }
  const last = log.at(-1)
  return (
    <>
      <Goal
        now={{ mine: mine.length, others: best.length - +!!mine.length, bits: mine.at(-1)?.speed ?? 0 }}
      />
      <Stage h={262} live tap={hit} label={`Nine circles in a ring. Tap circle ${at + 1}.`}>
        {range(rim).map((i) => {
          const [x, y] = spot(i, far),
            on = i === at
          return (
            <g
              key={i}
              role={on ? 'button' : undefined}
              tabIndex={on ? 0 : undefined}
              aria-label={on ? 'Next circle' : undefined}
              onKeyDown={(e) =>
                on && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), hit(x, y))
              }
              className={on ? 'sim-hit' : undefined}
            >
              <circle
                className="sim-dot"
                cx={x}
                cy={y}
                r={wide / 2}
                fill={on ? '#ffcf4a' : 'var(--bg)'}
              />
            </g>
          )
        })}
        {shown.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r="3" fill="#e4572e" pointerEvents="none" />
        ))}
        <text x="200" y="136" textAnchor="middle" pointerEvents="none">
          {taps.length ? `${taps.length} of ${rim + 1}` : 'Tap the yellow one'}
        </text>
      </Stage>
      <Pick
        label="Circles"
        options={[
          [44, 'Large'],
          [24, 'Medium'],
          [14, 'Small'],
        ]}
        value={wide}
        set={(v) => {
          size(v)
          again()
        }}
      />
      <Pick
        label="Distance"
        options={[
          [110, 'Close'],
          [200, 'Far'],
        ]}
        value={far}
        set={(v) => {
          move(v)
          again()
        }}
      />
      <Row>
        <span className="sim-tag">Watch another hand</span>
        {(Object.keys(devices) as Device[]).map((d) => (
          <Do
            key={d}
            run={() => {
              const run = sample(d, far, wide)
              tap([])
              show(run)
              add([...log, { who: devices[d][0], far, wide, ...rate(run, far, wide) }])
            }}
          >
            <Bot />
            {devices[d][0]}
          </Do>
        ))}
      </Row>
      {last && (
        <Say>
          {last.who}: {Math.round(last.secs * 1000)} ms per tap, {plural(last.missed, 'miss', 'misses')},
          so <b>{last.speed.toFixed(1)} bits per second</b>.
        </Say>
      )}
      {!!best.length && (
        <Stage
          h={14 + best.length * 30}
          label={best.map((b) => `${b.who} ${b.speed.toFixed(1)} bits per second`).join(', ')}
        >
          {best.map((b, i) => (
            <g key={b.who} transform={`translate(0 ${8 + i * 30})`}>
              <text className="small" x="86" y="15" textAnchor="end">
                {b.who}
              </text>
              <rect
                className="sim-dot"
                x="96"
                width={Math.min(250, b.speed * 34)}
                height="20"
                rx="5"
                fill={b.who === 'You' ? '#ffcf4a' : '#9fc3ff'}
              />
              <text className="small" x={104 + Math.min(250, b.speed * 34)} y="15">
                {b.speed.toFixed(1)}
              </text>
            </g>
          ))}
        </Stage>
      )}
    </>
  )
}

const widths = [
  [60, 'Wide'],
  [32, 'Medium'],
  [16, 'Narrow'],
] as const
export function TunnelSim({ set }: { set: Sims['tunnel'] }) {
  const [shape, bend] = useState<Tunnel>(set.shape ?? 'straight'),
    [wide, size] = useState(set.wide ?? 60),
    [state, turn] = useState<'ready' | 'run' | 'out' | 'done'>('ready'),
    [at, go] = useState<number[]>([]),
    [trail, draw] = useState<number[][]>([]),
    [log, add] = useState<{ hard: number; s: number; wide: number }[]>([]),
    since = useRef(0)
  const path = tunnels[shape],
    [start, end] = [path[0], path.at(-1)!],
    hard = length(shape) / wide
  const move = (x: number, y: number) => {
    go([x, y])
    const near = (p: number[]) => Math.hypot(x - p[0], y - p[1]) < Math.max(12, wide / 2)
    if (state !== 'run') {
      if (near(start) && away(shape, x, y) <= wide / 2) {
        since.current = performance.now()
        draw([[x, y]])
        turn('run')
      }
      return
    }
    draw([...trail, [x, y]])
    if (near(end)) {
      add([...log, { hard, wide, s: (performance.now() - since.current) / 1000 }])
      turn('done')
    } else if (away(shape, x, y) > wide / 2 + 1) turn('out')
  }
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.querySelector('svg')!.getBoundingClientRect()
    move(((e.clientX - box.left) / box.width) * 400, ((e.clientY - box.top) / box.height) * 170)
  }
  const reset = () => {
    turn('ready')
    draw([])
    go([])
  }
  const track = path.map((p) => p.join()).join(' ')
  return (
    <>
      <Goal
        now={{
          wide: log.filter((l) => l.wide === 60).length,
          narrow: log.filter((l) => l.wide < 60).length,
          runs: log.length,
        }}
      />
      <div
        className="hc-drag"
        tabIndex={0}
        role="application"
        aria-label="The tunnel. The arrow keys move the dot, starting at the green end."
        onPointerMove={follow}
        onKeyDown={(e) => {
          const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[
            e.key
          ]
          if (!step) return
          e.preventDefault()
          const from = at.length && state !== 'done' && state !== 'out' ? at : [start[0] - 8, start[1]]
          move(from[0] + step[0], from[1] + step[1])
        }}
      >
        <Stage h={170} label="A tunnel from left to right">
          <polyline className="hc-wall" points={track} strokeWidth={wide + 5} />
          <polyline className="hc-tunnel" points={track} strokeWidth={wide} />
          <circle cx={start[0]} cy={start[1]} r={Math.max(9, wide / 2 - 4)} fill="#7fe5b4" />
          <circle cx={end[0]} cy={end[1]} r={Math.max(9, wide / 2 - 4)} fill="#ff8d75" />
          <polyline
            className={'hc-trail' + (state === 'out' ? ' bad' : '')}
            points={trail.map((p) => p.join()).join(' ')}
          />
          {!!at.length && (
            <circle className="sim-dot still" cx={at[0]} cy={at[1]} r="5" fill="#ffcf4a" />
          )}
        </Stage>
      </div>
      <Say>
        {state === 'run'
          ? 'Stay inside, and get to the red end.'
          : state === 'out'
            ? 'You touched the wall. Go back to the green end.'
            : state === 'done'
              ? `Through in ${log.at(-1)!.s.toFixed(2)} seconds.`
              : 'Move your pointer into the green end and through the tunnel. On a phone, drag your finger.'}
      </Say>
      <Pick
        label="Tunnel"
        options={widths}
        value={wide}
        set={(v) => {
          size(v)
          reset()
        }}
      />
      <Pick
        label="Way"
        options={[
          ['straight', 'Straight'],
          ['corner', 'Around a corner'],
        ]}
        value={shape}
        set={(v) => {
          bend(v)
          reset()
        }}
      />
      <Chart
        h={180}
        x={[0, 26]}
        y={[0, 3]}
        xs={[0, 5, 10, 15, 20, 25].map((v) => [v, String(v)])}
        ys={[0, 1, 2, 3].map((v) => [v, v + ' s'])}
        name="length divided by width"
        side="time"
        label="Your times by the difficulty of the tunnel"
        lines={[{ at: [0, 26].map((v) => [v, 0.1 + 0.08 * v]), dash: true, color: '#8a5cf5' }]}
        dots={log.map((l) => ({ x: l.hard, y: l.s, fill: '#ffcf4a' }))}
      />
      <p className="sim-note">The dashed line is the steering law for a practiced hand with a mouse.</p>
    </>
  )
}

const actName: Record<Act, string> = { K: 'key', B: 'click', P: 'point', H: 'change hands', M: 'think' }
const actColor: Record<Act, string> = {
  K: '#9fc3ff',
  B: '#ffcf4a',
  P: '#7fe5b4',
  H: '#ff8d75',
  M: '#cbb2ff',
}
export function CoffeeSim({ set }: { set: Sims['coffee'] }) {
  const [line, use] = useState(set.line ?? false),
    [acts, log] = useState<Act[]>([]),
    [size, pour] = useState(''),
    [cups, count] = useState(1),
    [name, call] = useState(''),
    [text, type] = useState(''),
    [done, end] = useState<
      { line: boolean; right: boolean; model: number; real: number; acts: Act[] }[]
    >([]),
    [note, say] = useState(''),
    where = useRef({ hand: 'mouse', unit: '', since: 0 })
  const note_ = (kind: 'mouse' | 'keys', unit: string, keys = 1) => {
    const w = where.current,
      next: Act[] = []
    if (!acts.length) w.since = performance.now()
    const fresh = w.unit !== unit || !acts.length
    if (fresh) next.push('M')
    if (w.hand !== kind && acts.length) next.push('H')
    if (kind === 'mouse')
      next.push(...(fresh || w.hand !== kind ? (['P', 'B'] as Act[]) : (['B'] as Act[])))
    else next.push(...Array<Act>(keys).fill('K'))
    where.current = { ...w, hand: kind, unit }
    return next
  }
  const act = (kind: 'mouse' | 'keys', unit: string, keys = 1) =>
    log((a) => [...a, ...note_(kind, unit, keys)])
  const clear = () => {
    log([])
    pour('')
    count(1)
    call('')
    type('')
    where.current = { hand: 'mouse', unit: '', since: 0 }
  }
  const finish = (last: Act[], right: boolean) => {
    const all = [...acts, ...last]
    say(
      right
        ? ''
        : line
          ? 'The order is 2 large for Kim. Try “2 L Kim”.'
          : 'The order is 2 large coffees for Kim.',
    )
    if (!right) return log(all)
    end([
      ...done,
      {
        line,
        right,
        model: sum(all),
        real: (performance.now() - where.current.since) / 1000,
        acts: all,
      },
    ])
    clear()
  }
  const orderLine = () => finish(note_('keys', 'send'), /^\s*2\s*l\s*kim\s*$/i.test(text))
  const shown = acts.length ? acts : (done.at(-1)?.acts ?? [])
  const best = (l: boolean) => done.filter((d) => d.line === l).map((d) => d.model)
  return (
    <>
      <Goal
        now={{
          buttons: best(false).length,
          line: best(true).length,
          best: Math.min(99, ...done.map((d) => d.model)),
        }}
      />
      <Pick
        label="The order screen"
        options={[
          ['a', 'Buttons and a field'],
          ['b', 'One line to type'],
        ]}
        value={line ? 'b' : 'a'}
        set={(v) => {
          use(v === 'b')
          say('')
          clear()
        }}
      />
      <p className="hc-find">Order 2 large coffees for Kim</p>
      <div className="hc-form">
        {line ? (
          <div className="sim-field">
            <input
              aria-label="Your order"
              placeholder="2 L Kim"
              autoComplete="off"
              value={text}
              onPointerDown={() => act('mouse', 'line')}
              onChange={(e) => {
                const t = e.target.value,
                  more = Math.max(1, Math.abs(t.length - text.length))
                act('keys', 'word ' + t.trimStart().split(/\s+/).length, more)
                type(t)
              }}
              onKeyDown={(e) => e.key === 'Enter' && orderLine()}
            />
            <Do
              run={() => finish(note_('mouse', 'send'), /^\s*2\s*l\s*kim\s*$/i.test(text))}
              off={!text}
            >
              Order
            </Do>
          </div>
        ) : (
          <>
            <Row>
              {['Small', 'Medium', 'Large'].map((s) => (
                <button
                  key={s}
                  className="sim-key"
                  aria-pressed={size === s}
                  onClick={() => {
                    act('mouse', s)
                    pour(s)
                  }}
                >
                  {s}
                </button>
              ))}
            </Row>
            <Row>
              <Do
                off={cups < 2}
                run={() => {
                  act('mouse', 'less')
                  count(cups - 1)
                }}
              >
                One cup less
              </Do>
              <b>{plural(cups, 'cup')}</b>
              <Do
                off={cups > 8}
                run={() => {
                  act('mouse', 'more')
                  count(cups + 1)
                }}
              >
                One cup more
              </Do>
            </Row>
            <div className="sim-field">
              <input
                aria-label="Name"
                placeholder="Name"
                autoComplete="off"
                value={name}
                onPointerDown={() => act('mouse', 'name')}
                onChange={(e) => {
                  act('keys', 'name', Math.max(1, Math.abs(e.target.value.length - name.length)))
                  call(e.target.value)
                }}
              />
              <Do
                off={!size || !name}
                run={() =>
                  finish(
                    note_('mouse', 'send'),
                    size === 'Large' && cups === 2 && /^\s*kim\s*$/i.test(name),
                  )
                }
              >
                Order
              </Do>
            </div>
          </>
        )}
      </div>
      {note && <Say>{note}</Say>}
      <div
        className="hc-acts"
        role="img"
        aria-label={shown.map((a) => actName[a]).join(', ') || 'Nothing done yet'}
      >
        {shown.map((a, i) => (
          <span key={i} style={{ background: actColor[a], flexGrow: seconds[a] * 10 }}>
            {a}
          </span>
        ))}
      </div>
      <p className="sim-note">M think, P point, B click, H change hands, K press a key</p>
      <Stats
        items={[
          ['This order, predicted', sum(shown).toFixed(1) + ' s'],
          ['Your real time', done.length && !acts.length ? done.at(-1)!.real.toFixed(1) + ' s' : '–'],
          ['Best with buttons', best(false).length ? Math.min(...best(false)).toFixed(1) + ' s' : '–'],
          ['Best with one line', best(true).length ? Math.min(...best(true)).toFixed(1) + ' s' : '–'],
        ]}
      />
      <Row>
        <Do off={!acts.length} run={clear}>
          <RotateCcw />
          Start this order again
        </Do>
      </Row>
    </>
  )
}

export function OverlapSim({ set }: { set: Sims['overlap'] }) {
  const name = set.scene ?? 'call',
    [on, turn] = useState<number[]>(set.on ?? [])
  const { lanes, changes } = scenes[name],
    before = chart(name, []).total,
    { all, total, path } = chart(name, on)
  const long = Math.ceil(before + 1),
    x = (s: number) => 84 + (s / long) * 308
  return (
    <>
      <Goal now={{ total, changes: on.length, saved: before - total }} />
      <Stage
        h={30 + lanes.length * 46}
        label={`Steps in ${lanes.length} lanes, ${total.toFixed(1)} seconds. Critical: ${path.join(', ')}.`}
      >
        {lanes.map((l, i) => (
          <g key={l}>
            <rect className="hc-cup" x="80" y={6 + i * 46} width="316" height="38" rx="5" />
            <text className="small" x="74" y={30 + i * 46} textAnchor="end">
              {l}
            </text>
          </g>
        ))}
        {range(Math.floor(long / 5) + 1).map((i) => (
          <text
            key={i}
            className="small hc-soft"
            x={x(i * 5)}
            y={22 + lanes.length * 46}
            textAnchor="middle"
          >
            {i * 5} s
          </text>
        ))}
        {all.map(({ step, from, to }) => {
          const w = x(to) - x(from) - 1.5,
            key = path.includes(step.id)
          return (
            <g key={step.id} transform={`translate(${x(from)} ${11 + step.lane * 46})`}>
              <rect
                className="sim-dot"
                width={Math.max(3, w)}
                height="28"
                rx="4"
                fill={key ? '#ff8d75' : '#cfe0ff'}
              />
              {w > step.name.length * 5.4 && (
                <text
                  className="small on"
                  x={w / 2}
                  y="18"
                  textAnchor="middle"
                  style={{ fontSize: 10.5 }}
                >
                  {step.name}
                </text>
              )}
            </g>
          )
        })}
        <path className="hc-mark" d={`M${x(total)} 2V${8 + lanes.length * 46}`} />
      </Stage>
      <p className="sim-note">Red steps form the longest chain. Blue ones have time to spare.</p>
      <div className="hc-list">
        {changes.map((c, i) => (
          <Toggle
            key={c.name}
            on={on.includes(i)}
            set={(v) => turn(v ? [...on, i] : on.filter((k) => k !== i))}
          >
            {c.name}
          </Toggle>
        ))}
      </div>
      <Stats
        items={[
          ['Before', before.toFixed(1) + ' s'],
          ['Now', total.toFixed(1) + ' s'],
          ['Saved', (before - total).toFixed(1).replace('-', '−') + ' s'],
        ]}
      />
    </>
  )
}

export function TypistSim(_: { set: Sims['typist'] }) {
  const [at, next] = useState(0),
    [text, type] = useState(''),
    [log, add] = useState<{ wpm: number; rate: number; errors: number }[]>([]),
    [seen, show] = useState<ReturnType<typeof align>>(),
    [fixes, fix] = useState(0),
    since = useRef(0)
  const want = phrases[at % phrases.length]
  const done = () => {
    const secs = (performance.now() - since.current) / 1000,
      result = align(want, text.trim())
    add([
      ...log,
      {
        wpm: ((text.trim().length - 1) / 5 / Math.max(1, secs)) * 60,
        rate: result.rate,
        errors: result.errors,
      },
    ])
    show(result)
    type('')
    next(at + 1)
  }
  return (
    <>
      <Goal now={{ typed: log.length, clean: log.filter((l) => !l.errors).length }} />
      <p className="hc-find">{want}</p>
      <div className="hc-typing">
        <input
          aria-label="Type the sentence"
          placeholder="The clock starts with your first letter"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value={text}
          onChange={(e) => {
            if (!text) {
              since.current = performance.now()
              fix(0)
              show(undefined)
            }
            if (e.target.value.length < text.length) fix(fixes + 1)
            type(e.target.value)
          }}
          onKeyDown={(e) => e.key === 'Enter' && text.length > 4 && done()}
        />
        <Do main off={text.length < 5} run={done}>
          Done
        </Do>
      </div>
      {seen && (
        <div className="hc-align" role="img" aria-label={`${plural(seen.errors, 'letter')} wrong`}>
          {seen.pairs.map((p, i) => (
            <span key={i} className={p.want === p.got ? '' : 'off'}>
              <i>{p.want === ' ' ? '·' : p.want || '–'}</i>
              <b>{p.got === ' ' ? '·' : p.got || '–'}</b>
            </span>
          ))}
        </div>
      )}
      <Stats
        items={[
          ['Speed', log.length ? Math.round(log.at(-1)!.wpm) + ' words a minute' : '–'],
          ['Letters wrong', log.length ? log.at(-1)!.rate.toFixed(1) + '%' : '–'],
          ['Times you corrected', fixes],
        ]}
      />
      <Say>
        {seen
          ? seen.errors
            ? 'Above is what was asked for, below is what you typed. A dash means that a letter is missing.'
            : 'Every letter is right. Now try it faster.'
          : 'A “word” is always five letters, with spaces, so that results can be compared.'}
      </Say>
    </>
  )
}

export function ScannerSim({ set }: { set: Sims['scanner'] }) {
  const [letters, sort] = useState<Letters>(set.letters ?? 'abc'),
    [auto, run] = useState(set.auto ?? false),
    [pace, speed] = useState(0.8),
    [words, help] = useState(set.words ?? false),
    [text, write] = useState(''),
    [row, down] = useState(0),
    [col, along] = useState(-1),
    [steps, count] = useState(0)
  const cells = [...layouts[letters]],
    hints = words ? guess(text) : []
  const rows = [...(hints.length ? [hints] : []), ...range(5).map((r) => cells.slice(r * 6, r * 6 + 6))]
  const now = Math.min(row, rows.length - 1)
  const next = () => {
    count(steps + 1)
    if (col < 0) down((now + 1) % rows.length)
    else along((col + 1) % rows[now].length)
  }
  const pick = () => {
    count(steps + 1)
    if (col < 0) return along(0)
    const what = rows[now][col]
    if (what === '<') write(text.slice(0, -1))
    else if (what.length > 1)
      write(text.slice(0, text.length - text.split('_').at(-1)!.length) + what + '_')
    else write((text + what).slice(-24))
    down(0)
    along(-1)
  }
  useClock(() => {
    if (auto) next()
  }, pace * 1000)
  const clear = () => {
    write('')
    count(0)
    down(0)
    along(-1)
  }
  const plan = journey(letters, 'THE_TEA_IS_HOT')
  return (
    <>
      <Goal
        now={{
          tea: +/^TEA/.test(text),
          steps,
          letters: +(letters === 'often'),
          water: +/^WATER/.test(text),
        }}
      />
      <div className="hc-out" aria-live="polite">
        {text.replace(/_/g, '\u2009␣\u2009') || <i>Nothing written yet</i>}
      </div>
      <div
        className="hc-scan"
        role="img"
        aria-label={
          col < 0
            ? 'The light is on the row ' + rows[now].join(' ')
            : 'The light is on ' + rows[now][col]
        }
      >
        {rows.map((r, i) => (
          <div key={i} className={(i === now ? 'on' : '') + (r === hints ? ' words' : '')}>
            {r.map((c, k) => (
              <span key={k} className={i === now && k === col ? 'on' : ''}>
                {c === '_' ? '␣' : c === '<' ? '⌫' : c}
              </span>
            ))}
          </div>
        ))}
      </div>
      <Row>
        {!auto && <Do run={next}>Next</Do>}
        <Do main run={pick}>
          Pick
        </Do>
      </Row>
      <Pick
        label="The light"
        options={[
          ['a', 'Moves with “Next”'],
          ['b', 'Moves by itself'],
        ]}
        value={auto ? 'b' : 'a'}
        set={(v) => run(v === 'b')}
      />
      {auto && (
        <Slide
          label="Pause per step"
          value={pace}
          min={0.3}
          max={1.5}
          step={0.1}
          show={pace.toFixed(1) + ' s'}
          set={speed}
        />
      )}
      <Pick
        label="Letters"
        options={[
          ['abc', 'By the alphabet'],
          ['qwerty', 'Like a keyboard'],
          ['often', 'Frequent ones first'],
        ]}
        value={letters}
        set={(v) => {
          sort(v)
          clear()
        }}
      />
      <Row>
        <Toggle on={words} set={help}>
          Suggest words
        </Toggle>
        <Reset run={clear} />
      </Row>
      <Stats
        items={[
          ['Steps so far', steps],
          ['“The tea is hot”', plan + ' steps'],
          ['One T, one Z', `${reach(letters, 'T')} and ${reach(letters, 'Z')}`],
        ]}
      />
    </>
  )
}

export function JitterSim({ set }: { set: Sims['jitter'] }) {
  const [f, tune] = useState<Filter>({ kind: 'raw', n: 10, calm: 1, agile: 0, ...set.filter }),
    [own, follow] = useState<{ raw: number[]; soft: number[] }>(),
    live = useRef<{ x: (v: number) => number; y: (v: number) => number }>(null)
  const { out, shake, lag } = filtered(f)
  const change = (c: Partial<Filter>) => {
    live.current = null
    follow(undefined)
    tune({ ...f, ...c })
  }
  const x = (i: number) => 14 + (i / frames) * 372,
    y = (v: number) => 176 - (v / 400) * 160
  const line = (v: number[]) => v.map((p, i) => x(i).toFixed(1) + ',' + y(p).toFixed(1)).join(' ')
  return (
    <>
      <Goal now={{ shake, lag }} />
      <Stage
        h={196}
        label={`A hand holds still, jumps and holds still again. Trembling ${shake.toFixed(1)} pixels, delay ${lag.toFixed(0)} milliseconds.`}
      >
        <rect className="hc-field" width="400" height="196" rx="12" />
        <polyline className="hc-noise" points={line(shaky)} />
        <polyline className="hc-line dash" style={{ stroke: '#6b7280' }} points={line(hand)} />
        <polyline className="hc-line" style={{ stroke: '#2f6fe4' }} points={line(out)} />
      </Stage>
      <p className="sim-note">Gray: the hand and what the sensor sees. Blue: what the pointer does.</p>
      <Pick
        label="Smooth with"
        options={[
          ['raw', 'Nothing'],
          ['mean', 'An average'],
          ['euro', 'The 1€ filter'],
        ]}
        value={f.kind}
        set={(kind) => change({ kind })}
      />
      {f.kind === 'mean' && (
        <Slide
          label="Of the last"
          value={f.n}
          min={2}
          max={30}
          show={f.n + ' values'}
          set={(n) => change({ n })}
        />
      )}
      {f.kind === 'euro' && (
        <>
          <Slide
            label="Calm while slow"
            value={f.calm}
            min={0.3}
            max={5}
            step={0.1}
            show={f.calm.toFixed(1) + ' Hz'}
            set={(calm) => change({ calm })}
          />
          <Slide
            label="Agile when fast"
            value={f.agile}
            max={0.05}
            step={0.005}
            show={f.agile.toFixed(3)}
            set={(agile) => change({ agile })}
          />
        </>
      )}
      <Stats
        items={[
          ['Trembling', shake.toFixed(1) + ' px'],
          ['Delay', Math.round(lag) + ' ms'],
        ]}
      />
      <div
        className="hc-pad"
        onPointerMove={(e) => {
          const pad = e.currentTarget
          const box = pad.getBoundingClientRect()
          const scale = box.width / pad.offsetWidth
          live.current ??= { x: smoother(f), y: smoother(f) }
          const noisy = [e.clientX - box.left, e.clientY - box.top].map(
            (v) => v / scale + (Math.random() - 0.5) * 16,
          )
          follow({ raw: noisy, soft: [live.current.x(noisy[0]), live.current.y(noisy[1])] })
        }}
      >
        <span>Move your own pointer here</span>
        {own && (
          <>
            <i style={{ left: own.raw[0], top: own.raw[1] }} />
            <b style={{ left: own.soft[0], top: own.soft[1] }} />
          </>
        )}
      </div>
      <p className="sim-note">The small gray dot trembles. The blue ring uses your filter.</p>
    </>
  )
}
