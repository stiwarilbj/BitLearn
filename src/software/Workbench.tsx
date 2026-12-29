import { useState } from 'react'
import { ArrowRight, Pin, X, RotateCcw } from 'lucide-react'
import { Goal, Slide, Say, Do, Stats, paint } from '../sims/kit'
import { labFor, start, evaluate, type Lab, type Setup, type Trial } from './models'
import './workbench.css'

// Keep both axes fixed across the pinned and live runs.
function Horizon({ trial }: { trial: Trial }) {
  const [at, select] = useState<number>()
  const n = trial.rows[0][1].length
  const chosen = at ?? n
  const x = (i: number) => 28 + i * 24,
    y = (cost: number) => 145 - cost * 0.75
  const [first, second] = trial.trends!
  const savings = first[chosen] - second[chosen]
  const crossing = first.findIndex((v, i) => v >= second[i])
  return (
    <div className="sa-chart">
      <div className="sa-legend">
        {[first, second].map((line, i) => (
          <span key={i}>
            <i style={{ background: paint(i) }} />
            {trial.rows[i][0]} <b>{line[chosen]}</b>
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 328 158"
        role="img"
        aria-label={
          'Cumulative costs. ' +
          (crossing > 0 ? 'Break-even at period ' + crossing : 'No break-even in 12 periods')
        }
      >
        {[0, 60, 120, 180].map((v) => (
          <g key={v}>
            <line x1="28" x2="316" y1={y(v)} y2={y(v)} stroke="var(--line)" />
            <text fill="currentColor" fontSize="11" x="23" y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <rect x={x(0)} y="10" width={x(n) - x(0)} height="135" fill="currentColor" opacity=".06" />
        <line
          x1={x(chosen)}
          x2={x(chosen)}
          y1="10"
          y2="147"
          stroke="currentColor"
          strokeDasharray="3 3"
        />
        {[first, second].map((points, i) => (
          <g key={i}>
            <polyline
              points={points.map((v, j) => x(j) + ',' + y(v)).join(' ')}
              fill="none"
              stroke={paint(i)}
              strokeWidth="4"
              strokeDasharray={i ? '7 2' : undefined}
            />
            <circle
              cx={x(chosen)}
              cy={y(points[chosen])}
              r="5"
              fill={paint(i)}
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </g>
        ))}
      </svg>
      <div className="sa-blocks sa-periods">
        {first.slice(1).map((_, i) => (
          <button
            key={i}
            aria-label={'Inspect period ' + (i + 1)}
            aria-pressed={chosen === i + 1}
            onClick={() => select(at === i + 1 ? undefined : i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="sa-detail">
        Period {chosen} {chosen > n ? '(forecast)' : ''} ·{' '}
        {savings === 0 ? 'Equal cost' : trial.rows[+(savings > 0)][0] + ' saves ' + Math.abs(savings)}
        {at !== undefined && (
          <button className="sa-follow" onClick={() => select(undefined)}>
            Follow slider
          </button>
        )}
      </div>
    </div>
  )
}

function Ripple({ trial }: { trial: Trial }) {
  const [root, direct, outer] = trial.rows
  const width = outer[1].length / direct[1].length
  const point = (i: number, len: number) => 18 + ((i + 0.5) * 284) / len
  return (
    <svg
      className="sa-fan"
      viewBox="0 0 320 110"
      role="img"
      aria-label={
        root[0] + ' changes. ' + direct[2] + ' in direct users and ' + outer[2] + ' in their clients.'
      }
    >
      {trial.rows.map(([, cells], row) =>
        cells.map((mark, i) => {
          const parent = row === 2 ? Math.floor(i / width) : 0
          const px = row === 2 ? point(parent, direct[1].length) : 160,
            cx = point(i, cells.length),
            cy = 13 + row * 42
          return (
            <g key={row + '-' + i}>
              {row > 0 && (
                <path
                  d={'M' + px + ' ' + (cy - 32) + ' V' + (cy - 21) + ' H' + cx + ' V' + (cy - 10)}
                  fill="none"
                  stroke={mark === 'Δ' ? paint(3) : 'currentColor'}
                  strokeWidth="2"
                  strokeDasharray={mark === 'Δ' ? undefined : '3 3'}
                  opacity={mark === 'Δ' ? 1 : 0.48}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r="9.5"
                stroke="currentColor"
                fill={mark === 'Δ' ? paint(3) : paint(2)}
              />
              <text x={cx} y={cy + 4} fill="#11172a" textAnchor="middle" fontSize="12" fontWeight="bold">
                {mark}
              </text>
            </g>
          )
        }),
      )}
    </svg>
  )
}
function Burst({ trial, choose, col }: { trial: Trial; choose: (n: number) => void; col?: number }) {
  return (
    <div className="sa-surge">
      {trial.rows[0][1].map((_, i) => (
        <button
          key={i}
          aria-pressed={i === col}
          aria-label={'Inspect turn ' + (i + 1)}
          onClick={() => choose(i)}
        >
          <span>
            {trial.rows.map(([, cells], j) => (
              <i key={j} style={{ height: (+cells[i] / 24) * 100 + '%', background: paint(j) }} />
            ))}
          </span>
          {i + 1}
        </button>
      ))}
    </div>
  )
}

function Chart({ trial, kind }: { trial: Trial; kind: Lab }) {
  const [column, inspect] = useState<number>()
  if (trial.trends) return <Horizon trial={trial} />
  const size = Math.max(...trial.rows.map(([, cells]) => cells.length))
  const col = column !== undefined && column < size ? column : undefined
  const matrix = kind === 'saMatrix' || kind === 'saAccess' || kind === 'saTests'
  const axis =
    kind === 'saAccess'
      ? ['Read', 'Edit', 'Manage', 'Outside']
      : kind === 'saTests'
        ? ['Check 1', 'Check 2', 'Full']
        : kind === 'saMatrix'
          ? ['R1', 'R2', 'R3', 'R4']
          : null
  return (
    <div className="sa-chart">
      {kind === 'saRipple' && <Ripple trial={trial} />}
      {kind === 'saQueue' && (
        <Burst trial={trial} col={col} choose={(n) => inspect(n === col ? undefined : n)} />
      )}
      {axis && (
        <div className="sa-axis">
          {axis.map((t) => (
            <b key={t}>{t}</b>
          ))}
        </div>
      )}
      {trial.rows.map(([title, cells, label], i) => (
        <div key={i} className="sa-lane">
          <div>
            <strong>
              <i style={{ background: paint(i) }} />
              {title}
            </strong>
            <span>{label}</span>
          </div>
          <div className="sa-blocks">
            {Array.from({ length: size }, (_, j) => {
              const v = cells[j] || ''
              const color =
                v === '×' || v === '−' || v === 'Δ'
                  ? paint(3)
                  : v === '✓' || v === '+'
                    ? paint(2)
                    : v === '○' || v === '·'
                      ? '#dce1eb'
                      : paint(i)
              return (
                <button
                  key={j}
                  aria-label={
                    title +
                    ', ' +
                    (axis?.[j] ?? 'position ' + (j + 1)) +
                    ', ' +
                    (v === '•' ? 'active' : v || 'empty')
                  }
                  aria-pressed={col === j}
                  onClick={() => inspect(j === col ? undefined : j)}
                  style={{ background: v ? color : undefined }}
                >
                  {v === '•' ? '' : v}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <div className="sa-detail">
        {col === undefined ? (
          'Select a square to inspect its ' + (matrix ? 'column.' : 'position across the rows.')
        ) : (
          <>
            <b>{axis?.[col] ?? '#' + (col + 1)}</b> ·{' '}
            {trial.rows
              .map(([name, cells]) => name + ' ' + (cells[col] === '•' ? 'active' : cells[col] || '–'))
              .join(' · ')}
          </>
        )}
      </div>
    </div>
  )
}

function Workbench({ kind, set }: { kind: Lab; set: Setup }) {
  const model = labFor(kind)
  const defaults = start(model, set.variant ?? 0)
  const [knobs, update] = useState(defaults)
  const [saved, pin] = useState<number[]>()
  const current = evaluate(model, set, knobs)
  const before = saved && evaluate(model, set, saved)
  const legend = (values: number[]) => (
    <div className="sa-settings">
      {model.controls
        .map(([label, max], i) => label + ' ' + (max === 1 ? (values[i] ? 'on' : 'off') : values[i]))
        .join(' · ')}
    </div>
  )
  return (
    <>
      <Goal now={{ value: current.value, cost: current.cost, input: knobs[0] }} />
      <div className="sa-board">
        <div className="sa-top">
          <strong>{model.name}</strong>
          <button onClick={() => pin(saved ? undefined : knobs)}>
            {saved ? (
              <>
                <X /> Unpin
              </>
            ) : (
              <>
                <Pin /> Compare
              </>
            )}
          </button>
        </div>
        <div className={'sa-plans' + (saved ? ' sa-pair' : '')}>
          {before && (
            <section>
              <b>Pinned</b>
              {legend(saved!)}
              <Chart trial={before} kind={kind} />
            </section>
          )}
          <section>
            {before && (
              <>
                <b>Live</b>
                {legend(knobs)}
              </>
            )}
            <Chart trial={current} kind={kind} />
          </section>
        </div>
        <Stats
          items={(
            [
              ['value', kind === 'saCosts' ? 'Savings at slider setting' : model.metric],
              ['cost', model.expense],
            ] as const
          ).map(([key, label]) => [
            label,
            <span>
              {before && (
                <>
                  {before[key]} <ArrowRight size={15} />{' '}
                </>
              )}
              {current[key]}
            </span>,
          ])}
        />
      </div>
      <Say>{current.why}</Say>
      {model.controls.map(([label, max, , min], i) =>
        max === 1 ? (
          <button
            type="button"
            className="sim-toggle"
            key={label}
            aria-label={label}
            aria-pressed={!!knobs[i]}
            onClick={() => update(knobs.with(i, 1 - knobs[i]))}
          >
            {label} · {knobs[i] ? 'On' : 'Off'}
          </button>
        ) : (
          <Slide
            key={label}
            label={label}
            min={min}
            max={max}
            value={knobs[i]}
            set={(v) => update(knobs.with(i, v))}
          />
        ),
      )}
      <div className="sim-row">
        <Do
          run={() => {
            update(defaults)
            pin(undefined)
          }}
        >
          <RotateCcw size={16} /> Reset design
        </Do>
      </div>
      <details className="sa-notes">
        <summary>How this model works</summary>
        <p>{model.explain}</p>
        <p>{model.limit}</p>
      </details>
    </>
  )
}
export const bench = (kind: Lab) =>
  function Board({ set }: { set: Setup }) {
    return <Workbench key={JSON.stringify(set)} set={set} kind={kind} />
  }
