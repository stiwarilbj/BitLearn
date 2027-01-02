import { Frame } from '../vision/Frame'
import { PickFrame } from '../picks/Frame'
import { VectorFrame } from '../vectors/Frame'
import { RetrievalFrame } from '../retrieval/Frame'
import { NlpFrame } from '../nlp/Frame'
import { RlFrame } from '../rl/Frame'
import { QaFrame } from '../qa/Frame'
import { UnixFrame } from '../unix/Frame'
import { RobotFrame } from '../robot/Frame'
import { Shapes } from '../structures/Shapes'
import { Plot as NeuralPlot } from '../neural/Plot'
import { Journey } from '../software/Art'
import '../software/journey.css'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, Bot, Box, Cog, Search, UserRound, Wrench } from 'lucide-react'
import {
  Branch,
  Chart,
  Cloud,
  Code,
  Gates,
  Lanes,
  Links,
  Ruler,
  Runs,
  Strip,
  Columns,
  Trio,
  Venn,
  Waffle,
  Waves,
} from './Draw'
import { Screen } from './Screen'
import { Coded } from './Text'
import { Anatomy, Belt, Folders, Keys, Term } from './Term'
import { Buffer, Header, Panel, Pulse, Slants, Topo } from './Topo'
import { BoxesArt, FilmArt, StatesArt, TwigArt } from './Twigs'
import { KnotsArt, PlaneArt, ShiftsArt, StageArt } from './Strings'
import { CrewArt, DieArt, MosaicArt, RoofArt, TablesArt, TrolleyArt } from './Stones.tsx'
import { CrateArt, FleetArt, JobsArt, RideArt, TrunkArt } from './Cable.tsx'
import { Bands, Logs, Racks, Ring } from './Sky.tsx'
import { PastArt, RequestArt, SheetsArt, TraysArt, VaultArt } from './Tape.tsx'
import { Atlas, Bits, Cascade, Letter, Nest } from './Net'
import { Beats, Glimpse, Hills, React, Slices, Strokes } from './People'
import { Wire } from './Wire'
import type { Art } from './model'

export const palette = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']
export const paint = (i: number) => palette[i % palette.length]
export const ink = '#15171b'
const machines = /^(model|assistant|bot|judge|encoder|decoder|retriever|agent|draft|target)/i
// Break a long label into two balanced lines.
export function wrap(s: string, limit = 13) {
  const words = s.split(' ')
  if (s.length <= limit || words.length < 2) return [s]
  let best = [s]
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    if (
      best.length === 1 ||
      Math.max(...pair.map((p) => p.length)) < Math.max(...best.map((p) => p.length))
    )
      best = pair
  }
  return best
}
export const Lines = ({ x, y, s, limit }: { x: number; y: number; s: string; limit?: number }) => {
  const rows = wrap(s, limit)
  return (
    <text x={x} y={y - (rows.length - 1) * 11 + 6} textAnchor="middle">
      {rows.map((r, i) => (
        <tspan key={i} x={x} dy={i ? 22 : 0}>
          {r}
        </tspan>
      ))}
    </text>
  )
}
export const Drawing = ({
  box,
  label,
  children,
}: {
  box: string
  label: string
  children: ReactNode
}) => (
  <svg className="rd-svg" viewBox={box} role="img" aria-label={label}>
    {children}
  </svg>
)

function Balance({ left, right, tilt }: { left: string; right: string; tilt: number }) {
  const drop = tilt * 9
  const pan = (x: number, y: number, s: string, i: number) => (
    <g>
      <path
        d={`M${x} ${y}L${x - 62} ${y + 74}M${x} ${y}L${x + 62} ${y + 74}`}
        stroke="var(--ink)"
        strokeWidth="3"
      />
      <rect
        x={x - 84}
        y={y + 20}
        width="168"
        height="56"
        rx="12"
        fill={paint(i)}
        stroke={ink}
        strokeWidth="3"
      />
      <Lines x={x} y={y + 48} s={s} />
      <path
        d={`M${x - 88} ${y + 78}h176q-20 26 -88 26t-88 -26Z`}
        fill="#dfe5ee"
        stroke={ink}
        strokeWidth="3"
      />
    </g>
  )
  return (
    <Drawing box="0 0 560 262" label={left + ' balanced against ' + right}>
      <path d="M280 48V236M220 240H340" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
      <path
        d={`M120 ${52 - drop}L440 ${52 + drop}`}
        stroke="var(--ink)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="280" cy="52" r="13" fill={paint(0)} stroke={ink} strokeWidth="3" />
      {pan(120, 52 - drop, left, 1)}
      {pan(440, 52 + drop, right, 3)}
    </Drawing>
  )
}

function Loop({ steps }: { steps: string[] }) {
  const n = steps.length,
    w = n > 4 ? 140 : 170,
    h = n > 4 ? 56 : 62,
    rx = n > 4 ? 210 : 192
  const spot = (i: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n
    return [300 + rx * Math.cos(a), 150 + 104 * Math.sin(a)]
  }
  return (
    <Drawing box="0 0 600 306" label={'A cycle: ' + steps.join(', then ')}>
      <ellipse cx="300" cy="150" rx={rx} ry="104" fill="none" stroke="var(--line)" strokeWidth="9" />
      {steps.map((_, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / n
        const x = 300 + rx * Math.cos(a),
          y = 150 + 104 * Math.sin(a)
        const turn = (Math.atan2(104 * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI
        return (
          <path
            key={i}
            d="M-9 -10L10 0L-9 10Z"
            fill="var(--ink)"
            transform={`translate(${x} ${y}) rotate(${turn})`}
          />
        )
      })}
      {steps.map((s, i) => {
        const [x, y] = spot(i)
        return (
          <g key={i}>
            <rect
              x={x - w / 2}
              y={y - h / 2}
              width={w}
              height={h}
              rx="16"
              fill={paint(i)}
              stroke={ink}
              strokeWidth="3"
            />
            <Lines x={x} y={y} s={s} />
          </g>
        )
      })}
    </Drawing>
  )
}

function Arcs({ words, from, to }: { words: string[]; from: number; to: number[] }) {
  const widths = words.map((w) => Math.max(44, w.length * 12.5 + 24))
  const total = widths.reduce((s, w) => s + w + 10, -10)
  const width = Math.max(560, total + 20)
  let x = (width - total) / 2
  const centers = widths.map((w) => {
    const c = x + w / 2
    x += w + 10
    return c
  })
  return (
    <Drawing
      box={`0 0 ${width} 172`}
      label={words[from] + ' connects to ' + to.map((i) => words[i]).join(' and ')}
    >
      {to.map((i, k) => {
        const a = centers[from],
          b = centers[i]
        const h = 104 - Math.min(92, 28 + Math.abs(a - b) * 0.24)
        return (
          <path
            key={i}
            d={`M${a} 110C${a} ${h - 18},${b} ${h - 18},${b} 104`}
            fill="none"
            stroke={paint(k + 1)}
            strokeWidth="8"
            strokeLinecap="round"
          />
        )
      })}
      {words.map((w, i) => (
        <g key={i}>
          <rect
            x={centers[i] - widths[i] / 2}
            y="108"
            width={widths[i]}
            height="46"
            rx="12"
            fill={i === from ? '#ffcf4a' : to.includes(i) ? paint(to.indexOf(i) + 1) : 'var(--shade)'}
            stroke={i === from || to.includes(i) ? ink : 'var(--line)'}
            strokeWidth="3"
          />
          <text
            x={centers[i]}
            y="138"
            textAnchor="middle"
            className={i === from || to.includes(i) ? '' : 'plain'}
          >
            {w}
          </text>
        </g>
      ))}
    </Drawing>
  )
}

function Stack({ layers, hot }: { layers: string[]; hot: number }) {
  const h = 44
  return (
    <Drawing
      box={`0 0 560 ${layers.length * h + 52}`}
      label={'Layers from top to bottom: ' + layers.join(', ')}
    >
      {layers.map((s, k) => {
        const i = layers.length - 1 - k,
          y = i * h + 8,
          on = hot < 0 || hot === i
        return (
          <g key={i} opacity={on ? 1 : 0.62}>
            <path
              d={`M96 ${y + 16}L136 ${y}H464L424 ${y + 16}Z`}
              fill="#fff"
              stroke={ink}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d={`M96 ${y + 16}H424V${y + 48}H96ZM424 ${y + 16}L464 ${y}V${y + 32}L424 ${y + 48}Z`}
              fill={paint(i)}
              stroke={ink}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <text x="260" y={y + 39} textAnchor="middle">
              {layers[i]}
            </text>
          </g>
        )
      })}
    </Drawing>
  )
}

function Plot({ dots, arrows }: { dots: string[][]; arrows: string[][] }) {
  const at = (i: string) => {
    const d = dots.find((p) => p[0] === i)!
    return [60 + +d[1] * 44, 236 - +d[2] * 21]
  }
  // A name goes above its dot, or to the first other side where no arrow or dot is in its way.
  const name = (i: string): [number, number, 'middle' | 'start' | 'end'] => {
    const [x, y] = at(i),
      long = i.length * 10
    const taken = [
      ...dots.filter((d) => d[0] !== i).map((d) => at(d[0])),
      ...arrows.flatMap(([a, b]) => {
        const [p, q] = [at(a), at(b)]
        return Array.from({ length: 41 }, (_, k) => p.map((v, n) => v + ((q[n] - v) * k) / 40))
      }),
    ]
    const sides = [
      [x, y - 19, 'middle', x - long / 2],
      [x, y + 33, 'middle', x - long / 2],
      [x + 20, y + 6, 'start', x + 20],
      [x - 20, y + 6, 'end', x - 20 - long],
      [x - 10, y - 17, 'end', x - 10 - long],
      [x + 10, y + 30, 'start', x + 10],
    ] as const
    const inTheWay = sides.map(
      ([, v, , left]) =>
        taken.filter(([a, b]) => a > left - 4 && a < left + long + 4 && b > v - 19 && b < v + 7).length +
        (left < 24 || left + long > 536 || v > 246 ? 99 : 0),
    )
    const best = sides[inTheWay.indexOf(Math.min(...inTheWay))]
    return [best[0], best[1], best[2]]
  }
  return (
    <Drawing box="0 0 560 262" label={'A map of ' + dots.map((d) => d[0]).join(', ')}>
      <rect x="22" y="8" width="516" height="244" rx="18" fill="var(--shade)" />
      {[1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M${22 + i * 86} 8v244M22 ${8 + i * 41}h516`}
          stroke="var(--grid)"
          strokeWidth="1.5"
        />
      ))}
      {arrows.map(([a, b], i) => {
        const [x, y] = at(a),
          [u, v] = at(b)
        const d = Math.hypot(u - x, v - y),
          ex = u - ((u - x) / d) * 16,
          ey = v - ((v - y) / d) * 16
        return (
          <g key={i} stroke="var(--ink)" fill="var(--ink)">
            <path d={`M${x} ${y}L${ex} ${ey}`} strokeWidth="3.5" strokeDasharray="7 6" fill="none" />
            <path
              d="M-12 -7L2 0L-12 7Z"
              transform={`translate(${ex} ${ey}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})`}
            />
          </g>
        )
      })}
      {dots.map(([s], i) => {
        const [x, y] = at(s),
          [tx, ty, anchor] = name(s)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="11" fill={paint(i)} stroke={ink} strokeWidth="3" />
            <text x={tx} y={ty} textAnchor={anchor} className="plain">
              {s}
            </text>
          </g>
        )
      })}
    </Drawing>
  )
}

// Five strokes make a bundle, as they would on paper.
function Marks({ n }: { n: number }) {
  return (
    <svg viewBox={`0 0 ${Math.max(1, Math.ceil(n / 5)) * 58} 34`} className="rd-marks" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const x = Math.floor(i / 5) * 58 + 8
        return (
          <path
            key={i}
            d={
              i % 5 === 4
                ? `M${x - 5} 27L${x + 38} 7`
                : `M${x + (i % 5) * 10} 4L${x + (i % 5) * 10 + 1} 30`
            }
            stroke="#2466c9"
            strokeWidth="4"
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}

const faces = {
  user: [UserRound, 'User'],
  model: [Bot, 'Model'],
  other: [Bot, 'Another model'],
  call: [Wrench, 'The model asks for'],
  result: [Box, 'The tool returns'],
  app: [Cog, 'Your program'],
} as const
export function Illustration({ a }: { a: Art }) {
  switch (a.art) {
    case 'vectorFrame':
      return <VectorFrame {...a} />
    case 'retrievalFrame':
      return <RetrievalFrame {...a} />
    case 'nlpFrame':
      return <NlpFrame {...a} />
    case 'rlFrame':
      return <RlFrame {...a} />
    case 'qaFrame':
      return <QaFrame {...a} />
    case 'unixFrame':
      return <UnixFrame {...a} />
    case 'robotFrame':
      return <RobotFrame {...a} />
    case 'pickFrame':
      return <PickFrame {...a} />
    case 'cvFrame':
      return <Frame {...a} />
    case 'nnPlot':
      return <NeuralPlot {...a} />
    case 'journey':
      return <Journey {...a} />
    case 'talk':
      return (
        <div className="rd-talk">
          {a.lines.map(([who, text], i) => {
            const bot = machines.test(who),
              // Everybody keeps one color for the whole conversation.
              seat = [...new Set(a.lines.map((l) => l[0]))].indexOf(who)
            return (
              <div key={i} className={bot ? 'bot' : ''}>
                <span style={{ background: bot ? '#7fe5b4' : paint(seat) }}>
                  {bot ? <Bot /> : <UserRound />}
                </span>
                <p>
                  <small>{who}</small>
                  {text}
                </p>
              </div>
            )
          })}
        </div>
      )
    case 'chips':
      return (
        <div className="rd-chips">
          {a.words.map((w, i) => (
            <span
              key={i}
              className={w === '?' ? 'blank' : a.hot.includes(i) ? 'hot' : ''}
              style={{
                transform: `rotate(${((i * 37) % 9) - 4}deg) translateY(${((i * 23) % 17) - 8}px)`,
                background:
                  w === '?' ? undefined : a.hot.length && !a.hot.includes(i) ? undefined : paint(i),
              }}
            >
              {w}
              {a.hot.length > 0 && a.hot[0] === i && <Search aria-hidden />}
            </span>
          ))}
        </div>
      )
    case 'machine':
      return (
        <div className="rd-machine">
          <div>
            {a.input.map((s, i) => (
              <span key={i} style={{ background: paint(i) }}>
                {s}
              </span>
            ))}
          </div>
          <ArrowRight aria-hidden />
          <strong>
            <i />
            <i />
            {a.name}
          </strong>
          <ArrowRight aria-hidden />
          <div>
            {a.output.map((s, i) => (
              <span key={i} style={{ background: paint(i + 2) }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )
    case 'versus':
      return (
        <div className="rd-versus">
          {a.sides.map((s, i) => (
            <div key={i}>
              <b style={{ background: paint(i ? 2 : 1) }}>{s.head}</b>
              {s.items.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      )
    case 'steps':
      return (
        <ol className="rd-steps">
          {a.steps.map((s, i) => (
            <li key={i}>
              <b style={{ background: paint(i) }}>{i + 1}</b>
              <span>{s}</span>
              {i < a.steps.length - 1 && <ArrowDown aria-hidden />}
            </li>
          ))}
        </ol>
      )
    case 'formula':
      return (
        <div className="rd-formula">
          {a.parts.map(([s, label], i) =>
            label ? (
              <span key={i}>
                <b style={{ background: paint(i) }}>{s}</b>
                <small>{label}</small>
              </span>
            ) : (
              <i key={i}>{s}</i>
            ),
          )}
        </div>
      )
    case 'note':
      return (
        <div className="rd-note">
          <strong>{a.head}</strong>
          {a.rows.map(([s, n], i) => (
            <div key={i}>
              <span>{s}</span>
              {+n <= 20 && <Marks n={+n} />}
              <b>{n}</b>
            </div>
          ))}
        </div>
      )
    case 'shelf':
      return (
        <div className="rd-shelf">
          {a.items.map(([s, n], i) => (
            <div key={i}>
              <div aria-hidden>
                {Array.from({ length: +n }, (_, j) => (
                  <i
                    key={j}
                    style={{
                      background: paint(i * 2 + j),
                      height: 52 + ((i * 13 + j * 29) % 37) + 'px',
                    }}
                  />
                ))}
              </div>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )
    case 'box':
      return (
        <div className="rd-box">
          {a.lines.map((l, i) => (
            <p key={i} className={l.startsWith('>') ? 'typed' : l.startsWith('#') ? 'aside' : ''}>
              {l.replace(/^[>#]\s*/, '')}
            </p>
          ))}
        </div>
      )
    case 'balance':
      return <Balance {...a} />
    case 'loop':
      return <Loop {...a} />
    case 'arcs':
      return <Arcs {...a} />
    case 'stack':
      return <Stack {...a} />
    case 'map':
      return <Plot {...a} />
    case 'lines':
      return <Chart {...a} />
    case 'lanes':
      return <Lanes {...a} />
    case 'code':
      return <Code {...a} />
    case 'waffle':
      return <Waffle {...a} />
    case 'branch':
      return <Branch {...a} />
    case 'ruler':
      return <Ruler {...a} />
    case 'strip':
      return <Strip {...a} />
    case 'venn':
      return <Venn {...a} />
    case 'columns':
      return <Columns {...a} />
    case 'trio':
      return <Trio {...a} />
    case 'cloud':
      return <Cloud {...a} />
    case 'runs':
      return <Runs {...a} />
    case 'links':
      return <Links {...a} />
    case 'gate':
      return <Gates {...a} />
    case 'waves':
      return <Waves {...a} />
    case 'thread':
      return (
        <div className="rd-thread">
          {a.lines.map(([who, text], i) => {
            const [Face, name] = faces[who as keyof typeof faces]
            const raw = who === 'call' || who === 'result'
            return (
              <div key={i} className={who}>
                <Face />
                <p>
                  <small>{name}</small>
                  {raw ? <code>{text}</code> : text}
                </p>
              </div>
            )
          })}
        </div>
      )
    case 'cheat':
      return (
        <div className="rd-cheat">
          <strong>{a.head}</strong>
          <dl>
            {a.rows.map(([name, text]) => (
              <div key={name}>
                <dt>
                  <Coded text={name} />
                </dt>
                <dd>
                  <Coded text={text} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )
    case 'wire':
      return <Wire {...a} />
    case 'term':
      return <Term a={a} />
    case 'folders':
      return <Folders a={a} />
    case 'belt':
      return <Belt a={a} />
    case 'pulse':
      return <Pulse a={a} />
    case 'header':
      return <Header a={a} />
    case 'topo':
      return <Topo a={a} />
    case 'twig':
      return <TwigArt a={a} />
    case 'states':
      return <StatesArt a={a} />
    case 'boxes':
      return <BoxesArt a={a} />
    case 'film':
      return <FilmArt a={a} />
    case 'stage':
      return <StageArt a={a} />
    case 'logs':
      return <Logs a={a} />
    case 'bands':
      return <Bands a={a} />
    case 'racks':
      return <Racks a={a} />
    case 'ring':
      return <Ring a={a} />
    case 'shape':
      return (
        <figure className="shape-art">
          <Shapes scene={a.scene} />
          {a.scene.note && <figcaption>{a.scene.note}</figcaption>}
        </figure>
      )
    case 'past':
      return <PastArt a={a} />
    case 'trays':
      return <TraysArt a={a} />
    case 'sheets':
      return <SheetsArt a={a} />
    case 'vault':
      return <VaultArt a={a} />
    case 'request':
      return <RequestArt a={a} />
    case 'ride':
      return <RideArt a={a} />
    case 'jobs':
      return <JobsArt a={a} />
    case 'trunk':
      return <TrunkArt a={a} />
    case 'fleet':
      return <FleetArt a={a} />
    case 'crate':
      return <CrateArt a={a} />
    case 'mosaic':
      return <MosaicArt a={a} />
    case 'crew':
      return <CrewArt a={a} />
    case 'trolley':
      return <TrolleyArt a={a} />
    case 'die':
      return <DieArt a={a} />
    case 'roof':
      return <RoofArt a={a} />
    case 'tables':
      return <TablesArt a={a} />
    case 'plane':
      return <PlaneArt a={a} />
    case 'knots':
      return <KnotsArt a={a} />
    case 'shifts':
      return <ShiftsArt a={a} />
    case 'ladder':
      return <Slants a={a} />
    case 'buffer':
      return <Buffer a={a} />
    case 'panel':
      return <Panel a={a} />
    case 'atlas':
      return <Atlas a={a} />
    case 'letter':
      return <Letter a={a} />
    case 'nest':
      return <Nest a={a} />
    case 'cascade':
      return <Cascade a={a} />
    case 'bits':
      return <Bits a={a} />
    case 'glimpse':
      return <Glimpse a={a} />
    case 'react':
      return <React a={a} />
    case 'slices':
      return <Slices a={a} />
    case 'hills':
      return <Hills a={a} />
    case 'beats':
      return <Beats a={a} />
    case 'strokes':
      return <Strokes a={a} />
    case 'anatomy':
      return <Anatomy a={a} />
    case 'keys':
      return <Keys a={a} />
    case 'mock':
      return <Screen a={a} />
  }
}
