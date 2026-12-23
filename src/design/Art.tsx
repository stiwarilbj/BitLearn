import {
  Link,
  Newspaper,
  MessagesSquare,
  Clapperboard,
  Ticket,
  Bell,
  Car,
  ChartNoAxesCombined,
  ArrowRight,
  Globe,
  Timer,
  Users,
  Database,
  Server,
  Waypoints,
  ShieldCheck,
  ClipboardList,
  Check,
  CircleAlert,
  Zap,
  ArrowDown,
  Layers,
  Boxes,
} from 'lucide-react'
import { compute, fmt, setting, type Meter } from './model'
import './design.css'
const icons = [Link, Newspaper, MessagesSquare, Clapperboard, Ticket, Bell, Car, ChartNoAxesCombined]
const colors = ['#ffe081', '#77e5bd', '#97c6ff', '#ffae99', '#c5adff']
export function DesignArt({ unit, step = 0 }: { unit: number; step?: number }) {
  const Icon = icons[unit],
    Badge = [ClipboardList, Timer, Database, Server, Waypoints, ShieldCheck, Zap, Check][step]
  return (
    <svg
      className="art lm-art"
      aria-hidden
      viewBox="0 0 108 84"
      stroke="#121418"
      strokeWidth={3.7}
      strokeLinejoin="round"
    >
      <path d="M46 14H79Q90 14 90 26V52" strokeDasharray="5 5" fill="none" />
      <rect x="9" y="10" width="60" height="56" rx="14" fill={colors[(unit + step) % 5]} />
      <Icon x={21} y={20} width={36} height={36} color="#121418" strokeWidth={2.4} />
      <circle cx="77" cy="55" r="21" fill={colors[(unit + step + 2) % 5]} />
      <Badge x={65} y={43} width={24} height={24} color="#121418" strokeWidth={2.6} />
    </svg>
  )
}
function iconFor(label: string, i: number, unit: number) {
  if (/time|minute|deadline|expiry|delay|lease|interval|age\b|window/i.test(label)) return Timer
  if (/data|store|index|commit|log\b|write|cache|spool|shard/i.test(label)) return Database
  if (/reader|user|people|fan|recipient|group|follower|author|rider/i.test(label)) return Users
  if (/web|browser|edge|region|route|gateway/i.test(label)) return Globe
  if (/check|authoriz|verify|block|gate|valid|policy|reserve/i.test(label)) return ShieldCheck
  return [icons[unit], Layers, Boxes][i]
}
export function Route({
  labels,
  unit,
  route,
  ordered,
  details,
}: {
  labels: string[]
  unit: number
  route: string
  ordered: boolean
  details?: string[]
}) {
  return (
    <div className="sd-board">
      <div className="sd-name">
        <span>{route}</span>
        <span>{ordered ? 'Request trace' : 'Design notes'}</span>
      </div>
      <div className="sd-route">
        {labels.map((label, i) => {
          const Icon = iconFor(label, i, unit)
          return (
            <div key={label}>
              <span style={{ background: colors[(i + unit) % 5] }}>
                <Icon size={32} />
              </span>
              <b>{label}</b>
              {details && <small>{details[i]}</small>}
              {ordered && i < 2 && <ArrowRight className="sd-arrow" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
export function Capacity({ f, change }: { f: Meter; change?: (x: number) => void }) {
  const { m, x, value, graded, target, ok } = f
  const values = Array.from({ length: 10 }, (_, i) => compute(m, i + 1))
  const peak = Math.max(...values, 1)
  const part = (v: number) => (v / peak) * 100 + '%'
  const Icon = ok ? Check : CircleAlert
  return (
    <div className="sd-chart">
      <div className="sd-name">
        <span>{m[5]}</span>
        <span>{graded ? 'Capacity test' : 'Worked example'}</span>
      </div>
      <div className="sd-value">
        <strong>{fmt(value)}</strong>
        {graded ? (
          <span data-pass={ok}>
            <Icon size={18} /> Limit {fmt(target)}
          </span>
        ) : (
          <span data-pass>
            <ArrowDown size={17} /> {m[4]} · {setting(m, x)}
          </span>
        )}
      </div>
      <div className="sd-plot">
        {graded && <i style={{ bottom: part(target) }} />}
        {values.map((v, i) => {
          const content = (
            <>
              <b style={{ height: part(v) }} />
              <small>{setting(m, i + 1)}</small>
            </>
          )
          const title = setting(m, i + 1) + ' → ' + fmt(v) + ' ' + m[5]
          return graded && change ? (
            <button
              key={i}
              onClick={() => change(i + 1)}
              aria-label={title}
              aria-pressed={i + 1 === x}
              title={title}
            >
              {content}
            </button>
          ) : (
            <div key={i} data-lit={i + 1 === x} title={title}>
              {content}
            </div>
          )
        })}
      </div>
    </div>
  )
}
