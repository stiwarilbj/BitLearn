import {
  Database,
  KeyRound,
  Filter,
  GitMerge,
  ChartColumn,
  Layers,
  Network,
  Gauge,
  LockKeyhole,
  History,
  Globe,
  ArrowRight,
  Table2,
  FolderSearch,
  Check,
  X,
} from 'lucide-react'
import { cards } from './cards'
import { engines, type Trace, type Frame } from './engines'
import './db.css'

const icons = [
  KeyRound,
  Filter,
  GitMerge,
  ChartColumn,
  Layers,
  Network,
  Gauge,
  LockKeyhole,
  History,
  Globe,
]
const tones = ['#ffda75', '#91ceff', '#78e2bb', '#ffae92', '#c7b5ff', '#e3e6ec']
export function DbIcon({ unit, step = 0 }: { unit: number; step?: number }) {
  const Icon = icons[unit]
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#141622"
      strokeWidth={3.4}
      strokeLinejoin="round"
    >
      {[2, 1, 0].map((i) => (
        <g key={i} transform={'translate(0 ' + i * 17 + ')'}>
          <path d="M10 17v15a30 11 0 0 0 60 0V17" fill={tones[(unit + step + i + 1) % 5]} />
          <ellipse cx="40" cy="17" rx="30" ry="11" fill={tones[(unit + step + i + 1) % 5]} />
          <path d="M19 30l1 1m7 1 1 1" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="76" cy="52" r="23" fill={tones[(unit + step) % 5]} />
      <Icon x={62} y={38} width={28} height={28} color="#141622" strokeWidth={2.5} />
    </svg>
  )
}
export function DbFlow({ index }: { index: number }) {
  const [, , , points, opening] = cards[index],
    unit = Math.floor(index / 8)
  return (
    <div className="db-plate db-flow">
      <div className="db-label">
        <DbIcon unit={unit} step={index % 8} />
        {engines[unit].name}
        <small>{opening === 'r' ? 'In order' : 'Quick reference'}</small>
      </div>
      <div className="db-cards">
        {points.split('|').map((item, j) => {
          const [title, meaning] = item.split('='),
            Icon = [Table2, icons[unit], FolderSearch][j]
          return (
            <div key={title}>
              <span style={{ background: tones[[1, 0, 2][j]] }}>
                <Icon size={24} />
                {title}
              </span>
              {meaning}
              {opening === 'r' && j !== 2 && <ArrowRight className="db-next" size={18} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Markers({ labels, colors }: { labels: string[]; colors: number[] }) {
  return (
    <div className="db-track">
      {labels.map((label, i) => (
        <span key={i} style={{ background: tones[colors[i]] }}>
          {label}
        </span>
      ))}
    </div>
  )
}
function Bars({ entries }: { entries: [string, number][] }) {
  const max = Math.max(1, ...entries.map(([, n]) => n))
  return (
    <div className="db-bars">
      {entries.map(([label, n], i) => (
        <div key={label}>
          <b>{label}</b>
          <div>
            <span style={{ width: (n / max) * 100 + '%', background: tones[[1, 4, 0, 2][i % 4]] }} />
          </div>
          <b>{n}</b>
        </div>
      ))}
    </div>
  )
}
function MapJoin({ first }: { first: Frame }) {
  const rows = first.rows
  return (
    <svg
      className="db-pairs"
      viewBox="0 0 460 144"
      role="img"
      aria-label="Each line connects one customer to a matching receipt"
    >
      {rows.map(([name, , links], j) => {
        const y = ((j + 0.5) * 144) / rows.length
        return (
          <g key={j}>
            {Array.from(
              { length: 6 },
              (_, n) =>
                String(links).includes(String(101 + n)) && (
                  <path
                    key={n}
                    d={`M126 ${y} C215 ${y},245 ${12 + 24 * n},334 ${12 + 24 * n}`}
                    fill="none"
                    stroke={['#2185c3', '#cc7b00', '#139763', '#a180fa'][j]}
                    strokeWidth="2.8"
                  />
                ),
            )}
            <rect
              x="16"
              y={y - 14}
              width="110"
              height="28"
              rx="9"
              fill={tones[(j + 1) % 5]}
              stroke="#212131"
              strokeWidth="1.6"
            />
            <text x="71" y={y + 5}>
              {name}
            </text>
          </g>
        )
      })}
      {Array.from({ length: 6 }, (_, j) => (
        <g key={j}>
          <rect
            x="334"
            y={2 + j * 24}
            width="110"
            height="20"
            rx="6"
            stroke="#15151a"
            fill={tones[rows.some((r) => String(r[2]).includes(String(j + 101))) ? 2 : 5]}
          />
          <text x="389" y={17 + 24 * j}>
            #{j + 101}
          </text>
        </g>
      ))}
    </svg>
  )
}
function BufferTimeline({ trace }: { trace: Trace }) {
  const rows = trace.frames.at(-1)!.rows
  return (
    <div className="db-time" aria-label="Replacement order after each request, oldest page first">
      <div>
        {[
          'Read or hit',
          ...Array.from({ length: trace.values.slots }, (_, j) => (j ? 'Next' : 'Oldest')),
          'Evicted',
        ].map((v, i) => (
          <b key={i}>{v}</b>
        ))}
      </div>
      {rows.map(([page, result, pool, out], j) => {
        const order = String(pool).split('  ')
        return (
          <div key={j}>
            <span style={{ background: tones[result === 'Hit' ? 2 : 0] }}>
              {page} · {result}
            </span>
            {Array.from({ length: trace.values.slots }, (_, k) => (
              <span
                key={k}
                style={{ background: tones[!order[k] ? 5 : order[k].startsWith(String(page)) ? 1 : 4] }}
              >
                {order[k] ?? '–'}
              </span>
            ))}
            <span style={{ background: tones[out === '–' ? 5 : 3] }}>{out}</span>
          </div>
        )
      })}
    </div>
  )
}
function CheckoutTimeline({ last, lost }: { last: Frame; lost: number }) {
  return (
    <div className="db-time" aria-label="Checkout timeline from left to right">
      <div>
        <b>Step</b>
        <b>Buyer A</b>
        <b>Buyer B</b>
        <b>Stock</b>
      </div>
      {last.rows.map(([event, a, b, stock], j) => (
        <div key={j}>
          <b>{String(event).slice(0, -2)}</b>
          <span style={{ background: tones[a === '–' ? 5 : 1] }}>{a}</span>
          <span style={{ background: tones[b === '–' ? 5 : b === 'Conflict' ? 3 : 0] }}>{b}</span>
          <span style={{ background: tones[lost && j === last.rows.length - 1 ? 3 : 2] }}>{stock}</span>
        </div>
      ))}
    </div>
  )
}
function Diagram({ unit, trace }: { unit: number; trace: Trace }) {
  const { frames, values: v, bars } = trace,
    last = frames.at(-1)!
  switch (unit) {
    case 0:
      return (
        <div className="db-track">
          {frames[1].rows.map((r, j) => (
            <span key={j} style={{ background: tones[frames[1].paint[j][0]] }}>
              {r[2] === 'Pass' ? <Check size={17} /> : <X size={17} />}
              {r[0]}
            </span>
          ))}
        </div>
      )
    case 1:
      return (
        <div className="db-funnel">
          {['Receipts', 'Filter', 'Return'].map((label, i) => (
            <div key={label}>
              <b>{label}</b>
              {frames[0].rows.map((r, j) => {
                const keep =
                  i === 0 ||
                  (i === 1 && frames[0].paint[j][0] === 2) ||
                  (i === 2 && last.rows.some((row) => row[0] === r[0]))
                return (
                  <span key={j} style={{ background: tones[keep ? [1, 0, 2][i] : 5] }}>
                    {keep ? r[0] : '·'}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      )
    case 2:
      return <MapJoin first={frames[0]} />
    case 3:
      return (
        <Bars
          entries={last.rows.map((r) => [
            String(r[0]) + (r.length === 3 ? ' · ' + r[1] : ''),
            Number(r.at(-1)),
          ])}
        />
      )
    case 4:
      return <BufferTimeline trace={trace} />
    case 5:
      return (
        <div className="db-tree">
          <b>
            <Network size={18} />
            Root · {v.warm ? 'cached' : 'disk'}
          </b>
          <div>
            {last.rows.map(([leaf, ...cells], j) => (
              <div key={leaf} className={last.paint[j][0] === 1 ? 'db-visited' : ''}>
                <small>
                  {leaf}
                  {last.paint[j][0] === 1 && ' ✓'}
                </small>
                <div>
                  {cells.map((x, k) => (
                    <span key={k} style={{ background: tones[last.paint[j][k + 1]] }}>
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    case 6:
      return <Bars entries={bars!} />
    case 7:
      return <CheckoutTimeline last={last} lost={v.lost} />
    case 8:
      return (
        <Markers
          labels={last.rows.map(([n, t, op, state]) => n + ' · ' + t + ' ' + op + ' · ' + state)}
          colors={last.paint.map((p) => p[0])}
        />
      )
    default:
      return (
        <>
          <div className="db-track">
            {last.rows.map(([site, pos, , status], j) => (
              <span key={site} style={{ background: tones[last.paint[j][0]] }}>
                {site} · {pos}
                <br />
                {status}
              </span>
            ))}
          </div>
          <Bars entries={bars!} />
        </>
      )
  }
}
export function GridView({ frame }: { frame: Frame }) {
  return (
    <div className="db-grid">
      <b>{frame.title}</b>
      <div className="db-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {frame.cols.map((name) => (
                <th key={name}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {frame.rows.map((r, j) => (
              <tr key={j}>
                {r.map((c, k) => {
                  const row = frame.paint[j],
                    tone = row?.length === 1 ? row[0] : row?.[k]
                  return (
                    <td
                      key={k}
                      style={
                        tone !== undefined && tone !== 5
                          ? { background: tones[tone], color: '#161622' }
                          : undefined
                      }
                    >
                      {c}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {!frame.rows.length && <small>Empty result · 0 rows</small>}
      </div>
    </div>
  )
}
export function Visual({ unit, trace, old }: { unit: number; trace: Trace; old?: Trace }) {
  const Icon = icons[unit] ?? Database
  return (
    <div className="db-plate">
      <div className="db-label">
        <Icon />
        {engines[unit].name}
        <small>{old ? 'Pinned → current' : 'Teaching model'}</small>
      </div>
      <Diagram unit={unit} trace={trace} />
      <div className="db-stats" aria-live="polite">
        {trace.stats.map(([name, value], j) => (
          <div key={name}>
            {name}
            <strong>
              {old && <small>{old.stats[j][1]} → </small>}
              {value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  )
}
