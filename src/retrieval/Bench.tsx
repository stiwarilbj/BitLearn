import { useState } from 'react'
import {
  archive,
  intersect,
  suggest,
  modes,
  indexText,
  retrieve,
  jump,
  routes,
  evaluate,
  trace,
  replay,
  type Mode,
} from './models'
import './studio.css'
import { Surface } from '../sims/Surface'
import { Slide } from '../sims/kit'
import { examples, frame } from './experiments'
import { RetrievalFrame } from './Frame'
function Stats({ items }: { items: [string, number | string][] }) {
  return (
    <div className="nn-measures" aria-live="polite">
      {items.map(([label, value]) => (
        <span key={label}>
          {label}
          <b>{value}</b>
        </span>
      ))}
    </div>
  )
}
function Options<T extends string>({
  names,
  value,
  set,
}: {
  names: readonly T[]
  value: T
  set: (v: T) => void
}) {
  return (
    <div className="nn-bar">
      {names.map((n) => (
        <button className="sim-do" key={n} aria-pressed={value === n} onClick={() => set(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}

const fmt = (n: number) => +n.toFixed(3)
const pct = (n: number) => +(n * 100).toFixed(2) + '%'
const colors = ['#ffcd58', '#64dfbb', '#9dcaff', '#c3a7ff', '#ff9985']
const color = (i: number) => colors[i % colors.length]

function Intersection({ terms }: { terms: ReturnType<typeof retrieve>['terms'] }) {
  const [step, seek] = useState(1)
  const [a, b] = terms.map((term) => Array.from(term.list.keys()))
  if (!a.length || !b.length) return null
  const steps = intersect(a, b)
  const { i, j, common } = steps[step - 1]
  return (
    <details className="ir-grade">
      <summary>Trace the intersection</summary>
      <div className="nn-lab">
        <Slide
          label="Comparison"
          min={1}
          max={steps.length}
          value={step}
          set={seek}
          off={steps.length === 1}
        />
        {[a, b].map((list, n) => (
          <div className="ir-pointers" key={n}>
            <strong>{terms[n].word}</strong>
            {list.map((id, pos) => (
              <span
                key={id}
                aria-current={pos === (n ? j : i)}
                style={{ background: pos === (n ? j : i) ? color(n) : undefined }}
              >
                P{id + 1}
              </span>
            ))}
          </div>
        ))}
        <div aria-live="polite">
          {a[i] === b[j]
            ? 'Same page. Keep P' + (a[i] + 1) + ' and move both pointers.'
            : 'Skip P' + (Math.min(a[i], b[j]) + 1) + '. The other list has already passed it.'}
          {step === steps.length ? ' One list ends here.' : ''}
        </div>
        <strong>Kept so far · {common.map((id) => 'P' + (id + 1)).join(', ') || 'none'}</strong>
      </div>
    </details>
  )
}

function Catalog({ scoring }: { scoring: boolean }) {
  const [query, ask] = useState('blue moon'),
    [text, edit] = useState(archive)
  const [mode, select] = useState<Mode>('Any'),
    [gap, allow] = useState(0)
  const [k, K] = useState(1.2),
    [b, B] = useState(0.75)
  const index = indexText(text),
    { terms, hits } = retrieve(index, query, mode, gap, k, b)
  const hint = suggest(index, query)
  const baseline = retrieve(index, query, mode, gap).hits
  const max = Math.max(0.001, hits[0]?.score || 0, baseline[0]?.score || 0)
  const reset = () => {
    ask('blue moon')
    edit(archive)
    select('Any')
    allow(0)
    K(1.2)
    B(0.75)
  }
  return (
    <div className="nn-lab">
      <div className="ir-fields">
        <label>
          Query
          <input type="search" value={query} maxLength={60} onChange={(e) => ask(e.target.value)} />
        </label>
        <button className="sim-do" onClick={reset}>
          Reset archive
        </button>
      </div>
      {hint && (
        <div className="nn-bar">
          <small>
            {hint.missing} → {hint.best} · {hint.cost} {hint.cost === 1 ? 'edit' : 'edits'}
          </small>
          <button className="sim-do" onClick={() => ask(hint.query)}>
            Try {hint.query}
          </button>
        </div>
      )}
      <Options names={modes} set={select} value={mode} />
      {mode === 'Phrase' && (
        <Slide label="Extra words per gap" value={gap} set={allow} min={0} max={5} />
      )}
      <small>
        {mode === 'Phrase'
          ? 'Require words in order, with at most the allowed skips between each pair.'
          : mode === 'Any'
            ? 'Keep a page if at least one term appears.'
            : 'Require all distinct terms in any order.'}{' '}
        Edit the archive and switch between Search and Scoring to follow the same results.
      </small>
      {scoring && (
        <div className="nn-two">
          <Slide label="Saturation k1" min={0} max={4} step={0.1} value={k} set={K} />
          <Slide label="Length weight b" min={0} max={1} step={0.05} value={b} set={B} />
        </div>
      )}
      <div className="nn-two ir-index">
        <label>
          Archive · one page per line
          <textarea rows={9} maxLength={640} value={text} onChange={(e) => edit(e.target.value)} />
        </label>
        <div>
          <b>{scoring ? 'Rarity · once per term' : 'Postings · page [positions]'}</b>
          {terms.map(({ word, list, idf }, i) => (
            <div key={word} className="ir-term">
              <mark style={{ background: color(i) }}>{word}</mark>
              {scoring
                ? list.size + ' of ' + index.docs.length + ' · IDF ' + fmt(idf)
                : list.size
                  ? Array.from(list, ([id, ns]) => 'P' + (id + 1) + ' [' + ns.join(', ') + ']').join(
                      '  ·  ',
                    )
                  : 'No postings'}
            </div>
          ))}
          <small>
            Words and numbers use lowercase. Lines without tokens drop out. Positions start at one.
          </small>
        </div>
      </div>
      <Stats
        items={[
          ['Indexed', index.docs.length],
          ['Mean words', fmt(index.average)],
          ['Results', hits.length],
        ]}
      />
      {scoring && (
        <small>
          Gray tracks show the default scores at k1 = 1.2 and b = 0.75. Each color adds IDF × frequency
          × (k1 + 1) / (frequency + scale). Scale is k1 × (1 − b + b × words / mean words). Repeated
          query terms score once.
        </small>
      )}
      {!scoring && mode === 'All' && terms.length === 2 && (
        <Intersection key={JSON.stringify([query, text])} terms={terms} />
      )}
      {!hits.length && (
        <div className="nn-note">
          {terms.length
            ? 'No match. Check term positions or widen the query.'
            : 'Enter a word from the archive.'}
        </div>
      )}
      <div className="ir-results">
        {hits.map(({ id, doc, parts, score, scale }, rank) => {
          const old = baseline.findIndex((t) => t.id === id)
          return (
            <div className="ir-hit" key={id}>
              <b>P{id + 1}</b>
              <div>
                {doc.map((word, n) => {
                  const i = terms.findIndex((t) => t.word === word)
                  return (
                    <span key={n}>
                      {i === -1 ? word : <mark style={{ background: color(i) }}>{word}</mark>}{' '}
                    </span>
                  )
                })}
                {scoring && (
                  <>
                    <div className="ir-meter">
                      <span style={{ width: pct(baseline[old].score / max), background: '#a6afc0' }} />
                    </div>
                    <div className="ir-meter">
                      {parts.map((v, i) => (
                        <span key={i} style={{ width: pct(v / max), background: color(i) }} />
                      ))}
                    </div>
                    <small>
                      Rank {old + 1} → {rank + 1} · scale {fmt(scale)} ·{' '}
                      {parts.map((v, i) => terms[i].word + ' ' + fmt(v)).join(' + ')}
                    </small>
                  </>
                )}
              </div>
              <b>{fmt(score)}</b>
            </div>
          )
        })}
      </div>
      {!scoring && (
        <small>
          Results descend by BM25 score. Equal scores use page order. Highlights show query terms,
          including occurrences outside a matching phrase.
        </small>
      )}
    </div>
  )
}
const sites = ['Atlas', 'Blog', 'Chart', 'Diary']
const coords = [
  [66, 51],
  [254, 51],
  [254, 211],
  [66, 211],
]
const uniform = [0.25, 0.25, 0.25, 0.25]
function Links() {
  const [links, rewire] = useState(routes),
    [d, setD] = useState(0.85),
    [from, choose] = useState('Atlas')
  const [state, save] = useState({ step: 0, mass: uniform })
  const reset = () => save({ step: 0, mass: uniform })
  const next = jump(links, state.mass, d)
  const advance = (steps: number) => {
    let mass = state.mass
    for (let i = 0; i < steps; i++) mass = jump(links, mass, d)
    save({ step: state.step + steps, mass })
  }
  const source = sites.indexOf(from)
  return (
    <div className="nn-lab">
      <small>
        Choose a source, then toggle its outgoing links. A page with no exits distributes its share
        equally. Editing starts a fresh walk.
      </small>
      <div className="nn-two">
        <svg
          viewBox="0 0 320 262"
          role="img"
          aria-label={links
            .map(
              (list, i) => sites[i] + ' links to ' + (list.map((n) => sites[n]).join(', ') || 'none'),
            )
            .join('. ')}
        >
          <rect width="320" height="262" rx="18" fill="#edf3ff" />
          {links.map((list, i) =>
            list.map((j) => {
              const [x, y] = coords[i],
                [u, v] = coords[j],
                a = Math.atan2(v - y, u - x),
                length = Math.hypot(u - x, v - y) - 44
              return (
                <g
                  key={i + '-' + j}
                  transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}
                  fill={i === source ? '#027965' : '#4c6092'}
                >
                  <rect x="36" y="5" width={length - 41} height="4" />
                  <path d={`M${length} 7l-14 -8v16z`} />
                </g>
              )
            }),
          )}
          {coords.map(([x, y], i) => (
            <g key={i} fill="#18223a" textAnchor="middle" fontWeight="bold" fontSize="14">
              <circle
                cx={x}
                cy={y}
                r={39}
                fill={i === source ? '#ffce56' : '#fff'}
                stroke="#18223a"
                strokeWidth={2}
              />
              <text x={x} y={y - 3}>
                {sites[i]}
              </text>
              <text x={x} y={y + 16} fontSize={13}>
                {pct(state.mass[i])}
              </text>
            </g>
          ))}
        </svg>
        <div className="nn-lab">
          <Options names={sites} value={from} set={choose} />
          <b>{from} links to</b>
          <div className="nn-bar">
            {sites.map(
              (s, j) =>
                j !== source && (
                  <button
                    key={s}
                    className="sim-do"
                    aria-pressed={links[source].includes(j)}
                    onClick={() => {
                      rewire(
                        links.map((row, i) =>
                          i !== source
                            ? row
                            : row.includes(j)
                              ? row.filter((v) => v !== j)
                              : [...row, j],
                        ),
                      )
                      reset()
                    }}
                  >
                    To {s}
                  </button>
                ),
            )}
          </div>
          <Slide
            label="Follow probability"
            min={0}
            max={1}
            step={0.05}
            value={d}
            set={(v) => {
              setD(v)
              reset()
            }}
          />
        </div>
      </div>
      <div className="nn-bar">
        <button className="sim-do" onClick={() => advance(1)}>
          One step
        </button>
        <button className="sim-do" onClick={() => advance(20)}>
          20 steps
        </button>
        <button
          className="sim-do"
          onClick={() => {
            rewire(routes)
            setD(0.85)
            choose('Atlas')
            reset()
          }}
        >
          Reset links
        </button>
      </div>
      <strong aria-live="polite">Step {state.step} · next distribution</strong>
      {next.map((v, i) => (
        <div key={i} className="ir-hit">
          <b>{sites[i]}</b>
          <div className="ir-meter">
            <span style={{ background: color(i), width: pct(v) }} />
          </div>
          {pct(v)}
        </div>
      ))}
      <small>
        Each visitor follows a link with probability {d} and otherwise jumps uniformly. At 100%
        following, a cycle can keep the distribution oscillating.
      </small>
    </div>
  )
}

const labels = ['Moon calendar', 'Telescope shop', 'Exposure guide', 'Lens review', 'Full tutorial']
const original = [1, 0, 2, 0, 3].map((grade, i) => ({ label: labels[i], grade }))
function Judge() {
  const [rows, setRows] = useState(original),
    [cut, change] = useState(3)
  const { ap, ndcg, precision, recall, parts, best, ideal } = evaluate(
    rows.map((r) => r.grade),
    cut,
  )
  const move = (i: number, j: number) => {
    const copy = rows.slice()
    copy.splice(j, 0, ...copy.splice(i, 1))
    setRows(copy)
  }
  return (
    <div className="nn-lab">
      <b>Query · how to photograph the moon</b>
      <small>
        Grade each page from 0 (irrelevant) to 3 (complete answer). Move results through the cutoff or
        raise it. Each positive grade counts as a hit.
      </small>
      <Slide label="Results shown" min={1} max={5} value={cut} set={change} />
      <Stats
        items={[
          ['Precision', fmt(precision)],
          ['Recall', fmt(recall)],
          ['AP', fmt(ap)],
          ['nDCG', fmt(ndcg)],
        ]}
      />
      {rows.map(({ label, grade }, i) => (
        <div key={label} className={'ir-grade' + (i >= cut ? ' ir-below' : '')}>
          <div className="ir-fields">
            <strong>
              {i + 1}. {label}
            </strong>
            <div className="nn-bar">
              <select
                aria-label={'Grade ' + label}
                value={grade}
                onChange={(e) =>
                  setRows(rows.map((row, j) => (j === i ? { label, grade: +e.target.value } : row)))
                }
              >
                {[0, 1, 2, 3].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <button
                className="sim-do"
                disabled={!i}
                aria-label={'Promote ' + label}
                onClick={() => move(i, i - 1)}
              >
                ↑
              </button>
              <button
                className="sim-do"
                disabled={i === 4}
                aria-label={'Demote ' + label}
                onClick={() => move(i, i + 1)}
              >
                ↓
              </button>
            </div>
          </div>
          {i < cut ? (
            <>
              <div className="ir-meter">
                <span style={{ background: color(1), width: pct(parts[i] / 7) }} />
              </div>
              <div className="ir-meter">
                <span style={{ background: color(0), width: pct(best[i] / 7) }} />
              </div>
              <small>
                Gain {fmt(parts[i])} · ideal {fmt(best[i])} (grade {ideal[i]})
              </small>
            </>
          ) : (
            <small>Below cutoff</small>
          )}
        </div>
      ))}
      <div className="nn-bar">
        <button
          className="sim-do"
          onClick={() => setRows(rows.slice().sort((a, b) => b.grade - a.grade))}
        >
          Ideal order
        </button>
        <button
          className="sim-do"
          onClick={() => {
            setRows(original)
            change(3)
          }}
        >
          Reset grades
        </button>
      </div>
      <small>
        Green shows discounted gain. Gold shows the best ordering. nDCG divides the green total by the
        gold total. Average precision (AP) credits precision at each hit divided by all relevant pages,
        including hidden hits. Empty denominators score zero here.
      </small>
    </div>
  )
}
function Serving() {
  const [seq, type] = useState(trace),
    [capacity, set] = useState(2),
    [step, seek] = useState(6)
  const all = replay(seq, capacity),
    now = all[step - 1]
  return (
    <div className="nn-lab">
      <label>
        Request trace · A to Z
        <input
          type="text"
          value={seq}
          maxLength={30}
          onChange={(e) => {
            const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, '')
            type(v)
            seek(v.length)
          }}
        />
      </label>
      <small>
        Each letter is a complete search key. Tap a request to replay up to it. Green reuses an answer,
        amber runs the search again.
      </small>
      <Slide label="Cache capacity" min={1} max={9} value={capacity} set={set} />
      <div className="ir-seq">
        {all.map(({ key, hit }, i) => (
          <button
            className="sim-do"
            aria-label={'Request ' + (i + 1) + ' ' + key}
            key={i}
            aria-current={i === step - 1}
            style={i >= step ? {} : { background: hit ? color(1) : color(0), color: '#18223a' }}
            onClick={() => seek(i + 1)}
          >
            {key}
          </button>
        ))}
      </div>
      <Stats
        items={[
          ['Requests', step],
          ['Hits', now?.hits ?? 0],
          ['Misses', step - (now?.hits ?? 0)],
          ['Evicted', now?.evicted ?? 'None'],
        ]}
      />
      <div className="ir-grade">
        <strong>
          {now
            ? now.key + (now.hit ? ' found · move to newest' : ' missing · insert at newest')
            : 'Empty cache'}
        </strong>
        <div className="ir-seq">
          {Array.from({ length: capacity }, (_, i) => (
            <b key={i}>{now?.queue[i] ?? '·'}</b>
          ))}
        </div>
        <small>Oldest → newest · dots are free slots</small>
      </div>
      <div className="nn-bar">
        <button className="sim-do" onClick={() => seek(0)}>
          Restart
        </button>
        <button className="sim-do" onClick={() => seek(step - 1)} disabled={!step}>
          Previous request
        </button>
        <button className="sim-do" disabled={step === seq.length} onClick={() => seek(step + 1)}>
          Next request
        </button>
        <button className="sim-do" onClick={() => seek(seq.length)}>
          Finish trace
        </button>
      </div>
      <small>
        Changing capacity replays the prefix from an empty cache. Find the smallest size that keeps B
        until the last request.
      </small>
    </div>
  )
}
const tabs = ['Response map', 'Search', 'Scoring', 'Links', 'Judge', 'Serving'] as const
export default function Bench({ set }: { set: { index?: number } }) {
  const [tab, select] = useState<(typeof tabs)[number]>(set.index == null ? 'Search' : 'Response map')
  const [index, pick] = useState(set.index ?? 0)
  return (
    <div className="nn-bench ir-lab">
      <Options names={tabs} value={tab} set={select} />
      <div hidden={tab !== 'Response map'}>
        {set.index == null && (
          <div className="nn-bar">
            <select aria-label="Experiment" value={index} onChange={(e) => pick(+e.target.value)}>
              {examples.map((v, i) => (
                <option key={i} value={i}>
                  {i + 1}. {v.metric}
                </option>
              ))}
            </select>
          </div>
        )}
        <Surface
          key={index}
          sample={examples[index]}
          render={(r, c) => <RetrievalFrame {...frame(index, r, c)} />}
        />
      </div>
      <div hidden={tab !== 'Search' && tab !== 'Scoring'}>
        <Catalog scoring={tab === 'Scoring'} />
      </div>
      <div hidden={tab !== 'Links'}>
        <Links />
      </div>
      <div hidden={tab !== 'Judge'}>
        <Judge />
      </div>
      <div hidden={tab !== 'Serving'}>
        <Serving />
      </div>
    </div>
  )
}
