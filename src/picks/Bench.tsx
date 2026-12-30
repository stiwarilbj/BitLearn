import { useState } from 'react'
import { BookMark, Heart } from './Marks'
import { Surface } from '../sims/Surface'
import { Slide } from '../sims/kit'
import { examples, frame } from './experiments'
import { PickFrame } from './Frame'
import {
  books,
  rank,
  metrics,
  readers,
  historySeed,
  neighbors,
  ratings,
  seedFactors,
  fit,
  predict,
  rmse,
  trial,
} from './models'
import './studio.css'
const colors = [
  '#a99afa',
  '#ff8879',
  '#ffcc4c',
  '#8bd4fb',
  '#50cfaa',
  '#ffabcc',
  '#a7d5ff',
  '#feaa65',
  '#7fbbfa',
  '#96c8ff',
]
const pct = (v: number) => Math.round(v * 100) + '%'
const dec = (v: number) => v.toFixed(2)
const tags = ['Mystery', 'Travel', 'Nature']
function Cover({ id }: { id: number }) {
  return (
    <span className="pick-cover" style={{ background: colors[id] }}>
      <BookMark id={id} />
      <span>{books[id].title}</span>
    </span>
  )
}
function toggle(list: number[], i: number) {
  return list.includes(i) ? list.filter((j) => j !== i) : [...list, i]
}
function Shelf() {
  const [profile, change] = useState([8, 2, 1]),
    [personal, weight] = useState(70),
    [pool, limit] = useState(9),
    [diversity, cost] = useState(65)
  const [likes, like] = useState([0, 3, 4, 6, 9]),
    [show, reveal] = useState(false)
  const [saves, save] = useState<number[]>([])
  const taste = profile.map((n, j) => n + saves.reduce((s, i) => s + books[i].tags[j], 0))
  const baseline = rank(taste, personal, pool, 0)
  const ordered = rank(taste, personal, pool, diversity)
  return (
    <div className="nn-lab pick-lab">
      <small>
        Pick books to add their tags to this reader’s profile. Compare two ways to order the same
        pool of candidates.
      </small>
      <div className="pick-titles">
        {books.map((book, i) => (
          <button
            key={i}
            aria-label={'Save ' + book.title}
            aria-pressed={saves.includes(i)}
            title={tags.map((t, j) => t + ' ' + book.tags[j]).join(' · ')}
            onClick={() => save(toggle(saves, i))}
          >
            <Heart size={14} fill={saves.includes(i) ? 'currentColor' : 'none'} />
            {book.title}
          </button>
        ))}
      </div>
      <div className="nn-measures">
        {taste.map((v, i) => (
          <span key={i}>
            {tags[i]}
            <b>{v}</b>
          </span>
        ))}
      </div>
      <div className="nn-bar">
        {['Detective', 'Traveler', 'New reader'].map((label, i) => (
          <button
            key={label}
            className="sim-do"
            onClick={() => {
              change(
                [
                  [8, 2, 1],
                  [1, 8, 4],
                  [0, 0, 0],
                ][i],
              )
              save([])
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="nn-two">
        <Slide
          label="Personalization"
          value={personal}
          max={100}
          set={weight}
          show={personal + '%'}
        />
        <Slide label="Candidates" value={pool} min={4} max={10} set={limit} />
      </div>
      <Slide
        label="Repetition penalty"
        value={diversity}
        max={100}
        set={cost}
        show={dec(diversity / 100)}
      />
      {!taste.some(Boolean) && (
        <small>Empty profile. Popularity supplies every base score until you save a book.</small>
      )}
      {[baseline, ordered].map((shelf, n) => {
        const stats = metrics(
          shelf.map((x) => x.id),
          likes,
        )
        return (
          <div key={n} className="pick-row" data-order={shelf.map((x) => x.title).join(', ')}>
            <div className="pick-head">
              <strong>{n ? 'After reranking' : 'Pure relevance'}</strong>
              <span>Distance {dec(stats.distance)}</span>
            </div>
            <div className="pick-books">
              {shelf.map((x) => (
                <div key={x.id}>
                  <Cover id={x.id} />
                  <b>{dec(x.score - x.cost)}</b>
                  <small>
                    {n
                      ? x.cost
                        ? '−' + dec(x.cost)
                        : 'No cost'
                      : 'Rank ' + (baseline.indexOf(x) + 1)}
                  </small>
                  {show && <small>{likes.includes(x.id) ? '✓ Hit' : 'Miss'}</small>}
                </div>
              ))}
            </div>
            {show && (
              <small>
                Precision {pct(stats.precision)} · Recall{' '}
                {stats.recall === null ? 'undefined' : pct(stats.recall)}
              </small>
            )}
          </div>
        )
      })}
      <small>
        Base score blends cosine and popularity. Each pick deducts the penalty times its closest
        similarity to an earlier pick. Larger average distance means more variety.
      </small>
      <button className="sim-do" onClick={() => reveal(!show)}>
        {show ? 'Hide judgments' : 'Reveal reader judgments'}
      </button>
      {show && (
        <>
          <small>
            Edit the held-out favorites. Only the evaluation changes. Saves above are training
            signals, separate from these judgments.
          </small>
          <div className="pick-titles">
            {books.map((book, i) => (
              <button
                key={i}
                aria-label={'Relevant ' + book.title}
                aria-pressed={likes.includes(i)}
                onClick={() => like(toggle(likes, i))}
              >
                {book.title}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
function Neighbors() {
  const [matrix, edit] = useState(historySeed),
    [shrink, set] = useState(0)
  const { sims, results } = neighbors(matrix, shrink)
  return (
    <div className="nn-lab pick-lab">
      <small>
        Toggle any heart to change a reader’s history. The right column compares each person with
        you using Jaccard overlap.
      </small>
      <div className="pick-matrix" style={{ gridTemplateColumns: '1.2fr repeat(5,1fr) 1.3fr' }}>
        <span />
        {books.slice(0, 5).map((b, i) => (
          <b key={i}>{b.title}</b>
        ))}
        <b>Match</b>
        {matrix.map((row, i) => (
          <div className="pick-tr" key={i}>
            <b>{readers[i]}</b>
            {row.map((v, j) => (
              <button
                key={j}
                aria-label={readers[i] + ' saved ' + books[j].title}
                aria-pressed={!!v}
                onClick={() =>
                  edit(matrix.map((r, k) => (i === k ? r.map((a, l) => (j === l ? 1 - a : a)) : r)))
                }
              >
                <Heart size={18} fill={v ? 'currentColor' : 'none'} />
              </button>
            ))}
            <b>{i ? dec(sims[i - 1]) : '·'}</b>
          </div>
        ))}
      </div>
      <Slide label="Shrinkage" max={8} value={shrink} set={set} />
      <small>
        Each neighbor votes for their saved books that you have yet to save. Shrinkage multiplies
        each match by shared count divided by shared count plus shrinkage.
      </small>
      <div className="nn-bar">
        {sims.map((_, j) => (
          <span key={j}>
            <i style={{ background: colors[j] }} />
            {readers[j + 1]}
          </span>
        ))}
      </div>
      <div aria-live="polite" className="pick-votes">
        {results.length === 0
          ? 'Your shelf already has every book. Remove a heart in the first row.'
          : results.map((x) => (
              <div key={x.i}>
                <div className="pick-head">
                  <b>{books[x.i].title}</b>
                  <span>{dec(x.score)} votes</span>
                </div>
                <div className="pick-meter">
                  {x.parts.map((v, j) => (
                    <span
                      key={j}
                      style={{
                        width: pct(v / Math.max(1, results[0].score)),
                        background: colors[j],
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
        {results[0]?.score === 0 && (
          <small>No shared path to a new book. Add overlap or fall back to popular titles.</small>
        )}
      </div>
      <button
        className="sim-do"
        onClick={() => {
          edit(historySeed)
          set(0)
        }}
      >
        Restore saves
      </button>
    </div>
  )
}
function Factor() {
  const [rate, setRate] = useState(10),
    [penalty, setPenalty] = useState(5)
  const [hidden, withhold] = useState(false)
  const actual = ratings.map((row, i) => row.map((v, j) => (hidden && i === 0 && j === 0 ? 0 : v)))
  const [f, save] = useState(seedFactors),
    [loss, record] = useState<number[]>([])
  const error = rmse(f, actual),
    predictions = predict(f)
  const reset = () => {
    save(seedFactors)
    record([])
  }
  const advance = (n: number) => {
    let next = f
    const points = loss.length ? [...loss] : [error]
    for (let i = 0; i < n; i++) {
      next = fit(next, rate / 100, penalty / 100, actual)
      points.push(rmse(next, actual))
    }
    save(next)
    record(points)
  }
  const high = Math.max(error, 2, ...loss)
  return (
    <div className="nn-lab pick-lab">
      <small>
        Each cell shows a model prediction above the known star rating. Yellow cells have no
        training label. Withhold the first five-star rating to see whether the model can recover it.
      </small>
      <div className="pick-matrix">
        <span />
        {books.slice(0, 4).map((b, i) => (
          <b key={i}>{b.title}</b>
        ))}
        {predictions.map((row, i) => (
          <div className="pick-tr" key={i}>
            <b>{readers[i]}</b>
            {row.map((v, j) => (
              <span
                key={j}
                style={{
                  background: actual[i][j]
                    ? 'color-mix(in srgb,#63c9ae ' +
                      Math.max(4, 80 - 25 * Math.abs(v - actual[i][j])) +
                      '%,var(--bg))'
                    : '#ffcb493d',
                }}
              >
                <strong>{dec(v)}</strong>
                {actual[i][j] ? '★ ' + actual[i][j] : 'Hidden'}
              </span>
            ))}
          </div>
        ))}
      </div>
      <button
        className="sim-do"
        aria-pressed={hidden}
        onClick={() => {
          withhold(!hidden)
          reset()
        }}
      >
        {hidden ? 'Restore rating' : 'Withhold first rating'}
      </button>
      <div className="nn-two">
        <Slide
          label="Learning rate"
          min={1}
          max={15}
          value={rate}
          set={setRate}
          show={dec(rate / 100)}
        />
        <Slide
          label="Penalty"
          max={100}
          value={penalty}
          set={setPenalty}
          show={dec(penalty / 100)}
        />
      </div>
      <div className="nn-bar">
        <button className="sim-do" onClick={() => advance(1)}>
          One step
        </button>
        <button className="sim-do" onClick={() => advance(20)}>
          Train 20 steps
        </button>
        <button className="sim-do" onClick={reset}>
          Reset model
        </button>
      </div>
      <div className="nn-measures" aria-live="polite">
        <span>
          Steps<b>{Math.max(0, loss.length - 1)}</b>
        </span>
        <span>
          Train RMSE<b>{dec(error)}</b>
        </span>
        <span>
          First prediction<b>{dec(predictions[0][0])}</b>
        </span>
      </div>
      <svg
        viewBox="0 0 360 104"
        className="nn-wires"
        role="img"
        aria-label="Training error by step"
      >
        <path d="M42 13V85H344" stroke="currentColor" fill="none" />
        <text x="8" y="19" fontSize="11" fill="currentColor">
          {dec(high)}
        </text>
        <text x="23" y="86" fontSize="11" fill="currentColor">
          0
        </text>
        <polyline
          points={loss
            .map(
              (v, i) =>
                42 + (300 * i) / Math.max(1, loss.length - 1) + ',' + (85 - (70 * v) / high),
            )
            .join(' ')}
          fill="none"
          stroke="#20b599"
          strokeWidth="3"
        />
        <circle cx={loss.length ? 342 : 42} cy={85 - (70 * error) / high} r="4" fill="#fc9141" />
        <text x="180" y="100" fontSize="11" textAnchor="middle" fill="currentColor">
          Training steps →
        </text>
      </svg>
      <small>
        First prediction = 3 + ({f.users[0].map(dec).join(', ')}) · (
        {f.items[0].map(dec).join(', ')}). Training moves both vectors using observed errors. A
        smaller training error can still leave a poor hidden prediction.
      </small>
    </div>
  )
}
function Explore() {
  const [visits, n] = useState(60),
    [rate, change] = useState(20),
    [quality, set] = useState(70),
    [seed, draw] = useState(4)
  const run = trial(visits, rate, quality, seed),
    greedy = trial(visits, 0, quality, seed)
  return (
    <div className="nn-lab pick-lab">
      <small>
        Try each book once. Then show the one with the highest observed save rate or explore
        uniformly. Both policies replay the same potential outcomes for each visit.
      </small>
      <div className="nn-two">
        <Slide label="Exploration" value={rate} max={100} set={change} show={rate + '%'} />
        <Slide
          label="Summits quality"
          value={quality}
          max={95}
          min={5}
          set={set}
          show={quality + '%'}
        />
      </div>
      <div className="nn-measures">
        {run.rates.map((p, i) => (
          <span key={i}>
            <i style={{ background: colors[i] }} />
            {books[[0, 3, 4][i]].title}
            <b>
              {run.saves[i]} / {run.counts[i]}
            </b>
            True {pct(p)}
          </span>
        ))}
      </div>
      {[greedy, run].map((r, i) => (
        <div key={i} className="pick-trial">
          <div className="pick-head">
            <b>{i ? 'Your policy' : 'Greedy'}</b>
            <span>
              {r.total} saves · {dec(r.regret)} regret
            </span>
          </div>
          <div className="pick-tape">
            {r.trail.map((t, j) => (
              <span
                key={j}
                title={
                  'Visit ' +
                  (j + 1) +
                  ' · ' +
                  books[[0, 3, 4][t.arm]].title +
                  (t.explore ? ' · exploration' : '') +
                  (t.reward ? ' · saved' : '')
                }
                style={{ background: colors[t.arm] }}
              >
                {t.reward ? '•' : ''}
              </span>
            ))}
          </div>
        </div>
      ))}
      <Slide label="Visits" min={3} max={120} value={visits} set={n} />
      <div className="nn-bar">
        <button
          className="sim-do"
          onClick={() => n(Math.min(120, visits + 1))}
          disabled={visits === 120}
        >
          Next visit
        </button>
        <button className="sim-do" onClick={() => draw(seed + 1)}>
          New sample
        </button>
        <button
          className="sim-do"
          onClick={() => {
            draw(4)
            change(20)
            n(60)
            set(70)
          }}
        >
          Reset trial
        </button>
      </div>
      <small>
        Read from left to right. Each tile is a display, each dot a save. Regret sums the gap
        between the best true probability and the probability of the chosen title. A lucky policy
        may get more saves despite higher regret.
      </small>
    </div>
  )
}
const names = ['Response map', 'Shelf lab', 'Neighbors', 'Factor lab', 'Explore']
export default function Bench({ set }: { set: { index?: number } }) {
  const index = set.index ?? 0
  const [tab, choose] = useState(set.index == null ? 1 : 0)
  return (
    <div className="nn-bench">
      <div className="nn-bar">
        {names.map((label, i) => (
          <button key={i} aria-pressed={tab === i} className="sim-do" onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <div hidden={tab !== 0}>
        <Surface
          sample={examples[index]}
          render={(row, col) => <PickFrame {...frame(index, row, col)} />}
        />
      </div>
      {tab === 1 && <Shelf />}
      {tab === 2 && <Neighbors />}
      {tab === 3 && <Factor />}
      {tab === 4 && <Explore />}
    </div>
  )
}
