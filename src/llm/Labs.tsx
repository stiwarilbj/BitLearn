import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import { labMenu, labPath } from './course'
import {
  bars,
  budget,
  curve,
  fan,
  fmt,
  heat,
  pct,
  probs,
  ribbon,
  sample,
  softmax,
  sum,
  truncate,
  type Frame,
} from './model'
import {
  bpe,
  copyRead,
  trainCopy,
  embeddings,
  fit,
  forward,
  queryW,
  keyW,
  valueW,
  upW,
  downW,
  outputW,
  vocabulary,
  memory,
} from './math'
import { Figure, Slider, Switches } from './Visual'

const axis = 'x|y|z'
const labels = ['the', 'cat', 'dog', 'END']
const format = (v: number[]) => '[' + v.map(fmt).join(', ') + ']'
function Timeline({
  step,
  max,
  change,
  delay = 1600,
}: {
  step: number
  max: number
  change: (x: number) => void
  delay?: number
}) {
  const [playing, play] = useState(false)
  useEffect(() => {
    if (!playing) return
    if (step >= max) {
      play(false)
      return
    }
    const timer = setTimeout(() => change(step + 1), delay)
    return () => clearTimeout(timer)
  }, [step, max, playing, change, delay])
  return (
    <div className="lm-lab-actions">
      <button
        disabled={!step}
        onClick={() => {
          play(false)
          change(step - 1)
        }}
      >
        <ArrowLeft />
        Back
      </button>
      <button
        className="primary"
        disabled={!max}
        onClick={() => {
          if (step === max) change(0)
          play(!playing)
        }}
      >
        {playing ? (
          <>
            <Pause />
            Pause
          </>
        ) : (
          <>
            <Play />
            Play
          </>
        )}
      </button>
      <button
        disabled={step >= max}
        onClick={() => {
          play(false)
          change(step + 1)
        }}
      >
        Step
        <ArrowRight />
      </button>
    </div>
  )
}

function Decoder() {
  const [ids, setIds] = useState([0, 1]),
    [stage, setStage] = useState(0),
    [power, setPower] = useState(1)
  const m = forward(ids, power),
    i = ids.length - 1
  const stages = [
    'Lookup',
    'Position',
    'Q, K, V',
    'Attention',
    'Mix',
    'Residual',
    'MLP',
    'Logits',
    'Predict',
  ]
  const winner = m.prob.indexOf(Math.max(...m.prob))
  const frames: Frame[] = [
    heat(
      m.tokens,
      axis,
      ids.map((id) => embeddings[id]),
      'Lookup rows · IDs ' + ids.join(', '),
    ),
    heat(m.tokens, axis, m.h, 'Last position offset · ' + format(m.positions[i])),
    heat(['Q', 'K', 'V'], axis, [m.q[i], m.k[i], m.v[i]], 'Normalized last input · ' + format(m.norm[i])),
    heat(
      m.tokens,
      m.tokens,
      m.weights.map((r, i) => r.map((w, j) => (j > i ? null : w))),
      'Each row attends to current and earlier columns',
    ),
    fan(m.tokens, i, m.weights[i], 'Mixed value · ' + format(m.mix[i])),
    heat(
      'Input|Update|Sum',
      axis,
      [m.h[i], m.mix[i].map((n) => n * power), m.residual[i]],
      'Update scale · ' + power,
    ),
    heat(m.tokens, axis, m.final, 'Last expanded features · ' + format(m.expanded[i])),
    bars(vocabulary, m.logits, 'Final normalized state · ' + format(m.last)),
    probs(vocabulary, m.prob, 'Greedy choice · ' + vocabulary[winner] + ' with ' + pct(m.prob[winner])),
  ]
  const explanations = [
    'Each ID selects one learned-style vector. This six-token teaching model uses fixed, hand-set matrices so every number can be inspected.',
    'Add [0.2 cos(i), 0, 0.2 sin(i)] to the embedding at index i. Changing the order changes which row receives each offset.',
    'Divide each row by its root mean square with ε = 0.00001 inside the square root. Multiply by three projection matrices. These are the final token’s query, key and value.',
    'Take each query’s dot products with the keys, divide by √3 and hide future columns. Apply softmax separately to each visible row.',
    'The last row supplies the weights. Multiply each source value by its weight and sum across the prefix. A wider link carries more mass.',
    'This single head uses an identity output projection. Add the scaled attention update to the input. Set its strength to zero to examine the skip path alone.',
    'Normalize the sum, expand from three to four features, clip negatives to zero, project down to three and add the result back to the residual.',
    'Normalize the last row. Each vocabulary logit is its dot product with a row of the output matrix. A negative logit is a valid score.',
    'Softmax turns the scores into probabilities. Append the most likely token to run the next step. Fixed weights can give odd or repetitive continuations.',
  ]
  return (
    <>
      <div className="lm-caption">Choose a prefix</div>
      <Switches
        items={['the', 'the cat', 'the dog', 'dog runs', 'cat sits']}
        index={['0', '01', '02', '23', '14'].indexOf(ids.join(''))}
        change={(x) => {
          setIds([[0], [0, 1], [0, 2], [2, 3], [1, 4]][x])
          setStage(0)
        }}
      />
      <Figure frame={ribbon('Input tokens', m.tokens, 'Current position · ' + i, [i])} />
      <Switches items={stages} index={stage} change={setStage} />
      <div className="lm-stage">
        <h2>
          {stage + 1} of 9 · {stages[stage]}
        </h2>
        <Figure frame={frames[stage]} />
        <p>{explanations[stage]}</p>
        {stage >= 5 && (
          <Slider
            label="Attention strength"
            value={power}
            min={0}
            max={2}
            step={0.25}
            change={setPower}
          />
        )}
        {stage === 8 && ids.at(-1) !== 5 && ids.length < 6 && (
          <div className="lm-lab-actions">
            <button
              onClick={() => {
                setIds([...ids, winner])
                setStage(0)
              }}
            >
              Append {vocabulary[winner]}
            </button>
          </div>
        )}
        {ids.at(-1) === 5 ? (
          <p>END was generated. Choose a new prefix to restart.</p>
        ) : (
          ids.length >= 6 && <p>Six-token limit reached. Choose a new prefix to restart.</p>
        )}
      </div>
      <Timeline step={stage} max={8} change={setStage} delay={3200} />
      <details>
        <summary>Inspect matrices and arithmetic</summary>
        <p>
          Each projection row produces one output by a dot product. Display values are rounded. The
          computation retains full precision.
        </p>
        <Figure frame={heat(vocabulary, axis, embeddings, 'Embedding table')} />
        <Figure frame={heat(m.tokens, axis, m.norm, 'Normalized inputs')} />
        {[queryW, keyW, valueW].map((w, j) => (
          <Figure key={j} frame={heat(axis, axis, w, ['Query', 'Key', 'Value'][j] + ' projection')} />
        ))}
        <Figure frame={heat(m.tokens, axis, m.v, 'Projected values')} />
        <Figure
          frame={heat(
            m.tokens,
            m.tokens,
            m.scores.map((r) => r.map((v) => (Number.isFinite(v) ? v : null))),
            'Scaled, masked scores before softmax',
          )}
        />
        <Figure frame={heat('1|2|3|4', axis, upW, 'MLP expansion')} />
        <Figure frame={heat(axis, '1|2|3|4', downW, 'MLP contraction')} />
        <Figure frame={heat(vocabulary, axis, outputW, 'Output matrix')} />
      </details>
    </>
  )
}
function Merges() {
  const [corpus, edit] = useState('low lower low lowest'),
    [word, write] = useState('lower'),
    [step, advance] = useState(0)
  const total = bpe(corpus, word, 12).rules.length
  const b = bpe(corpus, word, step),
    top = b.top.slice(0, 4)
  return (
    <>
      <div className="lm-fields">
        <label>
          Training text
          <input
            maxLength={90}
            type="text"
            value={corpus}
            onChange={(e) => {
              edit(e.target.value)
              advance(0)
            }}
          />
        </label>
        <label>
          Apply rules to
          <input maxLength={30} type="text" value={word} onChange={(e) => write(e.target.value)} />
        </label>
      </div>
      <p className="lm-hint">
        This character-level BPE example never merges across spaces. Ties go to the first pair seen. Try
        banana banana band.
      </p>
      <section className="lm-stage">
        <h2>
          Merge {step} of {total}
        </h2>
        <Figure
          frame={ribbon(
            'Current training pieces',
            b.words.flatMap((w, i) => (i ? ['·', ...w] : w)),
            b.rules.at(-1) ?? 'Count neighboring pairs in each word',
          )}
        />
        {top.length > 0 && (
          <Figure
            frame={bars(
              top.map((v) => v.pair.join(' + ')),
              top.map((v) => v.count),
              'Most frequent remaining pairs',
            )}
          />
        )}
        <Figure
          frame={ribbon(
            'Your text after these rules',
            b.encoded.flatMap((w, i) => (i ? ['·', ...w] : w)),
            b.encoded.flat().length + ' pieces, excluding spaces',
          )}
        />
      </section>
      <Timeline step={step} max={total} change={advance} />
      <p className="lm-hint">
        Apply the highest-frequency merge to every non-overlapping occurrence. The exercise stops at 12
        merges or when no pairs remain.
      </p>
      <ol>
        {b.rules.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ol>
    </>
  )
}

function Heads() {
  const [row, setRow] = useState(2),
    [mask, setMask] = useState(true),
    [head, setHead] = useState(0),
    [boost, setBoost] = useState(1)
  const words = ['A', 'small', 'bird', 'can', 'fly']
  const points = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [2, 2],
  ]
  const grid = points.map(([x, y], i) =>
    softmax(
      points.map(([a, b], j) =>
        mask && j > i
          ? -Infinity
          : ((head === 0 ? x * a + y * b : (x - y) * a + (x + y) * b) * boost) / Math.sqrt(2),
      ),
    ),
  )
  const weights = grid[row]
  const [x, y] = points[row]
  return (
    <>
      <div className="lm-caption">Pick a query position</div>
      <Switches items={words} index={row} change={setRow} />
      <section className="lm-stage">
        <Figure frame={fan(words, row, weights, 'Future mass · ' + pct(sum(weights.slice(row + 1))))} />
        <Switches items={['Causal mask', 'No mask']} index={mask ? 0 : 1} change={(x) => setMask(!x)} />
        <div className="lm-caption">Query projection</div>
        <Switches items={['Head A · identity', 'Head B · mix axes']} index={head} change={setHead} />
        <Slider label="Query strength" min={0} max={4} step={0.25} value={boost} change={setBoost} />
        <div className="lm-math">
          Query · {format((head ? [x - y, x + y] : [x, y]).map((v) => v * boost))}
        </div>
      </section>
      <Figure
        frame={heat(
          words,
          words,
          grid.map((v, i) => v.map((w, j) => (mask && j > i ? null : w))),
          'Attention probabilities · rows query columns',
        )}
      />
      <Figure frame={heat(words, 'x|y', points, 'Fixed input and key vectors')} />
      <p>
        Head A reads [x, y]. Head B uses [x − y, x + y]. Multiply the query by its strength and take dot
        products with keys, scaled by 1/√2. Turn off the mask at bird to see fly influence an earlier
        prediction.
      </p>
    </>
  )
}
function Sampler() {
  const [temp, temperature] = useState(1),
    [k, setK] = useState(4),
    [p, setP] = useState(100),
    [u, roll] = useState(63),
    [boost, setBoost] = useState(0)
  const tokens = ['tea', 'juice', 'water', 'soda']
  const logits = [2, 1.5, 1 + boost, 0.4],
    full = softmax(logits, temp),
    kept = truncate(full, k, p / 100)
  const chosen = sample(kept, u / 100)
  return (
    <>
      <div className="lm-fields">
        <Slider label="Temperature" min={0.25} max={3} step={0.25} value={temp} change={temperature} />
        <Slider label="Water logit boost" min={-2} max={3} step={0.25} value={boost} change={setBoost} />
        <Slider label="Top-k" min={1} max={4} value={k} change={setK} />
        <Slider label="Top-p %" min={1} max={100} value={p} change={setP} />
      </div>
      <section className="lm-stage">
        <h2>Sampled token · {tokens[chosen]}</h2>
        <Figure frame={probs(tokens, kept, 'After filtering · logits ' + format(logits))} />
        <div className="lm-draw">
          <div style={{ left: u + '%' }} />
        </div>
        <Figure
          frame={budget(
            tokens,
            kept.map((v) => v * 100),
            100,
            'Draw ' + fmt(u / 100) + ' falls in the ' + tokens[chosen] + ' interval',
          )}
        />
        <Slider label="Draw in hundredths" value={u} max={99} change={roll} />
        <div className="lm-lab-actions">
          <button onClick={() => roll((u + 1 + Math.floor(Math.random() * 99)) % 100)}>New draw</button>
        </div>
      </section>
      <Figure frame={probs(tokens, full, 'Before filtering · softmax(logits / T)')} />
      <p>
        Keep the same draw as you change temperature. Here top-k and the top-p prefix are computed from
        the same original distribution, then intersected and renormalized. Other implementations may apply
        filters in sequence.
      </p>
    </>
  )
}
function Training() {
  const [set, choose] = useState(0),
    [rate, learn] = useState(1),
    [step, go] = useState(0),
    [row, show] = useState(0)
  const m = fit(set, rate, step)
  return (
    <>
      <Switches
        items={['More cats', 'More dogs', 'Balanced']}
        index={set}
        change={(x) => {
          choose(x)
          go(0)
        }}
      />
      <Figure
        frame={heat(
          labels,
          labels,
          m.counts,
          'Training counts · row → successor. END transitions start another sentence.',
        )}
      />
      <Slider
        label="Learning rate"
        min={0.25}
        max={8}
        step={0.25}
        value={rate}
        change={(x) => {
          learn(x)
          go(0)
        }}
      />
      <div className="lm-stage">
        <h2>
          Step {step} · loss {fmt(m.history[step])} nats
        </h2>
        <Switches items={labels} index={row} change={show} />
        <Figure frame={probs(labels, m.prob[row], 'Next token after ' + labels[row])} />
        <Timeline step={step} max={40} change={go} delay={220} />
        <Slider label="Training steps" max={40} value={step} change={go} />
      </div>
      <Figure
        frame={curve(fit(set, rate, 40).history, step, 'Full-batch loss trajectory · 40 updates')}
      />
      <Figure frame={bars(labels, m.gradient[row], 'Current logit gradients for ' + labels[row])} />
      <p>
        This trainable bigram model learns one row of next-token scores per previous token. Each step
        subtracts the learning rate times the gradient of average cross-entropy. The row for “the” learns
        relative cat and dog counts. Change the dataset or rate to restart.
      </p>
    </>
  )
}

function Memory() {
  const [tokens, setTokens] = useState(8),
    [batch, setBatch] = useState(4),
    [heads, setHeads] = useState(8),
    [bytes, setBytes] = useState(2)
  const per = memory(32, heads, 128, bytes, tokens * 1024, 1)
  const max = Math.floor(8192 / per)
  return (
    <>
      <Slider label="Context × 1,024" min={1} max={32} value={tokens} change={setTokens} />
      <Slider label="Requests" min={1} max={16} value={batch} change={setBatch} />
      <div className="lm-caption">KV heads · 32 query heads</div>
      <Switches
        items={['1', '4', '8', '16', '32']}
        index={[1, 4, 8, 16, 32].indexOf(heads)}
        change={(i) => setHeads([1, 4, 8, 16, 32][i])}
      />
      <div className="lm-caption">Bytes per cached element</div>
      <Switches
        items={['1 byte', '2 bytes', '4 bytes']}
        index={[1, 2, 4].indexOf(bytes)}
        change={(i) => setBytes([1, 2, 4][i])}
      />
      <section className="lm-stage">
        <h2>
          {per * batch <= 8192 ? 'Fits' : 'Over budget'} · {fmt((per * batch) / 1024)} GiB of cache
        </h2>
        <Figure
          frame={budget(
            'Weights|Other|Cache',
            [6, 2, (per * batch) / 1024],
            16,
            '16 GiB device · ' + max + ' full-length requests fit by memory',
          )}
        />
        <Figure
          frame={bars(
            ['1 KV', '4 KV', '8 KV', '16 KV', '32 KV'],
            [1, 4, 8, 16, 32].map((h) => memory(32, h, 128, bytes, tokens * 1024, batch) / 1024),
            'Cache at the selected batch and context',
            ' GiB',
          )}
        />
      </section>
      <p className="lm-math">
        2 × 32 layers × {heads} heads × 128 features × {bytes} bytes × {tokens * 1024} positions = {per}{' '}
        MiB per request
      </p>
      <p>
        The two stored tensors are keys and values. This is a storage estimate for a dense cache with
        fixed reservations. It ignores padding, page metadata, shared prefixes, quantization scales and
        fragmentation. Head configurations represent different models.
      </p>
    </>
  )
}
function Copy() {
  const [query, ask] = useState(0),
    [layout, arrange] = useState(0),
    [omit, skip] = useState(0)
  const [step, go] = useState(0),
    [rate, setRate] = useState(4)
  const names = ['A', 'B', 'C'],
    values = ['pear', 'plum', 'lime']
  const count = 3 - omit
  const model = trainCopy(step, rate, count)
  const keys = layout === 2 ? [2, 0, 1] : [0, 1, 2],
    mapping = layout ? [1, 2, 0] : [0, 1, 2]
  const result = copyRead(model.attention, query, keys, mapping)
  const cards = keys.map((k) => names[k] + ' · ' + values[mapping[k]])
  const correct = values[result.target]
  return (
    <>
      <div className="lm-caption">Training queries</div>
      <Switches
        items={['A, B and C', 'Leave C out']}
        index={omit}
        change={(i) => {
          skip(i)
          go(0)
        }}
      />
      <Slider
        label="Learning rate"
        value={rate}
        max={8}
        min={1}
        change={(x) => {
          setRate(x)
          go(0)
        }}
      />
      <section className="lm-stage">
        <h2>
          Step {step} · training loss {fmt(model.loss)} nats
        </h2>
        <Switches items={['Read A', 'Read B', 'Read C']} index={query} change={ask} />
        <Figure
          frame={fan(
            cards,
            1,
            result.weights,
            'Target · ' + correct + ' with ' + pct(result.output[result.target]) + ' probability',
            'Read ' + names[query],
          )}
        />
        <Switches
          items={['Original cards', 'Rotate values', 'Reorder rotated cards']}
          index={layout}
          change={arrange}
        />
        <Timeline step={step} max={24} change={go} delay={400} />
        <Slider label="Head updates" value={step} max={24} change={go} />
      </section>
      <p>
        Press Play. Each update adjusts the query vectors. Once the head focuses on A, rotate the values.
        The answer should change from pear to plum. Reorder the cards to see whether the model follows the
        key or the position.
      </p>
      <Figure frame={probs(values, result.output, 'Weighted sum of the three one-hot values')} />
      <Figure
        frame={heat(
          names,
          names,
          model.attention,
          'Attention by query and key · columns always in A, B, C order',
        )}
      />
      <p>
        {omit
          ? 'C has no training examples. Its query stays at zero, so its three scores tie even if training loss is low.'
          : 'Read A, B and C each get one example per update. Try leaving C out, train again and inspect its row.'}
      </p>
      <Figure
        frame={curve(
          trainCopy(24, rate, count).history,
          step,
          'Average negative log probability of the requested value',
        )}
      />
      <details>
        <summary>Trace the gradient</summary>
        <p>
          Each input selects a row of the trainable query matrix. The keys are fixed unit vectors [1,0,0],
          [0,1,0] and [0,0,1]. A dot product with a key therefore picks one coordinate of the row.
        </p>
        <Figure frame={heat(names, 'x|y|z', model.weights, 'Learned query rows · start at zero')} />
        <p>
          Divide the three scores by √3 and apply softmax. Every card holds a distinct value, so the
          probability of a correct copy equals the attention weight on its key. Training minimizes the
          mean of −ln(that weight).
        </p>
        <Figure
          frame={heat(
            names,
            'x|y|z',
            model.gradient,
            'Change in mean loss per unit change in each coordinate',
          )}
        />
        <p>
          For a training row the gradient is (attention − one-hot target) / ({count} × √3). For{' '}
          {names[query]}, the next update subtracts {rate} × {format(model.gradient[query])} from{' '}
          {format(model.weights[query])}. Key and value projections stay fixed. This isolates one
          attention operation from the rest of a transformer.
        </p>
      </details>
    </>
  )
}

const labs = [Decoder, Merges, Heads, Sampler, Training, Memory, Copy]
export default function LanguageLabs({ index }: { index: number }) {
  const [, title, lead] = labMenu[index]
  const Lab = labs[index]
  const [revision, reset] = useState(0)
  return (
    <section className="page lm-lab">
      <div className="lm-lab-nav">
        <button onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <button onClick={() => reset(revision + 1)}>
          <RotateCcw />
          Reset lab
        </button>
      </div>
      <h1>{title}</h1>
      <p>{lead}</p>
      <Lab key={revision} />
      <a className="lm-link" href={labPath((index + 1) % labs.length)}>
        Next lab · {labMenu[(index + 1) % labs.length][1]} <ArrowRight />
      </a>
      <a className="lm-link" href="#large-language-models">
        Back to Large Language Models
      </a>
    </section>
  )
}
