import { useState } from 'react'
import { Dices, Play, Plus, RotateCcw } from 'lucide-react'
import { Figure, Slider, Switches } from '../llm/Visual'
import {
  bars,
  bits,
  budget,
  curve,
  fan,
  fmt,
  nums,
  pct,
  probs,
  sample,
  softmax,
  sum,
} from '../llm/model'
import { bpe, fit, forward, memory, vocabulary } from '../llm/math'
import type { Widget } from './model'
import { follow, passage } from './tally'

const Chips = ({ items, pick, on }: { items: string[]; pick: (i: number) => void; on?: number }) => (
  <Switches items={items} index={on ?? -1} change={pick} />
)
const Field = ({ label, value, set }: { label: string; value: string; set: (s: string) => void }) => (
  <label className="rd-field">
    {label}
    <input value={value} maxLength={18} spellCheck={false} onChange={(e) => set(e.target.value)} />
  </label>
)

function Tally() {
  const [word, type] = useState('the')
  const key = word.trim().toLowerCase()
  const rows = follow(key).slice(0, 5)
  const total = sum(follow(key).map((r) => r[1]))
  return (
    <>
      <p className="rd-passage">
        {passage.split(' ').map((w, i, all) => (
          <span key={i} className={all[i - 1] === key ? 'next' : w === key ? 'seen' : ''}>
            {w}{' '}
          </span>
        ))}
      </p>
      <Field label="Type a word" value={word} set={type} />
      <Chips
        items={['the', 'rain', 'cat', 'sat', 'umbrella']}
        on={-1}
        pick={(i) => type(['the', 'rain', 'cat', 'sat', 'umbrella'][i])}
      />
      {rows.length ? (
        <Figure
          frame={probs(
            rows.map((r) => r[0]),
            rows.map((r) => r[1] / total),
            '“' +
              key +
              '” was followed by another word ' +
              total +
              (total === 1 ? ' time' : ' times') +
              ' in this passage',
          )}
        />
      ) : (
        <p className="rd-empty">No tally for “{key || '…'}”. This model never read it.</p>
      )}
    </>
  )
}

// The word counts follow the worked example in Sennrich et al. (2016).
const corpus = ['low '.repeat(5), 'lower '.repeat(2), 'newest '.repeat(6), 'widest '.repeat(3)].join('')
function Tokenize() {
  const [word, type] = useState('lowest'),
    [steps, set] = useState(0)
  const m = bpe(corpus, word || 'a', steps)
  const pieces = m.encoded.flat()
  return (
    <>
      <Field label="Type a word" value={word} set={type} />
      <div className="lm-ribbon">
        {pieces.map((p, i) => (
          <span key={i}>
            <b style={{ background: ['#97baff', '#ffc955', '#65dda9', '#fc9787'][i % 4] }}>{p}</b>
          </span>
        ))}
      </div>
      <p className="rd-readout" aria-live="polite">
        {pieces.length} {pieces.length === 1 ? 'token' : 'tokens'}.{' '}
        {m.rules.length
          ? 'Last merge learned: ' + m.rules.at(-1)
          : 'No merges yet, so every letter stands alone.'}
      </p>
      <Slider label="Merges learned" max={7} value={steps} change={set} />
    </>
  )
}

const pieces = [
  ['A common word', 'the', 'the'],
  ['A longer word', 'unhappiness', 'un|happi|ness'],
  ['A made-up word', 'blorptastic', 'bl|orp|t|astic'],
  ['A typo', 'langauge', 'lang|auge'],
  ['A number', '48217', '482|17'],
]
function Pieces() {
  const [i, set] = useState(0)
  const parts = pieces[i][2].split('|')
  return (
    <>
      <Chips items={pieces.map((p) => p[0])} on={i} pick={set} />
      <div className="rd-cut" aria-live="polite">
        {parts.map((p, k) => (
          <b key={p + k} style={{ background: ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593'][k] }}>
            {p}
          </b>
        ))}
      </div>
      <p className="rd-readout">
        “{pieces[i][1]}” becomes {parts.length} {parts.length === 1 ? 'piece' : 'pieces'} in this example
        split.
      </p>
    </>
  )
}

const sentence = ['The', 'dog', 'chased', 'the', 'ball', 'because', 'it', 'rolled']
// Hand-picked weights for the picture. The caption says so.
const looks: Record<number, number[]> = {
  1: [0.35, 0.65],
  2: [0.05, 0.72, 0.23],
  4: [0.03, 0.12, 0.4, 0.2, 0.25],
  6: [0.02, 0.18, 0.08, 0.05, 0.52, 0.05, 0.1],
  7: [0.01, 0.06, 0.08, 0.03, 0.34, 0.06, 0.28, 0.14],
}
function Picker() {
  const [i, set] = useState(6)
  const v = looks[i] ?? nums(i + 1).map(() => 1 / (i + 1))
  const top = v
    .map((p, j) => [p, j])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 4)
    .map((p) => p[1])
    .sort((a, b) => a - b)
  return (
    <>
      <Chips items={sentence} on={i} pick={set} />
      <Figure
        frame={fan(
          top.map((j) => sentence[j]),
          0,
          top.map((j) => v[j]),
          'Tap a word. Up to four earlier positions are shown. Example weights.',
          sentence[i],
        )}
      />
    </>
  )
}

const menu = ['sunny', 'rainy', 'windy', 'purple']
function Draws() {
  const [t, set] = useState(1),
    [seen, add] = useState<number[]>([])
  const p = softmax([2.2, 1.6, 0.9, -1.4], t)
  const draw = (n: number) =>
    add((old) => [...old, ...nums(n).map(() => sample(p, Math.random()))].slice(-200))
  return (
    <>
      <p className="rd-readout">Tomorrow will be…</p>
      <Figure frame={probs(menu, p, 'The model’s chances at temperature ' + fmt(t))} />
      <Slider
        label="Temperature"
        min={0.2}
        max={2}
        step={0.2}
        value={t}
        change={(x) => {
          set(+x.toFixed(1))
          add([])
        }}
      />
      <div className="lm-lab-actions">
        <button onClick={() => draw(1)}>
          <Dices />
          Draw one
        </button>
        <button onClick={() => draw(20)}>Draw 20</button>
      </div>
      <div className="rd-draws" aria-live="polite">
        {menu.map((m, i) => (
          <span key={m}>
            <b>{seen.filter((s) => s === i).length}</b>
            {m}
          </span>
        ))}
      </div>
    </>
  )
}

function Surprise() {
  const [p, set] = useState(50)
  const cost = bits(p / 100)
  return (
    <>
      <div className="rd-surprise" aria-live="polite">
        <span style={{ fontSize: 1.6 + cost * 0.34 + 'em' }}>
          {cost < 1.01 ? '🙂' : cost < 3.4 ? '😯' : '😱'}
        </span>
        <b>
          {fmt(cost)} {cost === 1 ? 'bit' : 'bits'} of surprise
        </b>
      </div>
      <Slider label="Chance given to the word that came" min={1} max={100} value={p} change={set} />
      <Figure
        frame={curve(
          nums(20).map((i) => bits((i + 1) / 20)),
          Math.max(0, Math.round(p / 5) - 1),
          'Surprise falls as the chance rises. The left edge is 5% and the right edge is 100%.',
          'Point',
        )}
      />
    </>
  )
}

function Cache() {
  const [n, set] = useState(1),
    [keep, use] = useState(1)
  const line = ['Once', 'upon', 'a', 'time', 'a', 'fox', 'found', 'a']
  const work = keep ? n : (n * (n + 1)) / 2
  return (
    <>
      <Switches items={['Start over each time', 'Keep a cache']} index={keep} change={use} />
      <div className="rd-cache">
        {line.map((w, i) => (
          <span key={i} className={i === n - 1 ? 'new' : i < n ? (keep ? 'kept' : 'new') : ''}>
            {i < n ? w : ''}
          </span>
        ))}
      </div>
      <p className="rd-readout" aria-live="polite">
        This step computed {keep ? 1 : n}{' '}
        {keep || n === 1 ? 'key and value pair' : 'key and value pairs'}. Total so far: {work}.
      </p>
      <div className="lm-lab-actions">
        <button className="primary" disabled={n === line.length} onClick={() => set(n + 1)}>
          <Plus />
          Next token
        </button>
        <button onClick={() => set(1)}>
          <RotateCcw />
          Restart
        </button>
      </div>
      <Figure
        frame={budget(
          'Cache for this chat|Everything else',
          [memory(32, 8, 128, 2, n * 512, 1) / 1024, 4],
          8,
          'At 512 tokens per box, in a model with 32 layers, 8 key-value heads and 16-bit values. GiB',
        )}
      />
    </>
  )
}

function Reader() {
  const [ids, set] = useState([0, 1])
  const m = forward(ids)
  const best = m.prob.indexOf(Math.max(...m.prob))
  return (
    <>
      <div className="rd-box">
        <p className="typed">{ids.map((i) => vocabulary[i]).join(' ')} …</p>
      </div>
      <Figure
        frame={probs(
          vocabulary,
          m.prob,
          'Most likely next: ' + vocabulary[best] + ', at ' + pct(m.prob[best]),
        )}
      />
      <div className="lm-lab-actions">
        {vocabulary.slice(0, 5).map((w, i) => (
          <button key={w} disabled={ids.length > 6} onClick={() => set([...ids, i])}>
            <Plus />
            {w}
          </button>
        ))}
        <button disabled={ids.length < 2} onClick={() => set(ids.slice(0, -1))}>
          Undo
        </button>
      </div>
    </>
  )
}

function Train() {
  const [steps, set] = useState(0)
  const m = fit(0, 0.6, steps)
  const names = ['the', 'cat', 'dog', 'END']
  return (
    <>
      <Figure
        frame={probs(
          names,
          m.prob[0],
          'What the model expects after “the”. The text says cat 75%, dog 25%.',
        )}
      />
      <div className="lm-lab-actions">
        <button className="primary" disabled={steps >= 60} onClick={() => set(steps + 1)}>
          <Play />
          One step
        </button>
        <button disabled={steps >= 60} onClick={() => set(Math.min(60, steps + 10))}>
          Ten steps
        </button>
        <button onClick={() => set(0)}>
          <RotateCcw />
          Forget
        </button>
      </div>
      <Figure
        frame={bars(
          'Loss at start|Loss now',
          [m.history[0], m.history[steps]],
          'After ' + steps + ' updates. Lower is better.',
        )}
      />
    </>
  )
}

const parts = {
  tally: Tally,
  tokenize: Tokenize,
  picker: Picker,
  draws: Draws,
  surprise: Surprise,
  cache: Cache,
  reader: Reader,
  train: Train,
  pieces: Pieces,
}
export function Live({ w }: { w: Widget }) {
  const Part = parts[w.widget]
  return (
    <section className="lm-demo rd-live" data-widget={w.widget}>
      <Part />
    </section>
  )
}
