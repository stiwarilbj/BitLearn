import {
  Camera,
  Cloud,
  Factory,
  House,
  Laptop,
  Monitor,
  Printer,
  RadioTower,
  Router,
  Server,
  ShieldHalf,
  Smartphone,
  Store,
  TreePine,
  UserRound,
  Globe,
  Database,
  Building2,
  ArrowLeftRight,
  Scale,
  Lamp,
  Speaker,
  Tablet,
  Tv,
  Watch,
  Telescope,
  ScrollText,
  HardDrive,
  Crown,
  Hammer,
  Search,
  Zap,
  Satellite,
  Inbox,
  Lock,
  Clock4,
  Archive,
  Package,
  Mountain,
  type LucideIcon,
} from 'lucide-react'
import type { Art } from './model'
import './topo.css'

// Drawings for Networking: signals, headers, plans, slanted messages, buffers and switch panels.
type Of<K extends string> = { a: Extract<Art, { art: K }> }

export const gear: Record<string, LucideIcon> = {
  router: Router,
  switch: ArrowLeftRight,
  laptop: Laptop,
  screen: Monitor,
  phone: Smartphone,
  server: Server,
  database: Database,
  cloud: Cloud,
  net: Globe,
  printer: Printer,
  camera: Camera,
  tower: RadioTower,
  home: House,
  shop: Store,
  office: Building2,
  factory: Factory,
  person: UserRound,
  tree: TreePine,
  firewall: ShieldHalf,
  balancer: Scale,
  lamp: Lamp,
  speaker: Speaker,
  tablet: Tablet,
  tv: Tv,
  watch: Watch,
  dome: Telescope,
  log: ScrollText,
  disk: HardDrive,
  boss: Crown,
  worker: Hammer,
  index: Search,
  cache: Zap,
  satellite: Satellite,
  queue: Inbox,
  lock: Lock,
  clock: Clock4,
  chunks: Archive,
  mountain: Mountain,
  telescope: Telescope,
  crown: Crown,
  shield: ShieldHalf,
  user: UserRound,
  box: Package,
}

// Noise that looks random and is the same every time
export const shake = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return 2 * (x - Math.floor(x)) - 1
}
export function Pulse({ a }: Of<'pulse'>) {
  const [w, h, n] = [Math.max(360, a.levels.length * 46), 130, a.levels.length],
    step = w / n,
    y = (v: number) => 18 + (1 - v) * 76
  let now = a.levels[0] / a.top
  const line: string[] = []
  const read: number[] = []
  for (let i = 0; i <= n * 24; i++) {
    const bit = Math.min(n - 1, Math.floor(i / 24)),
      aim = a.levels[bit] / a.top
    now += (aim - now) * (a.soft ? 1 - a.soft : 1)
    const v = now + a.noise * shake(i)
    line.push((i * step) / 24 + ' ' + y(v))
    if (i % 24 === 14) read.push(v)
  }
  const near = (v: number) => Math.max(0, Math.min(a.top, Math.round(v * a.top)))
  return (
    <svg className="rd-pulse" viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {a.levels.map((_, i) => i > 0 && <path key={i} className="tick" d={`M${i * step} 8V104`} />)}
      {a.cut &&
        Array.from({ length: a.top }, (_, i) => (
          <path key={i} className="cut" d={`M0 ${y((i + 0.5) / a.top)}H${w}`} />
        ))}
      <path className="line" d={'M' + line.join('L')} />
      {a.levels.map((want, i) => {
        const got = near(read[i])
        return (
          <g key={i} className={got === want ? undefined : 'wrong'}>
            <circle cx={((i * 24 + 14) * step) / 24} cy={y(read[i])} r="5" />
            <text x={(i + 0.5) * step} y="124">
              {a.top === 3 ? got.toString(2).padStart(2, '0') : got}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function Header({ a }: Of<'header'>) {
  return (
    <div
      className={a.per ? 'rd-header rows' : 'rd-header'}
      style={a.per ? { gridTemplateColumns: `repeat(${a.per}, minmax(0, 1fr))` } : undefined}
    >
      {a.fields.map((f, i) => (
        <div
          key={i}
          className={f.hot ? 'hot' : undefined}
          data-tone={i % 6}
          style={
            a.per ? { gridColumn: `span ${Math.min(f.size, a.per)}` } : { flexGrow: f.size ** 0.45 }
          }
        >
          <b>{f.name}</b>
          <span>
            {f.size.toLocaleString('en-US')}
            {a.per ? ' bit' : ' B'}
          </span>
        </div>
      ))}
    </div>
  )
}

export function Topo({ a }: Of<'topo'>) {
  const cols = a.wide + 1,
    rows = a.high + 1,
    at = (p: { x: number; y: number }) => [(100 * (p.x + 0.5)) / cols, (100 * (p.y + 0.42)) / rows]
  return (
    <div className="rd-topo" style={{ maxWidth: cols * 150, height: rows * 104 }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {a.ways.map((w, i) => {
          const [x, y] = at(a.spots[w.from]),
            [x2, y2] = at(a.spots[w.to])
          return <path key={i} className={w.how || undefined} d={`M${x} ${y}L${x2} ${y2}`} />
        })}
      </svg>
      {a.ways.map((w, i) => {
        const [x, y] = at(a.spots[w.from]),
          [x2, y2] = at(a.spots[w.to]),
          turn = (Math.atan2((y2 - y) * rows * 104, (x2 - x) * cols * 130) * 180) / Math.PI
        return (
          (w.say || w.arrow || w.how === 'cut') && (
            <span
              key={i}
              className={'way ' + w.how + (w.say ? '' : ' bare')}
              style={{ left: (x + x2) / 2 + '%', top: (y + y2) / 2 + '%' }}
            >
              {w.arrow && <i style={{ transform: `rotate(${turn}deg)` }}>➔</i>}
              {w.how === 'cut' && !w.say ? '✕' : w.say}
            </span>
          )
        )
      })}
      {a.spots.map((p, i) => {
        const Icon = gear[p.kind] ?? Server,
          [x, y] = at(p)
        return (
          <div
            key={i}
            className={'spot is-' + p.kind + (p.lit ? ' lit' : '')}
            style={{ left: x + '%', top: y + '%' }}
          >
            <i>
              <Icon aria-hidden />
            </i>
            {p.name && <b>{p.name}</b>}
            {p.under && <code>{p.under}</code>}
          </div>
        )
      })}
    </div>
  )
}

export function Slants({ a }: Of<'ladder'>) {
  const h = Math.min(420, Math.max(210, 60 + a.mails.length * 34)),
    edge = 66,
    x = (l: number) => edge + (l * (420 - 2 * edge)) / Math.max(1, a.names.length - 1),
    y = (t: number) => 38 + (t / a.end) * (h - 56)
  return (
    <svg className="rd-slants" viewBox={`0 0 420 ${h}`} aria-hidden>
      {a.names.map((n, i) => (
        <g key={n}>
          <path className="life" d={`M${x(i)} 26V${h - 6}`} />
          <text x={x(i)} y="17">
            {n}
          </text>
        </g>
      ))}
      {a.mails.map((m, i) => {
        const [x1, y1] = [x(m.from), y(m.at)],
          part = m.lost ? 0.55 : 1,
          x2 = x1 + (x(m.to) - x1) * part,
          y2 = y1 + (y(m.till) - y1) * part,
          lean = (Math.atan2(y(m.till) - y1, x(m.to) - x1) * 180) / Math.PI,
          mid = [(x1 + x(m.to)) / 2, (y1 + y(m.till)) / 2]
        return (
          <g key={i} className={(m.lost ? 'lost ' : '') + (m.hot ? 'hot' : '')}>
            <path d={`M${x1} ${y1}L${x2} ${y2}`} />
            {m.lost ? (
              <path className="x" d={`M${x2 - 6} ${y2 - 6}l12 12m0 -12l-12 12`} />
            ) : (
              <path
                className="tip"
                d="M-11 -6L0 0L-11 6"
                transform={`translate(${x2} ${y2}) rotate(${lean})`}
              />
            )}
            {m.text && (
              <text
                x={m.lost ? (x1 + mid[0]) / 2 : mid[0]}
                y={(m.lost ? (y1 + mid[1]) / 2 : mid[1]) - 6}
                transform={`rotate(${Math.abs(lean) > 90 ? lean + 180 : lean} ${m.lost ? (x1 + mid[0]) / 2 : mid[0]} ${m.lost ? (y1 + mid[1]) / 2 : mid[1]})`}
              >
                {m.text}
              </text>
            )}
          </g>
        )
      })}
      {a.marks.map(([lane, t, text], i) => (
        <g key={i} className="mark">
          <circle cx={x(+lane)} cy={y(+t)} r="6" />
          <text
            x={x(+lane) + (+lane ? 11 : -11)}
            y={y(+t) + 4}
            style={{ textAnchor: +lane ? 'start' : 'end' }}
          >
            {text}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function Buffer({ a }: Of<'buffer'>) {
  const kinds = a.key.length
    ? a.key.map((k) => k[0])
    : [...new Set(a.rows.flatMap((r) => [...r.cells.replaceAll('-', '')]))]
  return (
    <div className="rd-buffer">
      {a.rows.map((r) => (
        <div key={r.name}>
          <span>{r.name}</span>
          <p>
            {[...r.cells].map((c, i) => (
              <i key={i} className={c === '-' ? 'free' : undefined} data-tone={kinds.indexOf(c)} />
            ))}
          </p>
          {r.say && <b>{r.say}</b>}
        </div>
      ))}
      {!!a.key.length && (
        <footer>
          {a.key.map(([, name], i) => (
            <span key={i}>
              <i data-tone={i} />
              {name}
            </span>
          ))}
        </footer>
      )}
    </div>
  )
}

export function Panel({ a }: Of<'panel'>) {
  return (
    <div className="rd-panel">
      <div className="face">
        <b>{a.name}</b>
        <div>
          {a.ports.map(([name, group], i) => (
            <figure key={i} className={name === '-' ? 'free' : undefined}>
              <i data-tone={group === '*' ? 'all' : group}>
                <u />
              </i>
              <figcaption>{name === '-' ? i + 1 : name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      {!!a.key.length && (
        <footer>
          {a.key.map((name, i) => (
            <span key={name}>
              <i data-tone={i} />
              {name}
            </span>
          ))}
        </footer>
      )}
    </div>
  )
}
