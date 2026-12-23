import {
  Package,
  CalendarCheck,
  Plane,
  Files,
  ShieldCheck,
  Receipt,
  Users,
  ChartNoAxesCombined,
  ArrowRight,
  Bot,
  CircleCheck,
  CircleAlert,
  FileText,
  Clock,
  Search,
  PenLine,
  Check,
  Ban,
  BadgeCheck,
} from 'lucide-react'
import { cards } from './course'
import { engines, type Result, type Tile } from './engines'
import './agents.css'
export const icons = [
  Package,
  CalendarCheck,
  Plane,
  Files,
  ShieldCheck,
  Receipt,
  Users,
  ChartNoAxesCombined,
]
export const tones = ['#ffdc77', '#99ceff', '#89e7bc', '#ffa999', '#cdb5ff', '#e0e3e9']
export function AgentIcon({ unit, step = 0 }: { unit: number; step?: number }) {
  const Icon = icons[unit]
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#151520"
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform={step % 2 ? 'rotate(-7 42 40)' : 'rotate(6 42 40)'}>
        <path d="M37 12V24" />
        <circle cx="37" cy="11" r="6" fill={tones[step % 5]} />
        <rect x="7" y="22" width="64" height="48" rx="17" fill={tones[(step + 2) % 5]} />
        <rect x="15" y="30" width="47" height="29" rx="12" fill="white" />
        <path d="M27 40v6M48 40v6M35 49q3 3 6 0" fill="none" />
      </g>
      <rect x="56" y="34" width="43" height="42" rx="11" fill={tones[(unit + step) % 5]} />
      <Icon x={64} y={41} width={27} height={27} color="#151520" strokeWidth={2.5} />
    </svg>
  )
}
export function Flow({ index }: { index: number }) {
  const unit = Math.floor(index / 8),
    [, , , points, exercise] = cards[index]
  const sequence = exercise === 'r',
    Icon = icons[unit]
  return (
    <div className="ai-scene">
      <div className="ai-head">
        <AgentIcon unit={unit} step={index % 8} />
        {engines[unit].name} <small>{sequence ? 'Sequence' : 'Quick reference'}</small>
      </div>
      <div className="ai-flow">
        {points.split('|').map((p, i) => {
          const [key, value] = p.split('='),
            Glyph = [Bot, Icon, BadgeCheck][i]
          return (
            <div className="ai-node" key={p}>
              <span style={{ background: tones[[1, 0, 2][i]] }}>
                <Glyph size={26} />
              </span>
              <b>{key}</b>
              {value}
              {sequence && i < 2 && <ArrowRight className="ai-arrow" size={19} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
export function metrics({ values: v }: Result, unit: number) {
  return [
    [
      ['Calls', v.calls],
      ['Credits', v.credits],
      ['Repeats', v.repeats],
      ['Verified', v.verified ? 'Yes' : 'No'],
    ],
    [
      ['Start', v.start + ':00'],
      ['Minutes', v.minutes],
      ['Sent', v.checked ? 'Yes' : 'No'],
    ],
    [
      ['Elapsed', v.minutes + ' min'],
      ['Work', v.work + ' min'],
      ['Slots', v.slots],
      ['Policy', v.fresh ? 'Current' : 'Stale'],
    ],
    [
      ['Used', v.tokens + '/100'],
      ['Spare', v.spare],
      ['Facts', v.facts + '/2'],
      ['Reserve', v.reserve],
    ],
    [
      ['Request', '$' + v.amount],
      ['Scope', v.scope ? 'Pay' : 'Draft'],
      ['Paid', '$' + v.paid],
    ],
    [
      ['Calls', v.attempts],
      ['Elapsed', v.seconds + ' s'],
      ['Charged', '$' + v.cost],
      ['Receipt', v.receipt ? 'Yes' : 'No'],
    ],
    [
      ['Votes', v.votes],
      ['Yes', v.yes],
      ['Yes sources', v.sources],
      ['Credits', v.cost],
    ],
    [
      ['Precision', v.correct + v.wrong ? v.precision + '%' : 'n/a'],
      ['Recall', v.recall + '%'],
      ['Errors', v.wrong],
      ['Review', v.review],
    ],
  ][unit]
}
function Strip({ tiles, unit }: { tiles: Tile[]; unit: number }) {
  return (
    <div className="ai-strip">
      {tiles.map(([name, value, state = 0], i) => {
        const Icon =
          unit === 4
            ? [PenLine, ShieldCheck, BadgeCheck, Receipt][i]
            : state === 3
              ? CircleAlert
              : state === 2
                ? CircleCheck
                : name === 'Lookup'
                  ? Search
                  : unit === 6
                    ? FileText
                    : Clock
        return (
          <div key={i} style={{ background: tones[state] }}>
            <Icon size={18} />
            <strong>{name}</strong>
            {value}
          </div>
        )
      })}
    </div>
  )
}
function Scene({ unit, result: { tiles, values: v } }: { unit: number; result: Result }) {
  if (unit === 1)
    return (
      <>
        <div className="ai-hours">
          {['09:00', '10:00 · busy', '11:00', '12:00'].map((s, i) => (
            <div key={s} style={{ background: tones[i === 1 ? 3 : i === 3 ? 5 : 2] }}>
              {s}
              {v.start === 9 + i && <span style={{ width: (v.minutes / 60) * 100 + '%' }} />}
            </div>
          ))}
        </div>
        <Strip tiles={tiles} unit={unit} />
      </>
    )
  if (unit === 2)
    return (
      <div className="ai-gantt">
        {tiles.map(([job, span, state], i) => {
          const [a, b] = span.split(' ')[0].split('–').map(Number)
          return (
            <div key={job}>
              <b>{job}</b>
              <div>
                <i
                  style={{
                    left: ((a || 0) / 14) * 100 + '%',
                    width: ((b ? b - a : 0) / 14) * 100 + '%',
                    background: tones[i === 3 ? 4 : (state ?? 0)],
                  }}
                />
              </div>
              <span>{span}</span>
            </div>
          )
        })}
        <small>One division per minute. Matching colors share a worker.</small>
      </div>
    )
  if (unit === 3)
    return (
      <>
        <div className="ai-budget">
          {tiles.map(([label, n, state], i) => (
            <span
              key={label}
              style={{
                width: ((parseInt(n) || 0) / 150) * 100 + '%',
                background: tones[[1, 2, 4, 3, 3, 0][i]],
              }}
            >
              {state === 5 ? '' : parseInt(n)}
            </span>
          ))}
          <b>100</b>
        </div>
        <div className="ai-legend">
          {tiles.map(([label, n], i) => (
            <span key={label}>
              <i style={{ background: tones[[1, 2, 4, 3, 3, 0][i]] }} />
              {label} · {n === 'Out' ? 'out' : parseInt(n)}
            </span>
          ))}
        </div>
      </>
    )
  if (unit === 5)
    return (
      <>
        <div className="ai-time">
          {Array.from({ length: v.seconds }, (_, i) => {
            const tile = tiles.find((t) => t[0] === 'At ' + (i + 1) + ' s')
            return (
              <div key={i} style={{ background: tones[tile?.[2] ?? 5] }}>
                {!tile ? (
                  <Clock size={16} />
                ) : tile[1] === 'No write' ? (
                  <Ban size={16} />
                ) : tile[1] === 'Reuse ID' ? (
                  <Check size={16} />
                ) : (
                  <Receipt size={16} />
                )}
                {i + 1}s
              </div>
            )
          })}
        </div>
        <Strip tiles={tiles} unit={unit} />
      </>
    )
  if (unit === 7)
    return (
      <>
        <div className="ai-matrix">
          {tiles.map(([label, value, state]) => (
            <div key={label} style={{ background: tones[state ?? 0] }}>
              <b>{label}</b>
              {value}
            </div>
          ))}
        </div>
        <small>
          Green = correct closure · Coral = wrong closure · Gold = eligible but deferred · Blue = correct
          referral
        </small>
      </>
    )
  if (unit === 6)
    return (
      <>
        <div className="ai-vote">
          {tiles.slice(0, 3).map(([person, text, state]) => (
            <div key={person}>
              <span style={{ background: tones[state ?? 0] }}>
                {text === 'Idle' ? '–' : text.slice(0, 1)}
              </span>
              <b>{person}</b>
              {text.split(' · ').at(-1)}
            </div>
          ))}
        </div>
        <svg viewBox="0 0 300 22" width="100%" aria-hidden>
          <path
            d="M50 1 Q50 11 150 20 L150 1 M250 1 Q250 11 150 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
        </svg>
        <b className="ai-out">
          {['Majority', 'Two sources', 'Veto'][v.rule]} → {tiles[3][1]}
        </b>
      </>
    )
  return <Strip tiles={tiles} unit={unit} />
}
export function Visual({ unit, result, old }: { unit: number; result: Result; old?: Result }) {
  const Icon = icons[unit]
  const before = old && metrics(old, unit)
  return (
    <div className="ai-scene">
      <div className="ai-head">
        <Icon />
        {engines[unit].name}
        <small>{old ? 'Pinned → current' : 'Model output'}</small>
      </div>
      <Scene result={result} unit={unit} />
      <div className="ai-stats" aria-live="polite">
        {metrics(result, unit).map(([label, value], i) => (
          <div key={label}>
            {label}
            <b>
              {before && <small>{before[i][1]} → </small>}
              {value}
            </b>
          </div>
        ))}
      </div>
    </div>
  )
}
