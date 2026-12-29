import { useState } from 'react'
import { Slide } from '../sims/kit'

const pixels = Array.from({ length: 49 }, (_, i) => Number(i % 7 >= 3))
const presets = [
  [0, 0, 0, 0, 1, 0, 0, 0, 0],
  [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  [-1, -1, -1, 0, 0, 0, 1, 1, 1],
  [0, -1, 0, -1, 4, -1, 0, -1, 0],
]
export function Kernel() {
  const [image, draw] = useState(pixels),
    [weights, set] = useState(presets[1]),
    [at, select] = useState(12)
  const patch = (p: number) =>
    weights.map((_, i) => 7 * (Math.floor(p / 5) + Math.floor(i / 3)) + (p % 5) + (i % 3))
  const sum = (p: number) => patch(p).reduce((s, id, i) => s + image[id] * weights[i], 0)
  const field = patch(at)
  const values = Array.from({ length: 25 }, (_, p) => sum(p))
  const peak = Math.max(1, ...values.map(Math.abs))
  return (
    <div className="nn-lab">
      <p>
        Paint a binary image. Choose an output pixel to locate its three by three window. Change the
        filter by cycling its coefficients from −1 to 4.
      </p>
      <div className="nn-bar">
        {['Identity', 'Vertical edge', 'Horizontal edge', 'Sharpen'].map((label, n) => (
          <button key={n} className="sim-do" onClick={() => set(presets[n])}>
            {label}
          </button>
        ))}
        <button className="sim-do" onClick={() => draw(pixels)}>
          Reset image
        </button>
      </div>
      <div className="nn-two">
        <div>
          Input · 7 × 7
          <div className="nn-grid" style={{ gridTemplateColumns: 'repeat(7,1fr)' }}>
            {image.map((v, i) => (
              <button
                key={i}
                aria-label={'Pixel ' + (i + 1)}
                aria-pressed={!!v}
                className={field.includes(i) ? 'nn-window' : ''}
                onClick={() => draw(image.map((z, h) => (i === h ? 1 - z : z)))}
                style={{ background: v ? '#1c3066' : '#bfe9ff' }}
              />
            ))}
          </div>
        </div>
        <div>
          Response · 5 × 5
          <div className="nn-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
            {values.map((v, i) => (
              <button
                key={i}
                aria-label={'Response ' + (i + 1) + ' is ' + v}
                aria-pressed={i === at}
                onClick={() => select(i)}
                style={{
                  color: '#181528',
                  background:
                    'color-mix(in srgb,' +
                    (v < 0 ? '#f6938d' : '#57dcb2') +
                    ' ' +
                    (Math.abs(v) * 100) / peak +
                    '%,#f1f2f6)',
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="nn-two">
        <div className="nn-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', maxWidth: 170 }}>
          {weights.map((v, i) => (
            <button
              className="sim-do"
              key={i}
              aria-label={'Filter coefficient ' + (i + 1) + ' is ' + v}
              onClick={() => set(weights.map((w, h) => (h === i ? (v === 4 ? -1 : v + 1) : w)))}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="nn-note">
          Window {at + 1} · products
          <br />
          {field
            .map((n, h) => image[n] * weights[h])
            .join(' + ')
            .replaceAll('+ -', '− ')}
          <br />
          <b>Sum {sum(at)}</b>
        </div>
      </div>
      <small>
        Stride 1 · no padding · positive responses in green and negative in coral. The same nine weights
        are used at every location.
      </small>
    </div>
  )
}
export function Attention() {
  const tokens = ['birds', 'cross', 'the', 'lake']
  const [scores, set] = useState([1, 0, 2, 1]),
    [pos, position] = useState(2),
    [temp, temperature] = useState(1),
    [mask, causal] = useState(true)
  const [values, write] = useState([2, -2, 1, 0])
  const mass = scores.map((s, i) => (mask && i > pos ? 0 : Math.exp(s / temp)))
  const total = mass.reduce((a, b) => a + b, 0),
    shares = mass.map((m) => m / total)
  const context = shares.reduce((sum, w, i) => sum + w * values[i], 0)
  return (
    <div className="nn-lab">
      <p>
        Inspect one row of attention. Pick a query position, set its raw scores by hand and change the
        values it retrieves.
      </p>
      <div className="nn-bar">
        {tokens.map((word, i) => (
          <button className="sim-do" aria-pressed={pos === i} key={word} onClick={() => position(i)}>
            {word}
          </button>
        ))}
      </div>
      <button className="sim-do" aria-pressed={mask} onClick={() => causal(!mask)}>
        Causal mask {mask ? 'on' : 'off'}
      </button>
      <Slide label="Temperature" min={0.25} max={3} step={0.25} value={temp} set={temperature} />
      <div className="nn-note" aria-live="polite">
        Context for {tokens[pos]} · <b>{context.toFixed(3)}</b>
        <br />
        {shares
          .map((v, i) => (v * values[i]).toFixed(3))
          .join(' + ')
          .replaceAll('+ -', '− ')}
      </div>
      {tokens.map((word, i) => (
        <div key={word}>
          <b>
            {word} · {mask && i > pos ? 'masked' : (100 * shares[i]).toFixed(1) + '%'}
          </b>
          <div className="nn-meter">
            <div style={{ width: shares[i] * 100 + '%' }} />
          </div>
          <div className="nn-two">
            <Slide
              label={word + ' score'}
              value={scores[i]}
              set={(v) => set(scores.map((s, n) => (n === i ? v : s)))}
              min={-4}
              max={4}
            />
            <Slide
              label={word + ' value'}
              value={values[i]}
              set={(v) => write(values.map((s, n) => (n === i ? v : s)))}
              min={-4}
              max={4}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
