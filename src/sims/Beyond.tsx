import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import {
  Baby,
  Clock,
  Ear,
  Fan,
  Flame,
  Keyboard,
  Mic,
  Pause,
  Play,
  Plug,
  Scale,
  Sofa,
  Unplug,
} from 'lucide-react'
import { Chart } from './chart'
import {
  Do,
  Goal,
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
  all,
  byHand,
  chance,
  corners,
  edit,
  eyes,
  fresh,
  goalAt,
  grips,
  helped,
  inputs,
  looks,
  merge,
  misfit,
  photo,
  places,
  pose,
  prepare,
  recognize,
  scenes,
  seconds,
  seen,
  shapes,
  slip,
  speeds,
  sway,
  swim,
  typed,
  ways,
  words,
  type Extras,
  type Follow,
  type Gaze,
  type Help,
  type Known,
  type Lag,
  type Letter,
  type Spot,
  type Steps,
  type Talk,
} from './beyond'
import './hci.css'

const spotOf = (e: PointerEvent<HTMLElement>): Spot => {
  const r = e.currentTarget.querySelector('svg')!.getBoundingClientRect(),
    wide = 400 / r.width
  return [
    Math.min(396, Math.max(4, (e.clientX - r.left) * wide)),
    Math.min(236, Math.max(4, (e.clientY - r.top) * wide)),
  ]
}
const path = (p: readonly Spot[]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')

function Photo() {
  const { x, y, w, h } = photo
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`}>
      <rect width={w} height={h} rx="5" fill="#bfe0ff" />
      <circle cx="112" cy="26" r="11" fill="#ffcf4a" />
      <path d="M0 78L38 40L66 68L96 34L150 80V95a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5Z" fill="#7fbf9a" />
      <path d="M0 84H150V95a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5Z" fill="#4c9a72" />
      <path d="M28 88V66L44 54L60 66V88Z" fill="#ff8d75" stroke="#15171b" strokeWidth="1.5" />
      <rect x="40" y="73" width="9" height="15" fill="#15171b" />
      <rect className="hc-edge" width={w} height={h} rx="5" />
    </g>
  )
}
export function PinchSim({ set }: { set: Sims['pinch'] }) {
  const [now, move] = useState<[Spot, Spot]>([...grips]),
    [how, choose] = useState<Follow>(set.how ?? 'both')
  const held = useRef(new Map<number, number>())
  const p = pose(now, how),
    off = misfit(p),
    lost = slip(now, p),
    [ax, ay] = p.move([0, 0]),
    frame = pose(goalAt)
  const lay = (i: number, s: Spot) => move((n) => (i ? [n[0], s] : [s, n[1]]))
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const s = spotOf(e),
      d = now.map((n) => Math.hypot(n[0] - s[0], n[1] - s[1])),
      busy = [...held.current.values()]
    const i = busy.length ? 1 - busy[0] : d[0] < d[1] ? 0 : 1
    held.current.set(e.pointerId, i)
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId)
    lay(i, s)
  }
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const i = held.current.get(e.pointerId)
    if (i !== undefined) lay(i, spotOf(e))
  }
  const up = (e: PointerEvent<HTMLDivElement>) => held.current.delete(e.pointerId)
  const nudge = (e: KeyboardEvent, i: number) => {
    const by = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]
    if (!by) return
    e.preventDefault()
    lay(i, [now[i][0] + by[0], now[i][1] + by[1]])
  }
  return (
    <>
      <Goal now={{ fit: off, slip: lost, scale: p.scale }} />
      <div
        className="hc-sheet"
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <Stage
          h={240}
          live
          label={`A photo under two fingers, ${Math.round(p.scale * 100)}% and turned by ${Math.round(p.turn)} degrees`}
        >
          <rect width="400" height="240" rx="12" className="hc-table" />
          <path className="hc-frame" d={path(corners.map(frame.move)) + 'Z'} />
          <g transform={`translate(${ax} ${ay}) rotate(${p.turn}) scale(${p.scale})`}>
            <Photo />
          </g>
          {lost > 2 &&
            grips.map((g, i) => <path key={i} className="hc-slip" d={path([p.move(g), now[i]])} />)}
          {now.map(([x, y], i) => (
            <g
              key={i}
              className="hc-finger"
              tabIndex={0}
              role="slider"
              aria-label={
                i
                  ? 'Right finger. Move it with the arrow keys'
                  : 'Left finger. Move it with the arrow keys'
              }
              aria-valuenow={Math.round(x)}
              aria-valuetext={`${Math.round(x)} across, ${Math.round(y)} down`}
              onKeyDown={(e) => nudge(e, i)}
            >
              <circle cx={x} cy={y} r="17" />
              <circle cx={x} cy={y} r="4" />
            </g>
          ))}
        </Stage>
      </div>
      <p className="sim-note">
        Drag the two circles, or use two real fingers. The dashed frame waits for the photo.
      </p>
      <Pick
        label="The photo follows"
        options={[
          ['both', 'Both fingers'],
          ['flat', 'Both, but never turns'],
          ['middle', 'Only the distance'],
        ]}
        value={how}
        set={choose}
      />
      <Stats
        items={[
          ['Size', Math.round(p.scale * 100) + '%'],
          ['Turned', Math.round(p.turn) + '°'],
          ['Slips under the fingers', lost.toFixed(0) + ' px'],
          ['From the frame', off.toFixed(0) + ' px'],
        ]}
      />
      <Row>
        <Reset run={() => move([...grips])} />
      </Row>
    </>
  )
}

const small = (p: Spot[]) => {
  const reach = Math.max(1, ...p.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))))
  return p.map(([x, y]): Spot => [45 + (x / reach) * 33, 42 + (y / reach) * 33])
}
export function GesturesSim({ set }: { set: Sims['gestures'] }) {
  const [drawn, draw] = useState<Spot[]>([]),
    [live, follow] = useState(false),
    [steps, use] = useState<Steps>({ ...all, ...set.steps }),
    [taught, teach] = useState<Known[]>([]),
    [met, meet] = useState<string[]>([]),
    seed = useRef(5)
  const known = [...shapes, ...taught],
    done = !live && drawn.length > 7,
    scores = done ? recognize(drawn, known, steps) : [],
    top = scores[0]
  const finish = (p: Spot[]) => {
    follow(false)
    if (p.length < 8) return
    const [first] = recognize(p, known, steps)
    if (first.score >= 0.8 && !met.includes(first.name)) meet([...met, first.name])
  }
  const example = (s: Known) => {
    const p = byHand(s, (seed.current += 3))
    draw(p)
    finish(p)
  }
  const stages: [string, Spot[]][] = done
    ? [
        ['As drawn', small(prepare(drawn, { even: false, turn: false, size: false }))],
        ['Even points', small(prepare(drawn, { ...steps, turn: false, size: false }))],
        ['Upright', small(prepare(drawn, { ...steps, size: false }))],
        ['Same size', small(prepare(drawn, steps))],
      ]
    : []
  return (
    <>
      <Goal now={{ known: met.length, taught: taught.length }} />
      <div
        className="hc-sheet"
        onPointerDown={(e) => {
          if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId)
          follow(true)
          draw([spotOf(e)])
        }}
        onPointerMove={(e) => live && draw([...drawn, spotOf(e)])}
        onPointerUp={() => live && finish(drawn)}
        onPointerCancel={() => follow(false)}
      >
        <Stage
          h={220}
          label={
            done ? `Your drawing looks like a ${top.name.toLowerCase()}` : 'An empty pad to draw on'
          }
        >
          <rect width="400" height="220" rx="12" className="hc-table" />
          {drawn.length ? (
            <path className="hc-ink" d={path(drawn)} />
          ) : (
            <text x="200" y="114" textAnchor="middle" className="hc-soft">
              Draw here, in one stroke
            </text>
          )}
          {done && <circle cx={drawn[0][0]} cy={drawn[0][1]} r="6" fill="#ffcf4a" className="sim-dot" />}
        </Stage>
      </div>
      <div className="sim-pick" role="group" aria-label="Let a shaky hand draw">
        <span>Let a shaky hand draw</span>
        <div>
          {shapes.map((s) => (
            <button key={s.name} onClick={() => example(s)}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      {done && (
        <>
          <div className="hc-stages">
            {stages.map(([name, p], i) => (
              <svg key={name} viewBox="0 0 90 100" role="img" aria-label={name}>
                <rect x="1" y="1" width="88" height="82" rx="8" className="hc-table" />
                {i ? (
                  p.map(([x, y], k) => (
                    <circle key={k} cx={x} cy={y} r="1.6" fill={k ? '#2f6fe4' : '#e4572e'} />
                  ))
                ) : (
                  <path className="hc-ink" d={path(p)} style={{ strokeWidth: 2 }} />
                )}
                <text x="45" y="96" textAnchor="middle" className="small">
                  {name}
                </text>
              </svg>
            ))}
          </div>
          <div className="hc-scores">
            {scores.map((s, i) => (
              <div key={s.name} className={i ? '' : 'top'}>
                <span>{s.name}</span>
                <i>
                  <b style={{ width: Math.round(s.score * 100) + '%' }} />
                </i>
                <span>{Math.round(s.score * 100)}%</span>
              </div>
            ))}
          </div>
          <Say>
            {top.score >= 0.8 ? (
              <>
                That’s a <b>{top.name.toLowerCase()}</b>.
              </>
            ) : (
              <>Not sure. The closest is “{top.name.toLowerCase()}”. You can teach it what you meant.</>
            )}
          </Say>
          <div className="sim-pick" role="group" aria-label="Teach it">
            <span>Teach it: this was a…</span>
            <div>
              {shapes.map((s) => (
                <button
                  key={s.name}
                  onClick={() => {
                    teach([...taught, { name: s.name, points: drawn, yours: true }])
                    if (!met.includes(s.name)) meet([...met, s.name])
                  }}
                >
                  {s.name.toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <Row>
        <Toggle on={steps.even} set={(even) => use({ ...steps, even })}>
          Even points
        </Toggle>
        <Toggle on={steps.turn} set={(turn) => use({ ...steps, turn })}>
          Turn upright
        </Toggle>
        <Toggle on={steps.size} set={(size) => use({ ...steps, size })}>
          Same size
        </Toggle>
      </Row>
      <p className="sim-note">
        Recognized so far: {met.length ? met.join(', ').toLowerCase() : 'nothing yet'}. Examples it
        knows: {known.length}.
      </p>
    </>
  )
}

const putName = { speak: 'Speak', type: 'Type' },
  getName = { hear: 'listen', see: 'look' }
export function SpeechSim({ set }: { set: Sims['speech'] }) {
  const [t, change] = useState<Talk>({ words: 5, results: 4, noise: 0.05, busy: false, ...set.talk }),
    [won, win] = useState<string[]>([]),
    [out, speak] = useState(-1)
  const times = ways.map((w) => ({ ...seconds(t, w), id: w.put + w.get, w })),
    best = times.reduce((a, b) => (b.all < a.all ? b : a)),
    most = Math.max(...times.map((x) => x.all))
  const list = places.slice(0, t.results).join(' ').split(' ')
  const [on, turn] = useClock(() => {
    speak((n) => n + 1)
    return out < list.length - 1
  }, 60000 / 160)
  const tell = (next: Partial<Talk>) => {
    change({ ...t, ...next })
    turn(false)
    speak(-1)
  }
  return (
    <>
      <Goal now={{ ways: won.length, words: t.words, results: t.results }} />
      <Slide
        label="Words you have to say"
        value={t.words}
        min={1}
        max={40}
        set={(words) => tell({ words })}
      />
      <Slide
        label="Results it has for you"
        value={t.results}
        min={1}
        max={10}
        set={(results) => tell({ results })}
      />
      <Slide
        label="Words it mishears"
        value={Math.round(t.noise * 100)}
        min={2}
        max={42}
        step={5}
        show={Math.round(t.noise * 100) + '%'}
        set={(n) => tell({ noise: n / 100 })}
      />
      <Row>
        <Toggle on={t.busy} set={(busy) => tell({ busy })}>
          Your eyes and hands are busy
        </Toggle>
      </Row>
      <div className="hc-ways">
        {times.map((x) => (
          <div key={x.id} className={x === best ? 'top' : ''}>
            <span>
              {x.w.put === 'speak' ? <Mic /> : <Keyboard />}
              {putName[x.w.put]}, then {getName[x.w.get]}
            </span>
            <i>
              <b style={{ width: (x.put / most) * 100 + '%' }} />
              <u style={{ width: (x.get / most) * 100 + '%' }} />
            </i>
            <span>{x.all.toFixed(0)} s</span>
          </div>
        ))}
      </div>
      <p className="sim-note">Yellow: telling it. Blue: finding out what it answers.</p>
      <Row>
        <Do main run={() => win(won.includes(best.id) ? won : [...won, best.id])}>
          Note the fastest
        </Do>
        <Do
          run={() => {
            speak(0)
            turn(true)
          }}
          off={on}
        >
          <Ear />
          Hear the answer in real time
        </Do>
      </Row>
      {out >= 0 && (
        <p className="hc-spoken" aria-live="off">
          {list.slice(0, out + 1).join(' ')}
          <span>{list.slice(out + 1).join(' ')}</span>
        </p>
      )}
      <Say>
        Noted:{' '}
        {won.length
          ? won
              .map((id) => ways.find((w) => w.put + w.get === id)!)
              .map((w) => `${putName[w.put].toLowerCase()} and ${getName[w.get]}`)
              .join(', ')
          : 'nothing yet'}
        .
      </Say>
    </>
  )
}

const rooms = ['#bfe0ff', '#ffd9a8', '#c9f0d6', '#ffc9bd', '#e2d3ff', '#ffe7a3', '#cfe3d4', '#d7deea']
export function DwellSim({ set }: { set: Sims['dwell'] }) {
  const [way, choose] = useState<Gaze>(set.way ?? 'rest'),
    [dwell, wait] = useState(set.dwell ?? 0.3),
    [at, look] = useState(-1),
    [offer, show] = useState(-1),
    [open, opened] = useState<number[]>([]),
    [film, count] = useState(-1)
  const now = eyes(way, dwell),
    sorted = [...looks].sort((a, b) => a - b)
  const seenAt = film >= 0 ? (film * 5 + (film % 3)) % 8 : at
  useEffect(() => {
    if (film < 0) return
    const id = setTimeout(() => count(film > 22 ? -1 : film + 1), looks[film] * 1000)
    return () => clearTimeout(id)
  }, [film])
  const rested = () => {
    if (way === 'rest') opened([...open, seenAt])
    if (way === 'button') show(seenAt)
  }
  const again = () => {
    opened([])
    show(-1)
  }
  return (
    <>
      <Goal now={{ wrong: now.wrong, each: now.each, hands: now.hands }} />
      <div className="hc-gaze" onPointerLeave={() => look(-1)}>
        {rooms.map((c, i) => (
          <div
            key={i}
            className={open.includes(i) ? 'open' : ''}
            style={{ background: c }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'touch') return
              count(-1)
              look(i)
            }}
            onClick={() => way === 'key' && at === i && opened([...open, i])}
          >
            <svg viewBox="0 0 60 40" aria-hidden="true">
              <path
                d={`M4 36L${14 + i} ${12 + i}L26 28L${38 - i} ${8 + i * 2}L56 36Z`}
                fill="#15171b33"
              />
              <circle cx={44 - i * 3} cy="10" r="4" fill="#15171b33" />
            </svg>
            {open.includes(i) && <b>Opened</b>}
            {seenAt === i && !open.includes(i) && way !== 'key' && (
              <svg key={film} className="hc-ring" viewBox="0 0 40 40" aria-hidden="true">
                <circle
                  cx="20"
                  cy="20"
                  r="15"
                  style={{ animationDuration: dwell + 's' }}
                  onAnimationEnd={rested}
                />
              </svg>
            )}
            {film >= 0 && seenAt === i && <span className="hc-eye" />}
            {offer === i && !open.includes(i) && (
              <button onPointerEnter={() => opened([...open, i])} onClick={() => opened([...open, i])}>
                Open
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="sim-note">
        {way === 'key'
          ? 'Move your pointer around like a gaze. A click means “open”.'
          : 'Move your pointer around like a gaze, and try to look without opening anything.'}
      </p>
      <Row>
        <Do main off={film >= 0} run={() => (again(), count(0))}>
          <Play />
          Watch someone’s eyes
        </Do>
        <Reset run={again} name="Close all" off={!open.length} />
      </Row>
      <Pick
        label="Open a picture by"
        options={[
          ['rest', 'Resting on it'],
          ['button', 'Resting, then a small button'],
          ['key', 'Looking and pressing a key'],
        ]}
        value={way}
        set={(w) => {
          choose(w)
          again()
        }}
      />
      <Slide
        label="Rest for"
        value={dwell}
        min={0.2}
        max={1.4}
        step={0.1}
        show={dwell.toFixed(1) + ' s'}
        off={way === 'key'}
        set={wait}
      />
      <Stage
        h={114}
        label={`100 ordinary looks, sorted by length. ${now.wrong} of them would open something.`}
      >
        {sorted.map((l, i) => (
          <rect
            key={i}
            x={30 + i * 3.55}
            y={92 - l * 60}
            width="2.6"
            height={l * 60}
            fill={way !== 'key' && l > dwell ? '#e4572e' : '#9fc3ff'}
          />
        ))}
        <path className="sim-axis" d="M28 92H388" />
        {way !== 'key' && <path className="hc-mark" d={`M24 ${92 - dwell * 60}H392`} />}
        <text className="small" x="208" y="109" textAnchor="middle">
          100 ordinary looks, from short to long
        </text>
      </Stage>
      <Stats
        items={[
          ['Opened by accident, in 100 looks', now.wrong],
          ['Time to open one', now.each.toFixed(2) + ' s'],
          ['Needs a hand', now.hands ? 'Yes' : 'No'],
        ]}
      />
    </>
  )
}

const world = [-64, -42, -20, 2, 24, 46, 68]
export function HeadsetSim({ set }: { set: Sims['headset'] }) {
  const [l, change] = useState<Lag>({ late: 100, quick: 1, ahead: false, shift: false, ...set.lag }),
    [on, turn] = useState(false),
    [t, tick] = useState(0.35)
  useEffect(() => {
    if (!on) return
    let id = 0,
      last = performance.now()
    const run = (at: number) => {
      const step = Math.min(0.05, (at - last) / 1000)
      last = at
      tick((v) => v + step)
      id = requestAnimationFrame(run)
    }
    id = requestAnimationFrame(run)
    return () => cancelAnimationFrame(id)
  }, [on])
  const now = seen(l, t),
    worst = swim(l),
    x = (deg: number, angle: number) => 200 + (deg - angle) * 4.4
  const round = (2 * Math.PI * sway) / speeds[l.quick],
    span = Math.max(1.2, round),
    marks = range(81).map((i) => (i / 80) * span)
  const feels =
    worst <= 0.5
      ? 'The room stands still.'
      : worst <= 2
        ? 'A slight swimming. Some people notice.'
        : worst <= 6
          ? 'The room swims along with your head.'
          : 'The room is sloshing. Many people feel sick.'
  return (
    <>
      <Goal now={{ swim: worst, late: l.late, quick: l.quick }} />
      <Stage
        h={190}
        label={`View from the headset. The picture is off by ${Math.abs(now.off).toFixed(1)} degrees.`}
      >
        <defs>
          <clipPath id="hc-view">
            <rect x="8" y="4" width="384" height="182" rx="34" />
          </clipPath>
        </defs>
        <g clipPath="url(#hc-view)">
          <rect width="400" height="190" fill="#cfe6ff" />
          <rect y="128" width="400" height="62" fill="#a9d8b8" />
          {world.map((w, i) => (
            <g key={w}>
              <path
                className="hc-ghost"
                d={
                  i % 2
                    ? `M${x(w, now.head) - 13} 140V96l13-15 13 15v44Z`
                    : `M${x(w, now.head)} 78l17 50h-34Z`
                }
              />
              <path
                d={
                  i % 2
                    ? `M${x(w, now.shown) - 13} 140V96l13-15 13 15v44Z`
                    : `M${x(w, now.shown)} 78l17 50h-34Z`
                }
                fill={i % 2 ? '#ff8d75' : '#4c9a72'}
                stroke="#15171b"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </g>
        <rect className="hc-lens" x="8" y="4" width="384" height="182" rx="34" />
      </Stage>
      <p className="sim-note">Solid: what the screen shows. Dashed: where things should be right now.</p>
      <Row>
        <Do main run={() => turn(!on)}>
          {on ? <Pause /> : <Play />}
          {on ? 'Hold still' : 'Turn the head'}
        </Do>
      </Row>
      <Slide
        label="The picture is late by"
        value={l.late}
        min={20}
        max={200}
        step={20}
        show={l.late + ' ms'}
        set={(late) => change({ ...l, late })}
      />
      <Pick
        label="The head turns"
        options={[
          [0, 'Slowly'],
          [1, 'Normally'],
          [2, 'Quickly'],
        ]}
        value={l.quick}
        set={(quick) => change({ ...l, quick })}
      />
      <Row>
        <Toggle on={l.ahead} set={(ahead) => change({ ...l, ahead })}>
          Guess where the head will be
        </Toggle>
        <Toggle on={l.shift} set={(shift) => change({ ...l, shift })}>
          Move the picture at the last moment
        </Toggle>
      </Row>
      <Chart
        h={150}
        x={[0, span]}
        y={[-46, 46]}
        xs={[0, 0.5, 1, 1.5, 2, 2.5, 3].filter((v) => v <= span).map((v) => [v, v + ' s'])}
        ys={[
          [-30, 'left'],
          [30, 'right'],
        ]}
        name="time"
        label="The angle of the head and the angle of the picture over time"
        lines={[
          { at: marks.map((m) => [m, seen(l, m).head]), color: '#15171b', dash: true, thin: true },
          { at: marks.map((m) => [m, Math.max(-46, Math.min(46, seen(l, m).shown))]), color: '#2f6fe4' },
        ]}
      />
      <Stats items={[['Picture is off by up to', worst.toFixed(1) + '°']]} />
      <Say>{feels}</Say>
    </>
  )
}

export function AssistSim({ set }: { set: Sims['assist'] }) {
  const [h, change] = useState<Help>({ ask: 0.5, act: 0.5, wrong: 12, proud: false, ...set.help })
  const { out, cost } = helped(h),
    n = (does: string, real?: boolean) =>
      out.filter((m) => m.does === does && (real === undefined || m.real === real)).length
  const x = (p: number) => 20 + p * 360
  const heap = new Map<number, number>()
  const move = (key: 'ask' | 'act', v: number) =>
    change(
      key === 'ask'
        ? { ...h, ask: v, act: Math.max(v, h.act) }
        : { ...h, act: v, ask: Math.min(v, h.ask) },
    )
  return (
    <>
      <Goal now={{ cost, wrong: h.wrong, acts: n('act') }} />
      <Stage
        h={176}
        label={`60 mails, sorted by how sure the helper is. It acts on ${n('act')}, asks about ${n('ask')} and leaves ${n('leave')}.`}
      >
        <rect x={x(0) - 8} y="4" width={h.ask * 360 + 8} height="140" fill="#8a94a322" />
        <rect x={x(h.ask)} y="4" width={(h.act - h.ask) * 360} height="140" fill="#ffcf4a55" />
        <rect x={x(h.act)} y="4" width={(1 - h.act) * 360 + 8} height="140" fill="#7fe5b466" />
        {out.map((m, i) => {
          const slot = Math.min(24, Math.floor(m.says * 25)),
            k = heap.get(slot) ?? 0
          heap.set(slot, k + 1)
          const bad = m.does === 'act' && !m.real,
            missed = m.does === 'leave' && m.real
          return (
            <g key={i} transform={`translate(${x((slot + 0.5) / 25)} ${136 - k * 12.6})`}>
              <circle className="sim-dot still" r="5.4" fill={m.real ? '#2f6fe4' : 'var(--bg)'} />
              {(bad || missed) && <path d="M-7 -7L7 7M7 -7L-7 7" stroke="#e4572e" strokeWidth="3" />}
            </g>
          )
        })}
        <path className="sim-axis" d="M12 144H388" />
        {[0, 0.5, 1].map((p) => (
          <text
            key={p}
            className="small hc-soft"
            x={x(p)}
            y="158"
            textAnchor={p ? (p === 1 ? 'end' : 'middle') : 'start'}
          >
            {p * 100}% sure
          </text>
        ))}
        {(
          [
            ['leaves it', h.ask / 2, h.ask],
            ['asks', (h.ask + h.act) / 2, h.act - h.ask],
            ['acts', (1 + h.act) / 2, 1 - h.act],
          ] as const
        ).map(([name, at, wide]) =>
          wide > 0.12 ? (
            <text key={name} className="small" x={x(at)} y="173" textAnchor="middle">
              {name}
            </text>
          ) : null,
        )}
      </Stage>
      <p className="sim-note">
        Blue: really an appointment. White: only sounds like one. A red cross costs time.
      </p>
      <Slide
        label="Ask from"
        value={Math.round(h.ask * 100)}
        max={100}
        step={5}
        show={Math.round(h.ask * 100) + '%'}
        set={(v) => move('ask', v / 100)}
      />
      <Slide
        label="Act from"
        value={Math.round(h.act * 100)}
        max={100}
        step={5}
        show={Math.round(h.act * 100) + '%'}
        set={(v) => move('act', v / 100)}
      />
      <Pick
        label="A wrong entry costs"
        options={[
          [2, '2 minutes, with undo'],
          [12, '12 minutes'],
          [20, '20 minutes, guests invited'],
        ]}
        value={h.wrong}
        set={(wrong) => change({ ...h, wrong })}
      />
      <Row>
        <Toggle on={h.proud} set={(proud) => change({ ...h, proud })}>
          It’s too sure of itself
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Wrong entries', n('act', false)],
          ['Questions', n('ask')],
          ['Missed', n('leave', true)],
          ['Your time lost', cost + ' min'],
        ]}
      />
      <Say>
        A question costs 1 minute, and a missed appointment 3. Without any helper, you’d lose 120
        minutes.
      </Say>
    </>
  )
}

const bring = 'Bring bread and cheese.'
type Rule = 'merge' | 'last' | 'lock'
export function CowriteSim({ set }: { set: Sims['cowrite'] }) {
  const people = ['Ana', 'Ben'] as const
  const [rule, choose] = useState<Rule>(set.rule ?? 'last'),
    [line, plug] = useState(true),
    [docs, write] = useState<Letter[][]>(() => [fresh(bring), fresh(bring)]),
    [touched, touch] = useState<number[]>([]),
    [turn, pass] = useState(0),
    [result, tell] = useState({ both: 0, lost: 0 })
  const start = (r: Rule = rule) => {
    choose(r)
    write([fresh(bring), fresh(bring)])
    touch([])
    plug(true)
    pass(0)
    tell({ both: 0, lost: 0 })
  }
  const join = (list: Letter[][], order: number[]) => {
    const both = merge(list[0], list[1])
    if (rule !== 'last') return write([both, both])
    // The whole text of whoever typed last replaces the other one.
    write(list.map(() => list[order.at(-1) ?? 0]))
  }
  const type = (i: number, text: string) => {
    const next = docs.map((d, k) => (k === i ? edit(d, people[i], text) : d)),
      order = [...touched.filter((t) => t !== i), i]
    if (line) return join(next, order)
    write(next)
    touch(order)
  }
  const connect = () => {
    if (line) return plug(false)
    plug(true)
    const both = merge(docs[0], docs[1]),
      kept = new Set(typed(rule === 'last' ? docs[touched.at(-1) ?? 0] : both).map((l) => l.id.join()))
    const lost = docs
      .flatMap((d, i) => typed(d).filter((l) => l.id[1] === people[i]))
      .filter((l) => !kept.has(l.id.join())).length
    tell({ both: +(touched.length > 1), lost })
    join(docs, touched)
    touch([])
  }
  const color = { '·': '', Ana: 'ana', Ben: 'ben' } as Record<string, string>
  return (
    <>
      <Goal now={result} />
      <Pick
        label="When both have changed the text"
        options={[
          ['last', 'The last one wins'],
          ['lock', 'Only one may write'],
          ['merge', 'Merge every letter'],
        ]}
        value={rule}
        set={start}
      />
      <div className="hc-pair">
        {people.map((who, i) => (
          <label key={who} className={color[who]}>
            <span>{who}</span>
            <textarea
              aria-label={who}
              rows={3}
              maxLength={90}
              value={words(docs[i])}
              disabled={rule === 'lock' && turn !== i}
              onChange={(e) => type(i, e.target.value)}
            />
          </label>
        ))}
      </div>
      <Row>
        <Do main run={connect}>
          {line ? <Unplug /> : <Plug />}
          {line ? 'Cut the connection' : 'Connect again'}
        </Do>
        {rule === 'lock' && (
          <Do run={() => pass(1 - turn)} off={!line}>
            {people[turn]} is done, {people[1 - turn]} may write
          </Do>
        )}
        <Reset run={() => start()} />
      </Row>
      <p className="hc-letters" aria-label="Who wrote which letter">
        {typed(docs[0]).map((l) => (
          <span key={l.id.join()} className={color[l.id[1]]}>
            {l.ch}
          </span>
        ))}
      </p>
      <p className="sim-note">Ana’s copy, letter by letter. Blue came from Ana and orange from Ben.</p>
      <Say>
        {!line
          ? rule === 'lock'
            ? `Nobody can hand over the pen now. ${people[1 - turn]} has to wait.`
            : 'The line is cut. Both can keep typing, and neither sees the other.'
          : result.lost
            ? `${plural(result.lost, 'letter')} gone, and nobody was asked.`
            : result.both
              ? 'Both changes are in, and both see the same text.'
              : 'Connected. Everything you type shows up on both sides.'}
      </Say>
    </>
  )
}

const sceneIcon = [Clock, Fan, Flame, Sofa, Scale, Baby]
export function KitchenSim({ set }: { set: Sims['kitchen'] }) {
  const [how, choose] = useState<number[]>(set.how ?? [0, 0, 0, 0, 0, 0]),
    [x, add] = useState<Extras>({ repeats: false, hood: false, ...set.extras }),
    [at, look] = useState(0)
  const odds = how.map((h, i) => chance(i, h, x)),
    low = Math.min(...odds),
    day = Math.round(odds.reduce((a, b) => a * (b / 100), 1) * 100)
  const note = (s: number): ReactNode =>
    how[s] === 0 && x.hood && s === 1
      ? 'The fan goes quiet while it listens.'
      : how[s] === 0 && x.repeats && (s === 0 || s === 4)
        ? 'It says the number back, and you can correct it.'
        : scenes[s].how[how[s]][1]
  return (
    <>
      <Goal now={{ low, evening: day, kinds: new Set(how).size }} />
      <div className="hc-scenes">
        {scenes.map((s, i) => {
          const Icon = sceneIcon[i]
          return (
            <button key={s.when} aria-pressed={i === at} onClick={() => look(i)}>
              <Icon />
              <span>{s.when}</span>
              <em>{inputs[how[i]]}</em>
              <i className={odds[i] < 60 ? 'low' : odds[i] < 90 ? 'mid' : ''}>{odds[i]}%</i>
            </button>
          )
        })}
      </div>
      <Pick
        label={scenes[at].when}
        options={inputs.map((name, i) => [i, name] as const)}
        value={how[at]}
        set={(h) => choose(how.map((v, i) => (i === at ? h : v)))}
      />
      <Say>{note(at)}</Say>
      <Row>
        <Toggle on={x.repeats} set={(repeats) => add({ ...x, repeats })}>
          It repeats numbers
        </Toggle>
        <Toggle on={x.hood} set={(hood) => add({ ...x, hood })}>
          The fan quiets down while it listens
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Weakest moment', low + '%'],
          ['An evening without trouble', day + '%'],
        ]}
      />
      <p className="sim-note">
        The numbers are made up. Your own would come from an evening with real cooks.
      </p>
    </>
  )
}
