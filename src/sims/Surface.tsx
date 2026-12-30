import { useState, type ReactNode } from 'react'
import { Goal, Slide } from './kit'
import { Plot } from '../neural/Plot'
import '../neural/bench.css'
const fmt = (v: number) => Number(v.toPrecision(5))
type Sample = {
  x: string
  y: string
  i: number
  j: number
  grid: number[][]
  metric: string
  xs: number[]
  ys: number[]
}
export function Surface({
  sample: e,
  render,
}: {
  sample: Sample
  render: (row: number, col: number) => ReactNode
}) {
  const { grid, metric, xs, ys } = e
  const [i, X] = useState(e.i),
    [j, Y] = useState(e.j),
    [pin, save] = useState([e.i, e.j])
  const [px, py] = pin,
    reference = grid[py][px],
    value = grid[j][i]
  const lo = Math.min(...grid.flat()),
    hi = Math.max(...grid.flat()),
    x = e.x.replaceAll('_', ' '),
    y = e.y.replaceAll('_', ' ')

  return (
    <div className="nn-lab">
      <Goal now={{ column: px, row: py }} />
      <div className="nn-measures" aria-live="polite">
        <span>
          {metric}
          <b>{value}</b>
        </span>
        <span>
          Pinned<b>{reference}</b>
        </span>
        <span>
          Difference<b>{fmt(value - reference)}</b>
        </span>
      </div>
      <div className="nn-two">
        <div>
          <div className="nn-axis">
            ↑ {y} · {ys[0]} to {ys[8]}
          </div>
          <div className="nn-grid">
            {grid.map((row, r) =>
              row.map((v, c) => (
                <button
                  key={r + '-' + c}
                  aria-label={x + ' ' + xs[c] + ', ' + y + ' ' + ys[r] + ', ' + metric + ' ' + v}
                  title={xs[c] + ' × ' + ys[r] + ' → ' + v}
                  style={{
                    gridRow: 9 - r,
                    gridColumn: c + 1,
                    backgroundColor:
                      'color-mix(in srgb,#4a56af ' + (100 * (v - lo)) / (hi - lo) + '%,#c2f5e6)',
                  }}
                  tabIndex={-1}
                  aria-pressed={c === i && r === j}
                  onClick={() => {
                    X(c)
                    Y(r)
                  }}
                >
                  {px === c && py === r ? '◆' : ''}
                </button>
              )),
            )}
          </div>
          <div className="nn-axis">
            {x} → {xs[0]} to {xs[8]}
          </div>
        </div>
        <div className="nn-lab">
          <small>
            Light {lo} · dark {hi} · ◆ pinned
          </small>
          <Slide label={x} value={i} max={8} set={X} show={String(xs[i])} />
          <Slide label={y} value={j} max={8} set={Y} show={String(ys[j])} />
          <div className="nn-bar">
            <button className="sim-do" onClick={() => save([i, j])}>
              Pin result
            </button>
            <button
              className="sim-do"
              onClick={() => {
                X(e.i)
                Y(e.j)
                save([e.i, e.j])
              }}
            >
              Reset grid
            </button>
          </div>
          <small>
            Pinned at {x} {xs[px]} and {y} {ys[py]}
          </small>
        </div>
      </div>
      {render(j, i)}
      <Plot
        art="nnPlot"
        values={grid[j]}
        xs={xs}
        label={x}
        metric={metric}
        at={i}
        overlay={grid[py]}
        baseline={y + ' ' + ys[py]}
      />
      <small>
        Each dot is a run of the original Python example. Connecting lines guide the eye. Editor
        changes stay in the editor.
      </small>
    </div>
  )
}
