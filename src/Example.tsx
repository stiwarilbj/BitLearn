import { useState } from 'react'
import { ChartNoAxesColumn, Table2 } from 'lucide-react'
import type { Lesson } from './course'
import { Scatter } from './Plot'

const colors = ['#429bff', '#ff976c', '#ffc930']
function numeric(cell: string) {
  const value = cell
    .replace('−', '-')
    .replace(/^\$/, '')
    .replace(/( km| min| ms| days| photos|%|k)$/, '')
  return value.trim() ? Number(value) : NaN
}
type Rows = { head: string[]; rows: string[][] }

function Compare({ head, rows }: Rows) {
  const [selected, pick] = useState(-1)
  const columns = head
    .map((_, i) => i)
    .filter((i) => (i > 0 || head.length === 1) && rows.every((row) => Number.isFinite(numeric(row[i]))))
  const common =
    ![2].includes(head.length) &&
    [
      'Training',
      'Train',
      'Observed',
      'Misses',
      'False alarms',
      'Blue',
      'Train error',
      'Found of 100',
      'Books',
    ].includes(head[1])
  const data = columns.map((i) => rows.map((row) => numeric(row[i])))
  const scale = data.map((values) => Math.max(0.00001, ...(common ? data.flat() : values).map(Math.abs)))
  return (
    <div className="compare">
      <div className="legend">
        {columns.map((i, j) => (
          <span key={i}>
            <i style={{ background: colors[j] }} />
            {head[i]}
          </span>
        ))}
      </div>
      {rows.map((row, r) => (
        <button key={r} aria-pressed={r === selected} onClick={() => pick(r === selected ? -1 : r)}>
          {head.length > 1 && (
            <span>
              {head[0]} {row[0]}
            </span>
          )}
          <span>
            {columns.map((i, j) => (
              <span className="measure" key={i}>
                <span>
                  <i
                    style={{
                      width: (Math.abs(data[j][r]) / scale[j]) * 100 + '%',
                      background: colors[j],
                    }}
                  />
                </span>
                <b>{row[i]}</b>
              </span>
            ))}
          </span>
        </button>
      ))}
    </div>
  )
}

function Coordinates({ head, rows, id }: Rows & { id: number }) {
  const [axis, change] = useState('Both')
  const [selected, pick] = useState(-1)
  const low = id === 71 ? -3 : 0,
    high = id === 71 ? 3 : 10
  const project = (n: number) => 50 + ((n - low) / (high - low)) * 310
  const y = (n: number) => 222 - ((n - low) / (high - low)) * 195
  const points = rows.map((row) => row.slice(-2).map(numeric))
  return (
    <div className="coordinates">
      <svg viewBox="0 0 410 260" role="img" aria-label={rows.map((row) => row.join(', ')).join('. ')}>
        {Array.from({ length: high - low + 1 }, (_, i) => i + low).map((n) => (
          <path
            key={n}
            fill="none"
            d={'M' + project(n) + ' 27v195 M50 ' + y(n) + 'h310'}
            stroke={n ? 'var(--grid)' : 'currentColor'}
            strokeWidth={n ? 1 : 2}
          />
        ))}
        {points.map(([a, b], i) => {
          const cx = project(axis === 'y' ? 0 : a),
            cy = y(axis === 'x' ? 0 : b)
          return (
            <g key={i} opacity={selected === -1 || selected === i ? 1 : 0.3}>
              {axis !== 'Both' && (
                <path
                  d={'M' + project(a) + ' ' + y(b) + 'L' + cx + ' ' + cy}
                  stroke="var(--accent)"
                  strokeDasharray="5 3"
                  strokeWidth={1.5}
                />
              )}
              <circle
                r="10"
                cx={cx}
                cy={cy}
                fill={colors[i % 2]}
                stroke="var(--stroke)"
                strokeWidth={1.5}
              />
              <text x={cx + 13} y={cy - 8} fontSize="13" fill="currentColor" fontWeight="700">
                {head.length > 2 ? rows[i][0] : ''}
              </text>
            </g>
          )
        })}
        <g textAnchor="middle" fontSize="15" fontWeight={750} fill="currentColor">
          <text x="205" y="248">
            {head.at(-2)}
          </text>
          <text transform="translate(18,125) rotate(-90)">{head.at(-1)}</text>
        </g>
      </svg>
      <div className="tabs">
        {points.map(([a, b], i) => (
          <button key={i} aria-pressed={i === selected} onClick={() => pick(selected === i ? -1 : i)}>
            {head.length > 2 ? rows[i][0] : ''} ({a}, {b})
          </button>
        ))}
      </div>
      {id >= 70 && (
        <div className="tabs">
          {['Both', 'x', 'y'].map((k) => (
            <button key={k} onClick={() => change(k)} aria-pressed={axis === k}>
              {k === 'Both' ? 'Both axes' : 'Keep ' + k}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Groups({ rows, id }: Rows & { id: number }) {
  const [selected, set] = useState(-1)
  const groups =
    id === 50
      ? rows.map(([name, b, c]) => [name, ...Array(+b).fill('Blue'), ...Array(+c).fill('Coral')])
      : id === 54
        ? [['Trees', ...rows.map((r) => r[1])]]
        : [
            [
              id === 75 ? 'Flagged' : 'Actual positives',
              ...Array(+rows[0][0]).fill('True positive'),
              ...Array(+rows[0][1]).fill(id === 75 ? 'False positive' : 'Missed'),
            ],
          ]
  return (
    <div className="groups">
      {groups.map(([name, ...items], i) => (
        <div key={i}>
          <b>{name}</b>
          {items.map((item, j) => {
            const isBlue = ['Blue', 'True positive'].includes(item)
            return (
              <button
                key={j}
                aria-label={item + ' ' + (j + 1)}
                aria-pressed={selected === i * 10 + j}
                style={{ background: colors[isBlue ? 0 : 1] }}
                onClick={() => set(selected === i * 10 + j ? -1 : i * 10 + j)}
              >
                {isBlue ? '●' : '▲'}
              </button>
            )
          })}
        </div>
      ))}
      <p className="small">
        {selected >= 0
          ? groups[Math.floor(selected / 10)][1 + (selected % 10)]
          : id <= 54
            ? '● Blue    ▲ Coral'
            : id === 75
              ? '● True positive    ▲ False positive'
              : '● Found    ▲ Missed'}
      </p>
    </div>
  )
}

export function Example({ lesson }: { lesson: Lesson }) {
  const [focus, set] = useState(-1),
    [table, toggle] = useState(false)
  if (lesson.display === 'scatter') return <Scatter />
  // Rows on lines of their own may contain commas and slashes.
  const lines = lesson.display.includes('\n')
    ? lesson.display.split('\n').map((r) => r.split('|'))
    : lesson.display.split('/').map((r) => r.split(','))
  const [head, ...rows] = lines
  const props = { id: lesson.id, head, rows }
  const coordinates = [7, 59, 70, 71].includes(lesson.id)
  const groups = [50, 54, 75, 76].includes(lesson.id)
  const numericOnly =
    rows.length > 1 &&
    rows.every((row) => row.slice(head.length === 1 ? 0 : 1).every((t) => numeric(t) >= 0))
  const compare = numericOnly && ![2, 45, 80, 83, 87].includes(lesson.id)
  const chart = coordinates || groups || compare
  return (
    <div className="example">
      {chart && !table ? (
        coordinates ? (
          <Coordinates {...props} />
        ) : groups ? (
          <Groups {...props} />
        ) : (
          <Compare {...props} />
        )
      ) : (
        <table>
          <thead>
            <tr>
              {head.map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={i === focus ? 'marked' : ''}
                onClick={() => set(i === focus ? -1 : i)}
              >
                {row.map((t, j) => (
                  // “like this!!” stands out
                  <td key={j} className={t.endsWith('!!') ? 'loud' : undefined}>
                    {t.replace(/!!$/, '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {chart && (
        <button className="swap" onClick={() => toggle(!table)}>
          {table ? (
            <>
              <ChartNoAxesColumn size={18} />
              Show chart
            </>
          ) : (
            <>
              <Table2 size={18} />
              Show table
            </>
          )}
        </button>
      )}
    </div>
  )
}
