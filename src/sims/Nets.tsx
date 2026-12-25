import type { ReactNode } from 'react'
import { ArrowLeft, Lock, LockOpen, RotateCw, TriangleAlert } from 'lucide-react'
import { Stage } from './kit'
import { land, spot, cities, world, type City } from '../read/world'
import './net.css'

// Parts that several simulators of Internet Fundamentals share.

// A small browser window with whatever a server sent
export function Browser(p: {
  address: string
  lock?: 'shut' | 'open' | 'broken'
  busy?: boolean
  children?: ReactNode
}) {
  const Face = p.lock === 'broken' ? TriangleAlert : p.lock === 'open' ? LockOpen : Lock
  return (
    <div className={'nt-browser' + (p.busy ? ' busy' : '')}>
      <header>
        <ArrowLeft aria-hidden />
        <RotateCw aria-hidden />
        <span>
          {p.lock && <Face aria-hidden className={p.lock} />}
          <code>{p.address}</code>
        </span>
      </header>
      <div>{p.children}</div>
    </div>
  )
}
export const Trouble = ({ children, more }: { children: ReactNode; more?: ReactNode }) => (
  <p className="nt-trouble">
    <TriangleAlert aria-hidden />
    <b>{children}</b>
    {more && <span>{more}</span>}
  </p>
)

// Messages between two or more places. Time runs down, so a slow message leans more.
export type Mail = {
  from: number
  to: number
  at: number
  till: number
  text?: string
  tone?: 'ask' | 'back' | 'data' | 'lost' | 'late'
}
export function Ladder(p: {
  names: string[]
  mails: Mail[]
  end: number
  h?: number
  label: string
  now?: number
  marks?: { at: number; lane: number; text: string; tone?: string }[]
  children?: (x: (lane: number) => number, y: (t: number) => number) => ReactNode
  live?: boolean
  unit?: string
}) {
  const h = p.h ?? 260,
    edge = 52
  const x = (l: number) => edge + (l * (400 - 2 * edge)) / Math.max(1, p.names.length - 1),
    y = (t: number) => 34 + (t / p.end) * (h - 48)
  const shown = p.now ?? Infinity
  return (
    <Stage h={h} label={p.label} live={p.live}>
      {p.names.map((n, i) => (
        <g key={n}>
          <path className="nt-life" d={`M${x(i)} 26V${h - 6}`} />
          <text x={x(i)} y="16" textAnchor="middle" children={n} />
        </g>
      ))}
      {p.mails
        .filter((m) => m.at <= shown)
        .map((m, i) => {
          const part = Math.min(1, m.till > m.at ? (shown - m.at) / (m.till - m.at) : 1),
            stop = m.tone === 'lost' ? Math.min(0.55, part) : part
          const [x1, y1] = [x(m.from), y(m.at)],
            x2 = x1 + (x(m.to) - x1) * stop,
            y2 = y1 + (y(m.till) - y1) * stop
          const mid = [(x1 + x(m.to)) / 2, (y1 + y(m.till)) / 2]
          const lean = (Math.atan2(y(m.till) - y1, Math.abs(x(m.to) - x1)) * 180) / Math.PI
          return (
            <g key={i} className={'nt-mail ' + (m.tone ?? 'ask')}>
              <path d={`M${x1} ${y1}L${x2} ${y2}`} />
              {m.tone === 'lost' && stop >= 0.55 ? (
                <path className="x" d={`M${x2 - 6} ${y2 - 6}l12 12m0-12l-12 12`} />
              ) : (
                <circle cx={x2} cy={y2} r="4" />
              )}
              {m.text && (
                <text
                  className="small halo"
                  textAnchor="middle"
                  transform={`translate(${mid[0]} ${mid[1] - 5}) rotate(${m.to > m.from ? lean : -lean})`}
                  children={m.text}
                />
              )}
            </g>
          )
        })}
      {p.marks?.map((m, i) => (
        <g key={i} className={'nt-mark ' + (m.tone ?? '')}>
          <path d={`M${x(m.lane) - 7} ${y(m.at)}h14`} />
          <text
            className="small halo"
            x={x(m.lane) + (m.lane ? -11 : 11)}
            y={y(m.at) + 4}
            textAnchor={m.lane ? 'end' : 'start'}
            children={m.text}
          />
        </g>
      ))}
      {p.children?.(x, y)}
    </Stage>
  )
}

// The world with whatever happens on it. The map is 640 wide.
export const place = (c: City) => spot(cities[c][0], cities[c][1])
export const Dots = () => (
  <g className="nt-land">
    {land.map(([x, y]) => (
      <circle key={x + '-' + y} cx={x} cy={y} r="2.5" />
    ))}
  </g>
)
export function World(p: { label: string; children: ReactNode; live?: boolean }) {
  return (
    <div className="nt-world">
      <svg viewBox={`0 0 ${world.w} ${world.h}`} role={p.live ? 'group' : 'img'} aria-label={p.label}>
        <Dots />
        {p.children}
      </svg>
    </div>
  )
}
export function curve(a: [number, number], b: [number, number], high = 0.22) {
  const south = a[1] > 160 && b[1] > 160 ? 1 : -1,
    lift = south * high * Math.hypot(b[0] - a[0], b[1] - a[1])
  return `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + lift} ${b[0]} ${b[1]}`
}
export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
