import { useState } from 'react'
import { RotateCcw, Undo2, Redo2 } from 'lucide-react'
import { boundaryPoints, scenario } from './experiments'
const blue = '#338bff',
  coral = '#ff8b65'
const X = (i: number) => 58 + i * 40,
  Y = (i: number) => 277 - i * 24
function Dot({ x, y, tri = false }: { x: number; y: number; tri?: boolean }) {
  return (
    <g
      transform={'translate(' + X(x) + ',' + Y(y) + ')'}
      stroke="var(--stroke)"
      strokeWidth="2.3"
      strokeLinejoin="round"
    >
      {tri ? (
        <path d="M-14 11 0 -14 14 11Z" fill={coral} />
      ) : (
        <>
          <circle r="12" fill={blue} />
          <circle cx="-4" cy="-4" r="4" fill="white" stroke="none" />
        </>
      )}
    </g>
  )
}
function Grid({
  xName,
  yName,
  children,
  describe,
  move,
}: {
  xName: string
  yName: string
  children: React.ReactNode
  describe: string
  move?: (x: number) => void
}) {
  function slide(e: React.PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget
    const matrix = svg.getScreenCTM()
    if (!matrix || !move) return
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    move(Math.max(0, Math.min(10, Math.round((point.x - X(0)) / 40))))
  }
  return (
    <svg
      className={move ? 'plot draggable' : 'plot'}
      onPointerDown={
        move
          ? (e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              slide(e)
            }
          : undefined
      }
      onPointerMove={
        move
          ? (e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) slide(e)
            }
          : undefined
      }
      viewBox="0 0 504 324"
      role="img"
      aria-label={describe}
    >
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          stroke="var(--grid)"
          strokeWidth="1.6"
          d={'M58 ' + Y(i) + 'h400 M' + X(i) + ' 37v240'}
        />
      ))}
      <path
        d="M58 26v251h414 M51 35l7-9 7 9 M463 270l9 7-9 7"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      {children}
      <g fontSize="19" fill="currentColor" fontWeight="760" textAnchor="middle">
        <text x="256" y="311">
          {xName}
        </text>
        <text transform="translate(29,155) rotate(-90)">{yName}</text>
      </g>
    </svg>
  )
}
export function Scatter({
  cutoff,
  at = 5,
  axis,
  move,
}: {
  move?: (x: number) => void
  cutoff?: number
  at?: number
  axis?: string
}) {
  const points = boundaryPoints(at)
  return (
    <Grid
      move={move}
      xName="Width"
      yName="Height"
      describe="Five blue circles on the left and five orange triangles on the right, at overlapping heights."
    >
      {points.map(([x, y, t], i) => (
        <g key={i}>
          <Dot x={x} y={y} tri={!!t} />
          {cutoff !== undefined && Number(x >= cutoff) !== t && (
            <circle
              cx={X(x)}
              cy={Y(y)}
              r="18"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="none"
              strokeDasharray="3 2"
            />
          )}
        </g>
      ))}
      {(cutoff !== undefined || axis === 'Width') && (
        <path
          stroke="var(--accent)"
          d={'M' + X(cutoff ?? 5) + ' 32v246'}
          strokeDasharray="7 4"
          strokeWidth="3"
        />
      )}
      {axis === 'Height' && (
        <path stroke="var(--accent)" d="M58 157h400" strokeDasharray="7 4" strokeWidth="3" />
      )}
    </Grid>
  )
}
export function ModelView({
  code,
  value,
  onChange,
  locked = false,
}: {
  code: string
  locked?: boolean
  value?: number
  onChange: (n: number) => void
}) {
  const { mode, a, b, label, loss, inspect, seed, start, end, step, votes, cases, isError } =
    scenario(code)
  const v = value ?? seed
  const move = locked
    ? undefined
    : (n: number) => {
        const next = Math.max(start, Math.min(end, n))
        if (v !== next) onChange(next)
      }
  const vals = Array.from({ length: end - start + 1 }, (_, i) => i + start)
  const max = Math.max(...vals.map(loss), mode === 'capacity' ? 24 : 0, 1)
  const path = (fn: (n: number) => number) =>
    vals.map((i) => [X(i), Y((9 * fn(i)) / max)].join(',')).join(' ')
  return (
    <section className="experiment">
      {mode === 'boundary' ? (
        <Scatter move={move} cutoff={v} at={a || 5} />
      ) : mode === 'line' ? (
        <Grid
          xName="Input"
          yName="Prediction"
          describe={
            'Fit a straight line with intercept ' +
            b +
            '. Observations for inputs 1, 2, 3 and 4 are ' +
            [1, 2, 3, 4].map((i) => a * i + b).join(', ')
          }
        >
          <line
            x1={X(0)}
            y1={Y(b / 3.4)}
            x2={X(10)}
            y2={Y((v * 5 + b) / 3.4)}
            stroke="var(--accent)"
            strokeWidth="3"
          />
          {[1, 2, 3, 4].map((i) => (
            <Dot key={i} x={2 * i} y={(i * a + b) / 3.4} />
          ))}
        </Grid>
      ) : isError ? (
        <Grid
          move={move}
          xName={label}
          yName={mode === 'capacity' ? 'Error' : 'Loss'}
          describe={'Blue loss curve. ' + inspect(v)}
        >
          <polyline
            points={path(loss)}
            stroke={blue}
            fill="none"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {mode === 'capacity' && (
            <polyline points={path((i) => 24 / i)} stroke={coral} strokeWidth="4" fill="none" />
          )}
          <Dot x={v} y={(loss(v) * 9) / max} />
        </Grid>
      ) : (
        <div className="samples">
          <p>
            {mode === 'votes'
              ? 'Neighbors · nearest to farthest'
              : mode === 'cut'
                ? 'Actual labels · select scores at or above the cutoff'
                : 'Opposing examples · ' + a + ' and ' + b}
          </p>
          <div className="sampleline">
            {(mode === 'votes'
              ? votes.map((t, i) => [i + 1, t])
              : mode === 'cut'
                ? cases
                : [
                    [a, 0],
                    [b, 1],
                  ]
            ).map(([num, t], i) => (
              <span
                key={i}
                className={
                  mode === 'votes'
                    ? i < v
                      ? 'included'
                      : ''
                    : mode === 'cut'
                      ? num >= v
                        ? 'included'
                        : ''
                      : 'included'
                }
              >
                <b style={{ background: t ? blue : coral }}>
                  {mode === 'votes' ? (t ? 'B' : 'C') : mode === 'cut' ? (t ? '+' : '−') : num}
                </b>
                {mode === 'margin' ? null : num}
              </span>
            ))}
          </div>
          {mode === 'margin' && (
            <div className="ruler">
              {[a, b, v].map((n, i) => (
                <i key={i} style={{ left: n * 10 + '%', background: [coral, blue, 'var(--ink)'][i] }} />
              ))}
            </div>
          )}
        </div>
      )}
      <div aria-live="polite" className="readout">
        {inspect(v)}
      </div>
      <label className="slider">
        {label}
        <input
          type="range"
          disabled={locked}
          aria-valuetext={String(mode === 'rate' ? v / 10 : v)}
          aria-label={label}
          min={start}
          max={end}
          step={step}
          value={v}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <strong>{mode === 'rate' ? (v / 10).toFixed(1) : v}</strong>
      </label>
    </section>
  )
}
export function Sandbox({ code }: { code: string }) {
  const [history, record] = useState([scenario(code).seed])
  const [index, jump] = useState(0)
  return (
    <>
      <ModelView
        code={code}
        value={history[index]}
        onChange={(n) => {
          record([...history.slice(0, index + 1), n])
          jump(index + 1)
        }}
      />
      <div className="actions">
        <button disabled={!index} onClick={() => jump(index - 1)}>
          <Undo2 />
          Back
        </button>
        <button disabled={index === history.length - 1} onClick={() => jump(index + 1)}>
          <Redo2 />
          Forward
        </button>
        <button
          onClick={() => {
            record([history[0]])
            jump(0)
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
    </>
  )
}
