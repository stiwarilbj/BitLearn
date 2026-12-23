import { Capacity } from '../design/Art'
import { Evidence } from '../concepts/Art'
import { Diagram } from '../arch/Diagrams'
import { Timeline } from '../os/Timeline'
import { useEffect, useState } from 'react'
import { ArrowRight, FlaskConical, Pause, Play, RotateCcw, Undo2 } from 'lucide-react'
import { labByUnit, labMenu, labPath } from './course'
import { fmt, pct, sum, type Frame, type Demo } from './model'
import './language.css'

const colors = ['#97baff', '#ffc955', '#65dda9', '#fc9787', '#c4abff', '#87e2ee']
const color = (i: number) => colors[i % colors.length]
function Graphic({ f, locked, change }: { f: Frame; locked: boolean; change?: (x: number) => void }) {
  if (f.kind === 'meter') return <Capacity f={f} change={locked ? undefined : change} />
  if (f.kind === 'scene' || f.kind === 'grid') return <Evidence f={f} />
  if (f.kind === 'word' || f.kind === 'signal' || f.kind === 'scope' || f.kind === 'gate')
    return <Diagram f={f} change={locked ? undefined : change} />
  if (f.kind === 'tracks') return <Timeline f={f} locked={locked} />
  if (f.kind === 'ribbon')
    return (
      <>
        <div className="lm-caption">{f.title}</div>
        <div className="lm-ribbon">
          {f.labels.map((s, i) => (
            <span key={i}>
              {i > 0 && f.chain && <ArrowRight />}
              <b style={{ background: color(i) }} className={f.hot.includes(i) ? 'active' : ''}>
                {s}
              </b>
            </span>
          ))}
        </div>
      </>
    )
  if (f.kind === 'bars') {
    const peak = f.max ?? Math.max(0.001, ...f.v.map(Math.abs))
    const signed = f.v.some((v) => v < 0)
    return (
      <div className="lm-bars">
        {f.labels.map((s, i) => (
          <div key={i}>
            <b>{s}</b>
            <div className={signed ? 'signed' : ''}>
              <span
                style={{
                  background: color(i),
                  width: Math.min(1, Math.abs(f.v[i]) / peak) * (signed ? 50 : 100) + '%',
                  left: signed ? (f.v[i] < 0 ? 50 - 50 * Math.min(1, -f.v[i] / peak) : 50) + '%' : '0',
                }}
              />
            </div>
            <strong>
              {fmt(f.v[i])}
              {f.unit}
            </strong>
          </div>
        ))}
      </div>
    )
  }
  if (f.kind === 'budget') {
    const used = sum(f.v)
    return (
      <div className="lm-budget">
        <div className="lm-meter">
          {f.v.map((n, i) => (
            <i key={i} style={{ background: color(i), width: (n / Math.max(used, f.cap)) * 100 + '%' }} />
          ))}
          {used > f.cap + 1e-8 && <span style={{ left: (f.cap / used) * 100 + '%' }} />}
        </div>
        <div className="lm-key">
          {f.labels.map((l, i) => (
            <span key={i}>
              <i style={{ background: color(i) }} />
              {l} <b>{fmt(f.v[i])}</b>
            </span>
          ))}
          {Math.abs(used - f.cap) > 1e-8 && (
            <strong className={used > f.cap ? 'over' : ''}>
              {used > f.cap ? fmt(used - f.cap) + ' over' : fmt(f.cap - used) + ' free'}
            </strong>
          )}
        </div>
      </div>
    )
  }
  if (f.kind === 'heat') {
    const peak = Math.max(...f.data.flat().map((x) => Math.abs(x ?? 0)), 0.001)
    return (
      <div className="lm-heat-wrap">
        <table className="lm-heat">
          <thead>
            <tr>
              <th />
              {f.labels.map((c, j) => (
                <th key={j} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {f.data.map((r, i) => (
              <tr key={i}>
                <th scope="row">{f.rows[i]}</th>
                {r.map((x, j) => (
                  <td
                    key={j}
                    className={x === null ? 'blocked' : ''}
                    style={
                      x == null
                        ? {}
                        : {
                            background:
                              'color-mix(in srgb, ' +
                              (x < 0 ? '#ff977c' : '#82baff') +
                              ' ' +
                              (8 + (Math.abs(x) / peak) * 92) +
                              '%, white)',
                          }
                    }
                  >
                    {x === null ? <span aria-label="Masked">×</span> : fmt(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (f.kind === 'fan') {
    const dx = 570 / f.labels.length
    const axis = (i: number) => 15 + dx * (i + 0.5)
    const target = axis(f.q)
    const query = f.query ?? f.labels[f.q]
    return (
      <svg
        className="lm-svg"
        viewBox="0 0 600 207"
        role="img"
        aria-label={
          'Attention from ' + query + ' to ' + f.labels.map((s, i) => s + ' ' + pct(f.v[i])).join(', ')
        }
      >
        {f.labels.map((s, i) => (
          <g key={i}>
            <path
              d={`M ${target} 51 C ${target} 100, ${axis(i)} 82, ${axis(i)} 134`}
              stroke={f.v[i] ? color(i) : 'var(--line)'}
              strokeWidth={f.v[i] ? 3 + f.v[i] * 22 : 1.8}
              strokeDasharray={f.v[i] ? undefined : '5 6'}
              fill="none"
            />
            <rect
              x={axis(i) - dx * 0.41}
              y="126"
              width={dx * 0.82}
              height="43"
              rx="12"
              fill={f.v[i] ? color(i) : '#ddd'}
              stroke="#161616"
              strokeWidth="2.6"
            />
            <text x={axis(i)} y="154">
              {s}
            </text>
            <text x={axis(i)} y="196" className="readout">
              {pct(f.v[i])}
            </text>
          </g>
        ))}
        <rect
          x={target - dx * 0.41}
          width={dx * 0.82}
          y="6"
          height="46"
          fill="#c4abff"
          stroke="#161616"
          strokeWidth="3"
          rx="14"
        />
        <text x={target} y="36">
          {query}
        </text>
      </svg>
    )
  }
  if (f.kind === 'plane') {
    const extent = Math.max(1, ...f.points.flat().map(Math.abs))
    const scale = 78 / extent
    return (
      <div className="lm-plane">
        <svg
          className="lm-svg"
          viewBox="0 0 248 206"
          role="img"
          aria-label="Two dimensional vector diagram"
        >
          {[-2, -1, 0, 1, 2].map((j) => (
            <path
              key={j}
              d={`M${124 + j * 39} 11v184M25 ${103 + j * 39}h198`}
              stroke={j ? 'var(--line)' : 'var(--soft)'}
              strokeWidth={j ? 1 : 1.8}
            />
          ))}
          {f.points.map(([x, y], i) => {
            const a = 124 + scale * x,
              b = 103 - scale * y
            return (
              <g key={i}>
                <line
                  x1="124"
                  y1="103"
                  x2={a}
                  y2={b}
                  stroke="#171717"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line x1="124" y1="103" x2={a} y2={b} stroke={color(i)} strokeWidth="5" />
                <circle cx={a} cy={b} r="7" stroke="#171717" strokeWidth="2" fill={color(i)} />
              </g>
            )
          })}
        </svg>
        <div className="lm-key">
          {f.points.map(([x, y], i) => (
            <span key={i}>
              <i style={{ background: color(i) }} />
              <b>{f.labels[i]}</b> [{fmt(x)}, {fmt(y)}]
            </span>
          ))}
        </div>
      </div>
    )
  }
  const lo = Math.min(...f.v, 0),
    hi = Math.max(...f.v, 0),
    pos = (i: number) => 56 + (465 * i) / Math.max(1, f.v.length - 1)
  const y = (n: number) => 156 - (128 * (n - lo)) / (hi - lo || 1)
  return (
    <svg
      viewBox="0 0 560 202"
      className="lm-svg"
      role="img"
      aria-label={f.xLabel + ' ' + f.i + ' value ' + fmt(f.v[f.i])}
    >
      {[lo, (lo + hi) / 2, hi].map((n, i) => (
        <g key={i}>
          <path d={`M50 ${y(n)}h485`} stroke="var(--line)" strokeWidth="1.5" />
          <text x="23" y={y(n) + 5} className="readout">
            {fmt(n)}
          </text>
        </g>
      ))}
      <polyline
        points={f.v.map((v, i) => pos(i) + ',' + y(v)).join(' ')}
        fill="none"
        stroke="#6b9efa"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <line
        x1={pos(f.i)}
        x2={pos(f.i)}
        y1={y(f.v[f.i])}
        y2="165"
        stroke="var(--soft)"
        strokeDasharray="4 4"
      />
      {f.v.map((v, i) => (
        <circle
          key={i}
          cx={pos(i)}
          cy={y(v)}
          r={i === f.i ? 9 : 4}
          fill={i === f.i ? '#ffca41' : '#8ebdff'}
          stroke="#141414"
          strokeWidth="2"
        />
      ))}
      <text x="55" y="190" className="readout">
        0
      </text>
      <text x="275" y="190" className="readout">
        {f.xLabel} {f.i}
      </text>
      <text x="523" y="190" className="readout">
        {f.v.length - 1}
      </text>
    </svg>
  )
}

export function Figure({
  frame,
  locked = false,
  change,
}: {
  frame: Frame
  locked?: boolean
  change?: (x: number) => void
}) {
  return (
    <figure className={'lm-figure lm-frame-' + frame.kind}>
      <Graphic change={change} f={frame} locked={locked} />
      <figcaption aria-live="polite">{frame.note}</figcaption>
    </figure>
  )
}
export function Switches({
  items,
  index,
  change,
  locked = false,
}: {
  items: readonly string[]
  index: number
  change: (i: number) => void
  locked?: boolean
}) {
  return (
    <div className="lm-switches">
      {items.map((s, i) => (
        <button key={i} disabled={locked} aria-pressed={index === i} onClick={() => change(i)}>
          {s}
        </button>
      ))}
    </div>
  )
}
export function Slider({
  label,
  min = 0,
  max,
  value,
  change,
  locked = false,
  step = 1,
}: {
  label: string
  min?: number
  max: number
  value: number
  change: (x: number) => void
  locked?: boolean
  step?: number
}) {
  return (
    <label className="lm-slider">
      <span>{label}</span>
      <input
        disabled={locked}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => change(+e.target.value)}
      />
      <b>{value}</b>
    </label>
  )
}
export function VisualDemo({
  d,
  answer = '',
  choose,
  locked = false,
}: {
  d: Demo
  answer?: string
  choose?: (s: string) => void
  locked?: boolean
}) {
  const [preview, setPreview] = useState(d.start)
  const [resetKey, resetFigure] = useState(0)
  const [play, run] = useState(false)
  const x = choose && answer ? +answer : preview
  useEffect(() => {
    if (!play) return
    if (preview === d.max) {
      run(false)
      return
    }
    const t = setTimeout(() => setPreview(preview + 1), d.max > 20 ? 100 : 850)
    return () => clearTimeout(t)
  }, [play, preview, d.max])
  const move = (x: number) => {
    run(false)
    if (choose) choose(String(x))
    else setPreview(x)
  }
  const ids = Array.from(answer, Number)
  const ordered = d.mode === 'order'
  function toggle(i: number) {
    const k = String(i)
    if (ordered) choose?.(answer.includes(k) ? answer.slice(0, answer.indexOf(k)) : answer + k)
    else choose?.(answer.includes(k) ? answer.replace(k, '') : [...answer, k].sort().join(''))
  }
  return (
    <section className={'lm-demo ' + (choose ? 'lm-work' : 'lm-preview')}>
      <Figure change={move} key={resetKey} locked={locked} frame={d.view(d.max ? x : 0)} />
      {!!d.max && (
        <div className="lm-controls">
          {d.mode === 'tune' ? (
            <Slider min={d.min} label={d.label} value={x} max={d.max} change={move} locked={locked} />
          ) : (
            <Switches items={d.items} index={x} change={move} locked={locked} />
          )}
          {!choose && (
            <button
              className="lm-icon"
              aria-label={play ? 'Pause visualization' : 'Play visualization'}
              onClick={() => {
                if (x === d.max) setPreview(d.min ?? 0)
                run(!play)
              }}
            >
              {play ? <Pause /> : <Play />}
            </button>
          )}
          <button
            className="lm-icon"
            aria-label="Reset visualization"
            disabled={locked}
            onClick={() => {
              run(false)
              setPreview(d.start)
              resetFigure((n) => n + 1)
              choose?.('')
            }}
          >
            <RotateCcw />
          </button>
        </div>
      )}
      {choose && !d.max && (
        <>
          <div className="lm-caption">{d.label}</div>
          <div className="lm-picks">
            {d.items.map((s, i) => (
              <button
                className="lm-piece"
                key={i}
                disabled={locked}
                aria-pressed={ids.includes(i)}
                onClick={() => toggle(i)}
              >
                {ids.includes(i) && <b>{ordered ? ids.indexOf(i) + 1 : '✓'}</b>}
                {s}
              </button>
            ))}
          </div>
          <div className="lm-selection">
            <output>{ordered ? ids.map((i) => d.items[i]).join(' → ') : ids.length + ' selected'}</output>
            {ordered && (
              <button disabled={locked || !answer} onClick={() => choose(answer.slice(0, -1))}>
                <Undo2 />
                Undo
              </button>
            )}
            <button disabled={locked || !answer} onClick={() => choose('')}>
              <RotateCcw />
              Clear
            </button>
          </div>
        </>
      )}
    </section>
  )
}
export function LabLink({ unit }: { unit: number }) {
  const i = labByUnit[unit]
  return (
    <a href={labPath(i)} className="lm-link">
      <FlaskConical />
      {labMenu[i][1]}
      <ArrowRight />
    </a>
  )
}
