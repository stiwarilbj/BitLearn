import { useEffect, useMemo, useRef, useState } from 'react'
import { kernel } from '../run/gpu/run'
import { gridOf, mosaicOf } from '../read/stones'
import { Table, Wall } from '../read/Stones.tsx'
import { Shifts } from '../read/Strings'
import { Count, Do, Goal, Pick, plural, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars, flip, Picks } from './Rig'
import { Part, Side } from './Reef'
import * as m from './office'
import type { Sims } from './model'
import './mosaic.css'

// One Quick Hand or a Thousand Slow Ones
const looks = [
  [60, 'A minute'],
  [3600, 'An hour'],
  [86400, 'A day'],
  [30 * 86400, 'A month'],
] as const
const n = (x: number) => x.toLocaleString('en-US')
export function StonelayingSim({ set: _ }: { set: Sims['stonelaying'] }) {
  const [power, crowd] = useState(0),
    [each, pace] = useState(4),
    [after, look] = useState<number>(3600)
  const hands = 2 ** power,
    days = m.daysFor(hands, each),
    laid = m.laidAfter(hands, each, after),
    part = (laid / m.allStones) * 100
  return (
    <>
      <Goal now={{ days, slow: each }} />
      <Slide label="People" value={power} set={crowd} max={17} show={n(hands)} />
      <Slide label="Seconds for one stone" value={each} set={pace} min={1} max={30} />
      <Pick label="Look at the wall after" options={looks} value={after} set={look} />
      <Wall
        g={gridOf(mosaicOf('fish 96x54', 'dots ' + part))}
        label={`The wall after a while: ${n(laid)} of ${n(m.allStones)} stones`}
      />
      <Stats
        items={[
          ['Stones laid', n(laid)],
          ['Stones per second', n(Math.round((hands / each) * 100) / 100)],
          ['The wall is done after', m.spell(days)],
        ]}
      />
    </>
  )
}

const crowds = [1, 2, 4, 8, 12, 16, 17, 18, 24, 50, 100, 200, 500, 1000]
export function CarsorbusesSim({ set: _ }: { set: Sims['carsorbuses'] }) {
  const [i, set] = useState(1),
    [minute, go] = useState(0)
  const people = crowds[i],
    all = [m.rides.car, m.rides.bus],
    ends = all.map((r) => m.arrival(r, people)),
    end = Math.max(...ends)
  return (
    <>
      <Goal now={{ win: ends[1] < ends[0] ? 1 : 0, people }} />
      <Slide
        label="People who go to work"
        value={i}
        set={(v) => {
          set(v)
          go(0)
        }}
        max={crowds.length - 1}
        show={n(people)}
      />
      <Slide label="Minute" value={Math.min(minute, end)} set={go} max={end} step={5} />
      <Stage
        h={210}
        label={all
          .map((r) => `${r.name}: ${m.where(r, people, minute).there} of ${people} have arrived.`)
          .join(' ')}
      >
        <g className="mo-road">
          {all.map((r, k) => {
            const w = m.where(r, people, minute),
              y = 62 + k * 100,
              size = k ? 52 : 36,
              x = 62 + w.far * (276 - size)
            return (
              <g key={r.name}>
                <text x="6" y={y - 40}>
                  {k ? '10 buses, 50 seats, 30 minutes' : '8 sports cars, one seat, 10 minutes'}
                </text>
                <rect className="lane" x="58" y={y - 20} width="284" height="40" rx="6" />
                {range(r.many).map((j) => {
                  const col = j % 2,
                    row = (j - col) / 2,
                    step = k ? 7.6 : 9.4
                  return (
                    <g
                      key={j}
                      transform={`translate(${x + col * (size / 2 + 1)} ${y - 18.5 + row * step})`}
                    >
                      <rect
                        width={size / 2 - 1}
                        height={step - 2}
                        rx="2"
                        fill={k ? '#9fc3ff' : '#ffa593'}
                        strokeWidth="1.4"
                      />
                      {w.riding > j * r.seats && (
                        <circle cx={size / 4} cy={step / 2 - 1} r="1.8" fill="#15171b" stroke="none" />
                      )}
                    </g>
                  )
                })}
                <text x="50" y={y + 5} textAnchor="end">
                  {n(people - w.there - w.riding)}
                </text>
                <text x="350" y={y + 5}>
                  {n(w.there)}
                </text>
                <text className="soft" x="50" y={y + 34} textAnchor="end">
                  home
                </text>
                <text className="soft" x="350" y={y + 34}>
                  work
                </text>
              </g>
            )
          })}
        </g>
      </Stage>
      <Bars
        label="When everybody is there"
        rows={all.map((r, k) => ({
          name: r.name,
          part: ends[k] / end,
          say: plural(ends[k], 'minute'),
          hue: ends[k] === Math.min(...ends) ? ('good' as const) : ('warm' as const),
        }))}
      />
      <Say>
        {ends[1] < ends[0]
          ? `For ${n(people)} people, the slow buses win. Nobody rides faster, but everybody goes at the same time.`
          : `For ${plural(people, 'person', 'people')}, the cars win. A bus with empty seats is only slow.`}
      </Say>
    </>
  )
}

export function PictureaddSim({ set: _ }: { set: Sims['pictureadd'] }) {
  const [w, across] = useState(5),
    [h, down] = useState(4),
    [two, more] = useState(false),
    [how, blend] = useState<'add' | 'times'>('add')
  const on = m.covered(w, h, two),
    places = on.filter(Boolean).length,
    { wide, high } = m.sheet,
    out = on.map((c, i) =>
      c ? (how === 'add' ? m.tableA[i] + m.tableB[i] : m.tableA[i] * m.tableB[i]) : undefined,
    )
  const gray = (all: (number | undefined)[], most: number, name: string) => (
    <svg
      className="sn-wall"
      viewBox={`0 0 ${wide * 20} ${high * 20}`}
      role="img"
      aria-label={`${name}. Row by row: ${all.map((v) => v ?? 'empty').join(' ')}`}
    >
      {all.map((v, i) => {
        const tone = v === undefined ? 0 : Math.round(45 + 200 * (v / most))
        return (
          <g key={i} transform={`translate(${(i % wide) * 20} ${Math.floor(i / wide) * 20})`}>
            <rect
              width="19"
              height="19"
              rx="2"
              style={{ fill: v === undefined ? 'transparent' : `rgb(${tone} ${tone} ${tone})` }}
              stroke="var(--line)"
            />
            {v !== undefined && (
              <text
                x="9.5"
                y="10"
                style={{ fontSize: 9, fill: tone > 130 ? '#15171b' : '#fff', stroke: 'none' }}
              >
                {v}
              </text>
            )}
          </g>
        )
      })}
      {all === out && (
        <g fill="none" stroke="#ff7f5c" strokeWidth="2" strokeLinejoin="round">
          <path d={`M0 0H${w * 20}L0 ${h * 20}Z`} />
          {two && <path d={`M${wide * 20} ${high * 20}h${-w * 20}L${wide * 20} ${(high - h) * 20}Z`} />}
        </g>
      )}
    </svg>
  )
  return (
    <>
      <Goal now={{ places, triangles: two ? 2 : 1 }} />
      <Side wide={180}>
        <Part name="Picture A">{gray(m.tableA, 9, 'Picture A')}</Part>
        <Part name="Picture B">{gray(m.tableB, 9, 'Picture B')}</Part>
      </Side>
      <Slide label="Triangle: how wide" value={w} set={across} min={1} max={16} />
      <Slide label="Triangle: how high" value={h} set={down} min={1} max={12} />
      <Row>
        <Toggle on={two} set={more}>
          A second triangle from the other corner
        </Toggle>
      </Row>
      <Pick
        label="Where both pictures lie on top of each other"
        value={how}
        set={blend}
        options={[
          ['add', 'Add the brightness'],
          ['times', 'Multiply it'],
        ]}
      />
      <Part name="The screen">{gray(out, how === 'add' ? 18 : 81, 'The screen')}</Part>
      <Say>
        {places === 48
          ? `All 48 sums are done${two ? '' : ', with a single triangle that’s larger than the screen. Whatever sticks out is simply cut off'}.`
          : `The chip only works on the ${plural(places, 'place')} under the triangle${two ? 's' : ''}. ${48 - places} are still empty.`}
      </Say>
    </>
  )
}

const sizes = [
  [48, 27],
  [192, 108],
  [640, 360],
  [1280, 720],
  [1920, 1080],
  [3840, 2160],
]
type Look = { fault?: string; none?: boolean; speed?: number }
export function OneformulaSim({ set: _ }: { set: Sims['oneformula'] }) {
  const [line, write] = useState(m.formulas[0][1]),
    [ink, color] = useState(0),
    [size, scale] = useState(1),
    [run, go] = useState(false),
    [seen, tell] = useState<Look>({})
  const canvas = useRef<HTMLCanvasElement>(null),
    [w, h] = sizes[size],
    code = m.shader(line, ink)
  useEffect(() => {
    const c = canvas.current!,
      gl = c.getContext('webgl', { preserveDrawingBuffer: true })
    if (!gl) return tell({ none: true })
    const part = (kind: number, text: string) => {
        const s = gl.createShader(kind)!
        gl.shaderSource(s, text)
        gl.compileShader(s)
        return s
      },
      p = gl.createProgram()!,
      stones = part(gl.FRAGMENT_SHADER, code)
    if (!gl.getShaderParameter(stones, gl.COMPILE_STATUS)) {
      const say = (gl.getShaderInfoLog(stones) ?? '').split('\n')[0].replace(/^ERROR: \d+:\d+: /, '')
      return tell({ fault: say || 'This line doesn’t work' })
    }
    gl.attachShader(
      p,
      part(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'),
    )
    gl.attachShader(p, stones)
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    gl.useProgram(p)
    // One triangle that’s larger than the screen
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.viewport(0, 0, w, h)
    gl.uniform2f(gl.getUniformLocation(p, 'size'), w, h)
    const t = gl.getUniformLocation(p, 't'),
      begin = performance.now()
    let frame = 0,
      drawn = 0,
      last = begin
    const draw = (now: number) => {
      gl.uniform1f(t, run ? (now - begin) / 1000 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      drawn++
      if (run && now - last > 900) {
        tell({ speed: Math.round((drawn * 1000) / (now - last)) })
        drawn = 0
        last = now
      }
      if (run) frame = requestAnimationFrame(draw)
    }
    draw(begin)
    tell({})
    return () => {
      cancelAnimationFrame(frame)
      gl.deleteProgram(p)
    }
  }, [code, w, h, run])
  // Without a GPU for web pages, the practice GPU draws a small picture.
  const small = useMemo(() => {
    if (!seen.none) return
    const all = kernel(m.practiceShader(line, 48, 27)),
      pic = all.find((e) => e.pic)?.pic
    return pic ? { cells: pic.cells } : { fault: all.find((e) => e.error)?.error?.text }
  }, [seen.none, line])
  const fault = seen.fault ?? small?.fault
  return (
    <>
      <Goal now={{ stones: fault ? 0 : w * h, moves: m.usesTime(line) && run && !fault ? 1 : 0 }} />
      <div className="mo-canvas">
        {small?.cells ? (
          <Wall g={{ wide: 48, high: 27, cells: small.cells }} label="A small preview of the formula" />
        ) : (
          <canvas ref={canvas} width={w} height={h} aria-label="The picture that your formula makes" />
        )}
      </div>
      <Pick
        label="Start with"
        value={m.formulas.find((f) => f[1] === line)?.[0] ?? ''}
        set={(name) => write(m.formulas.find((f) => f[0] === name)![1])}
        options={m.formulas.map(([name]) => [name, name] as const)}
      />
      <label className="mo-line">
        Brightness of the stone at x, y:
        <textarea
          rows={2}
          spellCheck={false}
          maxLength={160}
          value={line}
          onChange={(e) => write(e.target.value.replace(/\n/g, ' '))}
        />
      </label>
      <Slide
        label="Stones in the picture"
        value={size}
        set={scale}
        max={sizes.length - 1}
        show={n(w * h)}
      />
      <Row>
        <Toggle on={run} set={go}>
          Let the time t run
        </Toggle>
      </Row>
      <Pick
        label="Colors"
        value={ink}
        set={color}
        options={m.inks.map(([name], i) => [i, name] as const)}
      />
      <Say>
        {fault
          ? `That doesn’t work yet: ${fault}`
          : seen.none
            ? 'Your browser doesn’t lend its GPU to this page, so the practice GPU draws a small version.'
            : run && seen.speed
              ? `Your own graphics chip draws ${seen.speed} pictures per second, and works out ${n(w * h * seen.speed)} stones in that time.`
              : `Your own graphics chip has asked this one line ${n(w * h)} times, once for every stone.`}
      </Say>
    </>
  )
}

export function AnyorderSim({ set: _ }: { set: Sims['anyorder'] }) {
  const [k, pick] = useState(0),
    [seed, shake] = useState(0),
    [known, note] = useState<string[]>([])
  const loop = m.loops[k],
    order = seed ? m.mixed(seed) : m.inOrder,
    good = m.runLoop(loop, m.inOrder),
    now = m.runLoop(loop, order),
    wrong = now.filter((v, i) => v !== good[i]).length
  const count = (safe: boolean) => m.loops.filter((l) => l.safe === safe && known.includes(l.key)).length
  return (
    <>
      <Goal now={{ safe: count(true), broken: count(false) }} />
      <Pick
        label="A loop over eight numbers"
        value={k}
        set={(v) => {
          pick(v)
          shake(0)
        }}
        options={m.loops.map((l, i) => [i, l.name] as const)}
      />
      <pre className="rg-mono">{`for each i: ${loop.code}`}</pre>
      <Part name="The numbers before">
        <div className="mo-seats">
          {m.start.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>
      </Part>
      <Part name={seed ? 'Who went when, and what they left' : 'One after the other'}>
        <div className="mo-seats">
          {m.inOrder.map((i) => (
            <small key={i}>{order.indexOf(i) + 1}.</small>
          ))}
          {now.map((v, i) => (
            <span key={'v' + i} className={v === good[i] ? (seed ? 'good' : 'cool') : 'bad'}>
              {v}
            </span>
          ))}
        </div>
      </Part>
      <Row>
        <Do
          main
          run={() => {
            // Not every order shows the problem, so take one that does.
            let next = seed + 1
            while (!loop.safe && m.runLoop(loop, m.mixed(next)).join() === good.join()) next++
            shake(next)
            note((all) => (all.includes(loop.key) ? all : [...all, loop.key]))
          }}
        >
          Another order
        </Do>
      </Row>
      <Say>
        {!seed
          ? 'This is the right result. Now let the eight places go in another order.'
          : `${wrong ? `${plural(wrong, 'number is', 'numbers are')} wrong.` : 'Everything is still right.'} ${loop.say}`}
      </Say>
    </>
  )
}

const factors = [1, 2, 5, 10, 20, 50, 100, 200, 1000]
const changes = [
  { key: 'unpack' as const, name: 'Unpack on the GPU as well', say: 'Ten times as quick' },
  {
    key: 'overlap' as const,
    name: 'Load the next one in the meantime',
    say: 'Office and crew work at the same time',
  },
  { key: 'disk' as const, name: 'Buy a quicker disk', say: 'Loading and saving take half as long' },
]
export function WheretimeSim({ set: _ }: { set: Sims['wheretime'] }) {
  const [f, speed] = useState(0),
    [on, set] = useState<m.Change[]>([])
  const s = m.shares(factors[f], on),
    lapped = on.includes('overlap')
  const parts = [
    { name: 'Load', at: s.load, tone: '#9fc3ff' },
    { name: 'Unpack', at: s.unpack, tone: '#cbb5ff' },
    { name: 'Compute', at: s.compute, tone: '#7fe5b4' },
    { name: 'Save', at: s.save, tone: '#ffcf4a' },
  ]
  let at = 0
  const rows = lapped
    ? [
        [parts[0], parts[3]],
        [parts[1], parts[2]],
      ]
    : [parts]
  return (
    <>
      <Goal now={{ times: s.times, changes: on.length }} />
      <Slide
        label="The GPU computes"
        value={f}
        set={speed}
        max={factors.length - 1}
        show={f ? factors[f] + ' times as quick' : 'as before'}
      />
      <Stage
        h={rows.length > 1 ? 122 : 76}
        label={parts.map((p) => `${p.name} ${+p.at.toFixed(1)} seconds`).join(', ')}
      >
        <g className="mo-road">
          {rows.map((row, j) => {
            at = 0
            return row.map((p) => {
              const x = 8 + at * 3.84,
                w = p.at * 3.84
              at += p.at
              return (
                <g key={p.name}>
                  <rect x={x} y={24 + j * 46} width={Math.max(1, w)} height={34} fill={p.tone} />
                  {w > 50 && (
                    <text x={x + w / 2} y={46 + j * 46} textAnchor="middle" style={{ fill: '#15171b' }}>
                      {p.name}
                    </text>
                  )}
                </g>
              )
            })
          })}
          <text x={8} y={16}>
            {`${+s.total.toFixed(1)} seconds`}
          </text>
          <text className="soft" x={392} y={16} textAnchor="end">
            100 seconds without a GPU
          </text>
        </g>
      </Stage>
      <Picks
        label="What else could help?"
        items={changes}
        on={on}
        flip={(k) => set((all) => flip(all, k))}
      />
      <Bars
        label="Seconds for each part"
        rows={parts.map((p) => ({
          name: p.name,
          part: p.at / 80,
          say: `${+p.at.toFixed(1)} s`,
          hue: p.at === Math.max(...parts.map((q) => q.at)) ? ('warm' as const) : ('cool' as const),
        }))}
      />
      <Say>
        {s.times < 1.05
          ? 'So far, everything takes as long as before.'
          : `The whole program is ${+s.times.toFixed(1)} times as quick as before.`}
      </Say>
    </>
  )
}

const amounts = [3, 4, 5, 6, 7, 8].map((p) => 10 ** p),
  sums = [1, 3, 10, 30, 100, 300, 1000],
  rounds = [1, 2, 3, 5, 10, 50]
export function TruckrideSim({ set: _ }: { set: Sims['truckride'] }) {
  const [i, load] = useState(3),
    [j, heavy] = useState(2),
    [k, again] = useState(0)
  const t = m.trip(amounts[i], sums[j], rounds[k]),
    end = Math.max(t.cpu, t.gpu),
    [scale, unit] = end >= 1e6 ? [1e6, 's'] : end >= 1000 ? [1000, 'ms'] : [1, 'µs'],
    bar = (from: number, to: number, say: string, kind?: 'wait' | 'hot') => ({
      from: from / scale,
      to: to / scale,
      say,
      kind,
    })
  return (
    <>
      <Goal now={{ win: t.win ? 1 : 0, sums: sums[j] }} />
      <Slide label="Stones" value={i} set={load} max={amounts.length - 1} show={n(amounts[i])} />
      <Slide label="Sums for each stone" value={j} set={heavy} max={sums.length - 1} show={n(sums[j])} />
      <Slide
        label="Rounds before they come back"
        value={k}
        set={again}
        max={rounds.length - 1}
        show={String(rounds[k])}
      />
      <Shifts
        label={`The office needs ${m.time(t.cpu)}, and the crew with its truck ${m.time(t.gpu)}`}
        end={end / scale}
        unit={unit}
        rows={[
          { name: 'Office', bars: [bar(0, t.cpu, 'sums')] },
          {
            name: 'Truck',
            bars: [bar(0, t.copy, 'there', 'wait'), bar(t.copy + t.work, t.gpu, 'back', 'wait')],
          },
          { name: 'Crew', bars: [bar(t.copy, t.copy + t.work, 'sums', 'hot')] },
        ]}
      />
      <Stats
        items={[
          ['Office alone', m.time(t.cpu)],
          ['Truck and crew', m.time(t.gpu)],
          ['Of that, on the road', Math.round((200 * t.copy) / t.gpu) + '%'],
        ]}
      />
      <Say>
        {t.win
          ? `The trip is worth it: ${+(t.cpu / t.gpu).toFixed(1)} times as quick.`
          : 'The office is done sooner. The stones spend more time in the truck than the crew needs for them.'}
      </Say>
    </>
  )
}

export function SixordersSim({ set: _ }: { set: Sims['sixorders'] }) {
  const [at, send] = useState<('cpu' | 'gpu')[]>(() => m.orders.map(() => 'cpu'))
  const p = m.plan(at)
  return (
    <>
      <Goal now={{ time: p.time }} />
      <ol className="mo-orders">
        {m.orders.map((o, i) => (
          <li key={o.name}>
            <span>
              {o.name}
              <small>{`Office ${o.cpu} ms, crew with truck ${o.gpu} ms`}</small>
            </span>
            <div role="group" aria-label={o.name}>
              {(['cpu', 'gpu'] as const).map((k) => (
                <button
                  key={k}
                  aria-pressed={at[i] === k}
                  aria-label={`${o.short}: ${k === 'cpu' ? 'Office' : 'Crew'}`}
                  onClick={() => send(at.map((x, j) => (j === i ? k : x)))}
                >
                  {k === 'cpu' ? 'Office' : 'Crew'}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <Shifts
        label={`The office works for ${p.cpu} milliseconds and the crew for ${p.gpu}`}
        unit="ms"
        rows={(['cpu', 'gpu'] as const).map((k) => ({
          name: k === 'cpu' ? 'Office' : 'Crew',
          bars: p.bars
            .filter((b) => b.k === k)
            .map((b) => ({ from: b.from, to: b.to, say: m.orders[b.i].short })),
        }))}
      />
      <Say>
        {`Everything is done after ${p.time.toLocaleString('en-US')} milliseconds.`}{' '}
        {(() => {
          const worst = m.orders.reduce(
            (a, o, i) =>
              o[at[i]] - Math.min(o.cpu, o.gpu) > a.lost
                ? { lost: o[at[i]] - Math.min(o.cpu, o.gpu), o }
                : a,
            { lost: 0, o: m.orders[0] },
          )
          return worst.lost ? `Look at “${worst.o.short}” again.` : 'Every order is where it belongs.'
        })()}
      </Say>
    </>
  )
}
