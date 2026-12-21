import { useState } from 'react'
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
const initial = [2, 2, -1, -2, -2, 3, 1, 1, -1]
const data = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]
function run(w: number[], [a, b]: number[]) {
  const h = sigmoid(w[0] * a + w[1] * b + w[2]),
    k = sigmoid(w[3] * a + w[4] * b + w[5])
  return [a, b, h, k, sigmoid(h * w[6] + k * w[7] + w[8])]
}
function train(w: number[], rate: number, and: boolean) {
  const d = w.map(() => 0)
  for (const x of data) {
    const [a, b, h, k, p] = run(w, x),
      error = p - (and ? a * b : a ^ b)
    const u = error * w[6] * h * (1 - h),
      v = error * w[7] * k * (1 - k)
    ;[a * u, b * u, u, a * v, b * v, v, error * h, error * k, error].forEach((t, i) => (d[i] += t))
  }
  return w.map((n, i) => n - (rate * d[i]) / 4)
}
const points = [
  [55, 60],
  [55, 160],
  [218, 60],
  [218, 160],
  [380, 110],
]
export function Neural() {
  const [and, goal] = useState(false),
    [rate, speed] = useState(1),
    [row, select] = useState(1)
  const [history, push] = useState([{ w: initial, steps: 0 }])
  const { w, steps } = history[history.length - 1],
    values = run(w, data[row])
  function step(n: number) {
    let weights = w
    for (let i = 0; i < n; i++) weights = train(weights, rate, and)
    push([...history, { w: weights, steps: steps + n }])
  }
  const reset = () => push([{ w: initial, steps: 0 }])
  return (
    <section className="network">
      <div className="tabs">
        {['XOR', 'AND'].map((task, i) => (
          <button
            key={task}
            aria-pressed={and === !!i}
            onClick={() => {
              goal(!!i)
              reset()
            }}
          >
            {task}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 440 210"
        role="img"
        aria-label="Two inputs, two sigmoid hidden units and one estimated probability"
      >
        {[
          [0, 2, 0],
          [1, 2, 1],
          [0, 3, 3],
          [1, 3, 4],
          [2, 4, 6],
          [3, 4, 7],
        ].map(([i, j, k]) => (
          <line
            key={k}
            x1={points[i][0]}
            y1={points[i][1]}
            x2={points[j][0]}
            y2={points[j][1]}
            stroke={w[k] > 0 ? '#228deb' : '#f98c5d'}
            strokeWidth={Math.min(9, Math.abs(w[k]))}
          />
        ))}
        {points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={30} fill="#bdf9d5" stroke="#121212" strokeWidth={2} />
            <text x={x} y={y + 6} textAnchor="middle" fontWeight={740}>
              {i < 2 ? values[i] : values[i].toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
      <p className="small">
        Select an input. Blue weights increase the next activation and orange weights decrease it. Thicker
        lines mean larger magnitudes.
      </p>
      <div className="tabs">
        {data.map(([a, b], i) => (
          <button key={i} aria-pressed={row === i} onClick={() => select(i)}>
            {a}, {b} → {and ? a * b : a ^ b}
          </button>
        ))}
      </div>
      <p>
        After {steps} updates, the network predicts {(values[4] * 100).toFixed(1)}% probability of a 1.
      </p>
      <label className="slider">
        Learning rate
        <input
          type="range"
          min=".1"
          max="3"
          step=".1"
          value={rate}
          onChange={(e) => speed(+e.target.value)}
        />
        {rate}
      </label>
      <div className="actions">
        <button onClick={() => step(1)}>Step</button>
        <button onClick={() => step(100)}>Train 100</button>
        <button disabled={!steps} onClick={() => push(history.slice(0, -1))}>
          Undo
        </button>
        <button onClick={reset}>Reset</button>
      </div>
    </section>
  )
}
