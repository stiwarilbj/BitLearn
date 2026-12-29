import { Boxes, Rig } from './Studios'
import { useState } from 'react'
import { Goal, Slide } from '../sims/kit'
import { examples, name, plot } from './experiments'
import { Plot } from '../neural/Plot'
import { Photo } from './Photo'
import { Frame } from './Frame'
import { frame } from './experiments'
import '../neural/bench.css'
import './bench.css'

const fmt = (v: number) => Number(v.toPrecision(5))
function Surface({ index }: { index: number }) {
  const e = examples[index],
    { grid, metric, xs, ys } = e
  const [i, X] = useState(e.i),
    [j, Y] = useState(e.j),
    [pin, save] = useState([e.i, e.j])
  const [px, py] = pin,
    reference = grid[py][px],
    value = grid[j][i]
  const lo = Math.min(...grid.flat()),
    hi = Math.max(...grid.flat()),
    x = name(e.x),
    y = name(e.y)
  const chart = plot(e, j, i, py)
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
      <Frame {...frame(index, j, i)} />
      {chart.art === 'nnPlot' && <Plot {...chart} />}
      <small>
        Each dot is a run of the original Python example. Connecting lines guide the eye. Editor changes
        stay in the editor.
      </small>
    </div>
  )
}
export default function Bench({ set }: { set: { index?: number } }) {
  const index = set.index ?? 0
  const names = ['Response map', 'Image lab', 'Stereo rig', 'Box lab']
  const [tab, choose] = useState(set.index == null ? 1 : 0)
  return (
    <div className="nn-bench">
      <div className="nn-bar">
        {names.map((label, n) => (
          <button className="sim-do" key={label} aria-pressed={tab === n} onClick={() => choose(n)}>
            {label}
          </button>
        ))}
      </div>
      <div hidden={tab !== 0}>
        <Surface index={index} />
      </div>
      {tab === 1 && <Photo />}
      {tab === 2 && <Rig />}
      {tab === 3 && <Boxes />}
    </div>
  )
}
