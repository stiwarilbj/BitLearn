import { useState } from 'react'
import { Slide } from '../sims/kit'
import { build, forward, update, truth, batch, points, type Pattern, type Network } from './network'
const fmt = (v: number) => +v.toFixed(4)
const color = (v: number) => 'color-mix(in srgb, #ffb990 ' + Math.round(100 * v) + '%, #8abaff)'
const tasks: Pattern[] = ['XOR', 'AND', 'OR']
export function NetworkLab() {
  const [net, set] = useState(() => build(1, 3)),
    [width, setWidth] = useState(3)
  const [selected, select] = useState([0, 0, 0]),
    [a, b, c] = selected
  const [x, X] = useState(-1),
    [y, Y] = useState(1),
    [pattern, task] = useState<Pattern>('XOR')
  const [rate, pace] = useState(0.5),
    [history, log] = useState<number[]>([])
  const node = net[a][b],
    edge = node.inputs[c],
    { layers, prob } = forward(net, [x, y]),
    { correct, loss, gradients } = batch(net, pattern)
  const grad = gradients[a][b],
    depth = net.length - 1
  function reset(d = depth, w = width) {
    set(build(d, w))
    setWidth(w)
    select([0, 0, 0])
    log([])
  }
  function edit(change: (copy: Network) => void) {
    const copy = structuredClone(net)
    change(copy)
    set(copy)
    log([])
  }
  function train(n: number) {
    let model = net
    const trace = [...history]
    for (let i = 0; i < n; i++) {
      trace.push(batch(model, pattern).loss)
      model = update(model, pattern, rate)
    }
    set(model)
    log(trace.slice(-200))
  }
  const cx = (l: number) => 21 + l * (342 / net.length)
  const cy = (l: number, k: number) => 101 + (k - (layers[l].length - 1) / 2) * 44
  const label = (l: number, k: number) =>
    l === 0 ? ['x', 'y'][k] : l === net.length ? 'Out' : 'H' + l + '.' + (k + 1)
  const trace = [...history, loss],
    max = Math.max(...trace, 0.01)
  return (
    <div className="nn-lab">
      <div className="nn-bar">
        {tasks.map((p) => (
          <button
            className="sim-do"
            key={p}
            aria-pressed={p === pattern}
            onClick={() => {
              task(p)
              log([])
            }}
          >
            {p}
          </button>
        ))}
        <button className="sim-do" onClick={() => reset()}>
          Reset weights
        </button>
      </div>
      <p>
        {pattern === 'XOR'
          ? 'One positive input'
          : pattern === 'AND'
            ? 'Two positive inputs'
            : 'At least one positive input'}{' '}
        makes a positive corner. Select a line to inspect its weight and gradient.
      </p>
      <div className="nn-two">
        <Slide label="Hidden layers" max={3} value={depth} set={(n) => reset(n)} />
        <Slide
          label="Layer width"
          min={2}
          max={4}
          value={width}
          set={(n) => reset(depth, n)}
          off={!depth}
        />
      </div>
      <small>
        Changing the layer shape starts a fresh model. Hidden nodes use tanh. The output uses sigmoid.
      </small>
      <svg className="nn-wires" viewBox="0 0 384 202" aria-label="Network with live activations">
        {net.map((layer, l) =>
          layer.map((unit, k) =>
            unit.inputs.map((e, h) => {
              const hot = a === l && b === k && c === h
              const d = 'M' + cx(l) + ' ' + cy(l, h) + 'L' + cx(l + 1) + ' ' + cy(l + 1, k)
              return (
                <g
                  key={l + '-' + k + '-' + h}
                  onClick={() => select([l, k, h])}
                  style={{ cursor: 'pointer' }}
                >
                  {hot && <path d={d} stroke="#ffc442" strokeWidth="11" />}
                  <path
                    d={d}
                    stroke={!e.enabled ? 'var(--soft)' : e.weight >= 0 ? '#098770' : '#dc655b'}
                    strokeWidth={Math.min(7, 1 + 2 * Math.abs(e.weight))}
                    strokeDasharray={e.enabled ? '' : '4 5'}
                  />
                  <path d={d} stroke="transparent" strokeWidth="12" />
                </g>
              )
            }),
          ),
        )}
        {layers.map((layer, l) =>
          layer.map((v, k) => (
            <g
              pointerEvents="none"
              key={l + '-' + k}
              transform={'translate(' + cx(l) + ' ' + cy(l, k) + ')'}
            >
              <circle
                r="20"
                fill={color(l === net.length ? v : (1 + v) / 2)}
                stroke="#16162e"
                strokeWidth="2"
              />
              <text textAnchor="middle" fontSize={10} fill="#151634" y="-3">
                {label(l, k)}
              </text>
              <text textAnchor="middle" fontSize={11} fill="#151634" y="10">
                {v.toFixed(2)}
              </text>
            </g>
          )),
        )}
      </svg>
      <small>Green adds a positive weight · coral adds a negative weight · dashed links are off</small>
      <div className="nn-bar">
        <select
          aria-label="Connection"
          value={selected.join(',')}
          onChange={(e) => select(e.target.value.split(',').map(Number))}
        >
          {net.flatMap((layer, l) =>
            layer.flatMap((n, k) =>
              n.inputs.map((_, h) => (
                <option value={[l, k, h].join(',')} key={[l, k, h].join(',')}>
                  {label(l, h)} → {label(l + 1, k)}
                </option>
              )),
            ),
          )}
        </select>
        <button
          className="sim-do"
          onClick={() => edit((m) => (m[a][b].inputs[c].enabled = !edge.enabled))}
        >
          {edge.enabled ? 'Disconnect' : 'Reconnect'}
        </button>
      </div>
      <Slide
        label="Weight"
        value={edge.weight}
        min={Math.min(-6, Math.floor(edge.weight))}
        max={Math.max(6, Math.ceil(edge.weight))}
        step={0.01}
        set={(v) => edit((m) => (m[a][b].inputs[c].weight = v))}
        show={String(fmt(edge.weight))}
        off={!edge.enabled}
      />
      <Slide
        label="Node bias"
        value={node.bias}
        min={Math.min(-6, Math.floor(node.bias))}
        max={Math.max(6, Math.ceil(node.bias))}
        step={0.01}
        set={(v) => edit((m) => (m[a][b].bias = v))}
        show={String(fmt(node.bias))}
      />
      <div className="nn-note">
        Weight gradient <strong>{fmt(grad.weights[c])}</strong> · next weight{' '}
        <strong>{fmt(edge.weight - rate * grad.weights[c])}</strong>
      </div>
      <div className="nn-two">
        <div>
          <svg
            className="nn-field"
            viewBox="-2 -2 204 204"
            role="img"
            aria-label="Decision surface. Blue near zero, orange near one. Rings show targets."
          >
            {Array.from({ length: 625 }, (_, i) => {
              const col = i % 25,
                row = Math.floor(i / 25)
              return (
                <rect
                  key={i}
                  x={col * 8}
                  y={row * 8}
                  width="8.2"
                  height="8.2"
                  fill={color(forward(net, [(col - 12) / 10, (12 - row) / 10]).prob)}
                />
              )
            })}
            {points.map((pt) => (
              <circle
                key={String(pt)}
                cx={100 + 80 * pt[0]}
                cy={100 - 80 * pt[1]}
                r="10"
                stroke="#17192c"
                strokeWidth="2"
                fill={color(truth(pt, pattern))}
              />
            ))}
            <path
              d={'M' + (100 + x * 80) + ' 0v200M0 ' + (100 - y * 80) + 'h200'}
              stroke="#161826"
              strokeDasharray="3 2"
            />
          </svg>
          <small>Blue 0 · orange 1 · circles show targets</small>
        </div>
        <div className="nn-lab">
          <strong>Prediction {fmt(prob)}</strong>
          <Slide label="Input x" value={x} min={-1} max={1} step={0.05} set={X} />
          <Slide label="Input y" value={y} min={-1} max={1} step={0.05} set={Y} />
          <span>
            {correct} of 4 corners · loss {fmt(loss)}
          </span>
          <svg
            viewBox="0 0 210 60"
            role="img"
            aria-label="Loss history since the last edit, up to 200 steps"
          >
            <polyline
              stroke="#4288eb"
              strokeWidth="3"
              fill="none"
              points={trace
                .map((v, i) => [3 + (204 * i) / (trace.length - 1 || 1), 57 - (54 * v) / max].join(','))
                .join(' ')}
            />
            <circle cx={history.length ? 207 : 3} cy={57 - (54 * loss) / max} r="3" fill="var(--ink)" />
          </svg>
          <small>Mean log loss · last {history.length} updates</small>
        </div>
      </div>
      <Slide label="Learning rate" min={0.05} max={2} step={0.05} value={rate} set={pace} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => train(1)}>
          One step
        </button>
        <button className="sim-do main" onClick={() => train(100)}>
          Train 100 steps
        </button>
      </div>
    </div>
  )
}
