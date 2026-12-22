import { useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw, Undo2, Trash2, PencilLine, Check } from 'lucide-react'
import { Figure, Slider, Switches } from '../llm/Visual'
import { Steps } from '../Steps'
import { conceptLabs, conceptLessons, conceptUnits, type ConceptLesson } from './course'
import { grid, bars, scene, ribbon, line, nums, sum } from './tools'
import { drawRound, backlog, lookup, waterfall, prices, reservations } from './simulation'

function Sketch() {
  const [strokes, draw] = useState<string[]>([])
  function ink(event: PointerEvent<SVGSVGElement>, start: boolean) {
    const svg = event.currentTarget
    if (!event.isPrimary || event.button > 0) return
    if (start) svg.setPointerCapture(event.pointerId)
    if (!svg.hasPointerCapture(event.pointerId)) return
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    const point = Math.round(p.x) + ' ' + Math.round(p.y)
    draw((s) => (start ? [...s, 'M' + point + 'l0.1 0'] : [...s.slice(0, -1), s.at(-1) + 'L' + point]))
  }
  return (
    <div className="cs-sketch">
      <div>
        <b>
          <PencilLine size={18} />
          Sketchpad
        </b>
        <button disabled={!strokes.length} onClick={() => draw((s) => s.slice(0, -1))}>
          <Undo2 size={16} /> Undo
        </button>
        <button disabled={!strokes.length} onClick={() => draw([])}>
          <Trash2 size={16} />
          Clear
        </button>
      </div>
      <svg
        className="cs-pad"
        viewBox="0 0 420 190"
        preserveAspectRatio="none"
        aria-label="Freehand sketchpad"
        role="img"
        onPointerDown={(e) => ink(e, true)}
        onPointerMove={(e) => ink(e, false)}
      >
        {strokes.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </svg>
    </div>
  )
}

function InterviewQuestion({
  lesson,
  index,
  total,
  rate,
}: {
  lesson: ConceptLesson
  index: number
  total: number
  rate: (ready: boolean) => void
}) {
  const [phase, advance] = useState(0)
  return (
    <>
      <div className="cs-count">
        Question {index + 1} of {total} · {conceptUnits[lesson.unit]}
      </div>
      <h2>{lesson.prompt}</h2>
      <div className="lm-fields cs-response">
        <label>
          Your reasoning
          <textarea
            spellCheck={false}
            placeholder="Say your answer aloud or jot it down here. What assumption matters? Can you give an example?"
          />
        </label>
        <Sketch />
      </div>
      {phase > 0 && (
        <div className="cs-answer">
          <b>{lesson.choices[0]}</b>
          <p>{lesson.why}</p>
          <strong>Follow-up</strong>
          <div>{lesson.followup}</div>
          {phase === 2 && (
            <p>
              <b>Sample answer</b>
              <br />
              {lesson.sample}
            </p>
          )}
        </div>
      )}
      {phase < 2 ? (
        <div className="lm-lab-actions">
          <button className="primary" onClick={() => advance(phase + 1)}>
            {phase === 0 ? 'Compare answer' : 'Show sample answer'} <ArrowRight />
          </button>
        </div>
      ) : (
        <>
          <p>Did you explain the mechanism and address the follow-up?</p>
          <div className="lm-lab-actions">
            <button onClick={() => rate(false)}>
              <RotateCcw />
              Practice again
            </button>
            <button className="primary" onClick={() => rate(true)}>
              <Check />I can explain it
            </button>
          </div>
        </>
      )}
    </>
  )
}

function Interview() {
  const [unit, setUnit] = useState(-1),
    [size, setSize] = useState(0),
    [deck, deal] = useState<ConceptLesson[]>([]),
    [marks, mark] = useState<boolean[]>([])
  function begin(questions: ConceptLesson[]) {
    deal(questions)
    mark([])
    window.scrollTo(0, 0)
  }
  const review = deck.filter((_, i) => !marks[i])
  return (
    <section className="lm-stage cs-room">
      {!deck.length ? (
        <>
          <img src="./concepts.webp" width={148} alt="" />
          <h2>Choose your interview</h2>
          <label>
            Topic{' '}
            <select aria-label="Interview topic" value={unit} onChange={(e) => setUnit(+e.target.value)}>
              <option value={-1}>All 14 units</option>
              {conceptUnits.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <Switches items={['5 questions', '8 questions']} index={size} change={setSize} />
          <div className="lm-lab-actions">
            <button
              className="primary"
              onClick={() =>
                begin(
                  drawRound(
                    conceptLessons.filter((l) => unit === -1 || unit === l.unit),
                    size ? 8 : 5,
                  ),
                )
              }
            >
              Start interview <ArrowRight />
            </button>
          </div>
        </>
      ) : marks.length < deck.length ? (
        <InterviewQuestion
          key={marks.length}
          lesson={deck[marks.length]}
          index={marks.length}
          total={deck.length}
          rate={(ready) => {
            mark([...marks, ready])
            window.scrollTo(0, 0)
          }}
        />
      ) : (
        <>
          <h2>Interview recap</h2>
          <p>
            {review.length ? review.length + ' to practice again' : 'You marked every answer ready.'}{' '}
            Choose a question to revisit its lesson.
          </p>
          {deck.map((l, i) => (
            <a className="cs-review" key={l.id} href={'#lesson/' + l.id}>
              <span>{l.title}</span>
              <b>{marks[i] ? 'Ready' : 'Review'}</b>
            </a>
          ))}
          <div className="lm-lab-actions">
            {!!review.length && (
              <button className="primary" onClick={() => begin(review)}>
                Retry marked questions
              </button>
            )}
            <button onClick={() => begin([])}>New interview</button>
          </div>
        </>
      )}
      <p className="lm-hint">
        Untimed and self-assessed. BitLearn doesn’t record audio. Notes and sketches disappear when you
        leave a question.
      </p>
    </section>
  )
}

function Seat() {
  const [order, set] = useState('ABAB'),
    [rule, select] = useState(0),
    [step, move] = useState(4)
  const events = reservations(order, !!rule).slice(0, step),
    last = events.at(-1)
  return (
    <>
      <Switches items={['Read then write', 'Atomic check and claim']} index={rule} change={select} />
      <section className="lm-stage">
        <h2>Schedule the buyers</h2>
        <p>
          Each buyer reads once, then tries to claim the seat. Select a preset or build your own order.
        </p>
        <div className="lm-lab-actions">
          {['ABAB', 'AABB', 'BABA'].map((s) => (
            <button
              key={s}
              onClick={() => {
                set(s)
                move(4)
              }}
            >
              {s}
            </button>
          ))}
          <button
            onClick={() => {
              set('')
              move(0)
            }}
          >
            Clear order
          </button>
        </div>
        <Figure
          frame={grid(
            'Turn|Buyer|Action|Seats left',
            nums(4).map((i) =>
              [i + 1, order[i] || '—', events[i]?.action || '—', events[i]?.remaining ?? '—'].join('|'),
            ),
            'Each letter is one turn. The first turn reads stock and the second tries to reserve.',
            step ? [step - 1] : [],
          )}
        />
        <div className="lm-lab-actions">
          {['A', 'B'].map((b) => (
            <button
              key={b}
              disabled={order.split(b).length > 2}
              onClick={() => {
                set(order + b)
                move(order.length + 1)
              }}
            >
              Add {b}
            </button>
          ))}
        </div>
        <Steps value={step} max={order.length} change={move} />
        <output className={last?.confirmed.length === 2 ? 'cs-warning' : ''}>
          {last?.confirmed.length ?? 0} confirmed · {last?.remaining ?? 1} available
          {last?.confirmed.length === 2 ? ' · Oversold' : ''}
        </output>
      </section>
      <p>
        Compare ABAB with AABB. When both buyers see one seat, an unguarded writer trusts an old result.
        Move the check into the update and replay either order.
      </p>
    </>
  )
}

function Request() {
  const [mode, select] = useState(0),
    [rtt, set] = useState(50),
    [server, work] = useState(20)
  const { phases, total } = waterfall(rtt, server, mode)
  const labels = ['DNS', 'TCP', 'TLS', 'Request', 'Server']
  return (
    <>
      <Switches items={['Cold start', 'DNS cached', 'Connection open']} index={mode} change={select} />
      <div className="lm-fields">
        <Slider label="Round trip (ms)" min={5} max={200} value={rtt} change={set} />
        <Slider label="Server work (ms)" min={0} max={200} value={server} change={work} />
      </div>
      <section className="lm-stage">
        <h2>Time to first byte</h2>
        <div className="cs-waterfall">
          {labels.map((label, i) => (
            <div key={label}>
              <b>{label}</b>
              <div>
                <span
                  style={{
                    width: (phases[i] / total) * 100 + '%',
                    marginLeft: (sum(phases.slice(0, i)) / total) * 100 + '%',
                  }}
                />
              </div>
              {phases[i]} ms
            </div>
          ))}
        </div>
        <output>
          {total} ms total · {waterfall(rtt, server, 0).total - total} ms saved
        </output>
        <Figure
          frame={bars(
            'Cold start|DNS cached|Open',
            [0, 1, 2].map((i) => waterfall(rtt, server, i).total),
            'Assume one round trip per uncached DNS, TCP and TLS setup, then one for the request plus processing.',
            ' ms',
          )}
        />
      </section>
      <p>
        Shorten the round trip, then increase server work. Which change matters most after connection
        reuse? This serial model ignores packet loss, connection resumption and body transfer.
      </p>
    </>
  )
}

function Query() {
  const [owner, set] = useState(1),
    [plan, select] = useState(0),
    [day, change] = useState(3)
  const name = 'ABC'[owner],
    { rows, examined, returned } = lookup(plan, name, day)
  return (
    <>
      <Switches items={['Table scan', 'Customer index', 'Customer + day']} index={plan} change={select} />
      <section className="lm-stage">
        <h2>
          Orders for {name} since day {day}
        </h2>
        <Switches items={['Customer A', 'Customer B', 'Customer C']} index={owner} change={set} />
        <Slider label="First day" min={1} max={4} value={day} change={change} />
        <div className="cs-orders">
          {rows.map((r) => (
            <span key={r.customer + r.day} className={r.hit ? 'match' : r.seen ? 'seen' : ''}>
              {r.customer}
              {r.day}
              <small>{r.hit ? 'Returned' : r.seen ? 'Filtered' : 'Skipped'}</small>
            </span>
          ))}
        </div>
        <output>
          {examined} examined · {returned} returned
        </output>
        <Figure
          frame={bars(
            'Table|Customer|Both keys',
            [12, 4, 5 - day],
            'Record checks after the initial seek. Excludes index navigation and row fetches.',
            '',
            12,
          )}
        />
      </section>
      <p>
        Each tile names a customer and a day. A customer-only index narrows the candidates to one person.
        A composite index can also seek to the first requested day. Try day one to see when the second key
        stops saving checks.
      </p>
    </>
  )
}
function Freshness() {
  const [ttl, set] = useState(6),
    [update, move] = useState(2),
    [policy, select] = useState(0),
    [time, seek] = useState(3)
  const trace = prices(ttl, update, !!policy),
    now = trace[time]
  return (
    <>
      <Switches items={['TTL only', 'Invalidate on write']} index={policy} change={select} />
      <div className="lm-fields">
        <Slider label="TTL (seconds)" value={ttl} min={1} max={12} change={set} />
        <Slider label="Update at second" value={update} min={1} max={10} change={move} />
      </div>
      <section className="lm-stage">
        <h2>Read at second {time}</h2>
        <Figure
          frame={scene(
            'Source|Cache|Reader',
            '$' + now.source + '|$' + now.cache + '|' + (now.stale ? 'Stale' : 'Fresh'),
            (now.hit ? 'Hit' : 'Miss and refill') + ' · Current entry expires at second ' + now.expires,
            2,
          )}
        />
        <Figure
          frame={line(
            'Reads',
            trace.map((r) => (r.stale ? 'S' : r.hit ? 'H' : 'F')).join(' '),
            'One read per second starting at 0. F = fill, H = fresh hit, S = stale hit.',
            time,
          )}
        />
        <Steps value={time} max={12} change={seek} />
        <output className={trace.some((r) => r.stale) ? 'cs-warning' : ''}>
          {trace.filter((r) => r.stale).length} stale reads out of 13
        </output>
      </section>
      <p>
        The price rises from $10 to $16 just before the selected second’s read. Try scheduling the update
        at expiry. In this model an invalidation is immediate and no read overlaps the write.
      </p>
    </>
  )
}
function Queue() {
  const [workers, set] = useState(3),
    [slots, limit] = useState(8),
    [burst, send] = useState(6),
    [step, move] = useState(3)
  const trace = backlog(workers, slots, burst),
    now = trace[step]
  return (
    <>
      <div className="lm-fields">
        <Slider label="Workers" min={1} max={10} value={workers} change={set} />
        <Slider label="Waiting slots" max={20} value={slots} change={limit} />
      </div>
      <Slider label="Burst jobs per tick" min={2} max={12} value={burst} change={send} />
      <section className="lm-stage">
        <h2>Tick {step + 1} of 10</h2>
        <Figure
          frame={bars(
            'Arrived|Completed|Waiting|Dropped',
            [now.arrivals, now.done, now.queued, now.lost],
            'Each worker completes one job per tick. Excess jobs wait until the queue fills.',
            '',
            20,
          )}
        />
        <Figure
          frame={ribbon(
            'Jobs left waiting',
            trace.map((r) => String(r.queued)),
            'A four-tick burst is followed by two arrivals per tick.',
            [step],
          )}
        />
        <Steps value={step} max={9} change={move} />
        <output className={trace.slice(0, step + 1).some((r) => r.lost) ? 'cs-warning' : ''}>
          {sum(trace.slice(0, step + 1).map((r) => r.lost))} dropped so far · {now.queued} still waiting
        </output>
      </section>
      <p>
        Try a larger waiting room, then add a worker. More room can absorb bursts, but only service
        capacity can drain a backlog while new jobs arrive.
      </p>
    </>
  )
}
const experiments = [Interview, Seat, Request, Query, Freshness, Queue]

export default function ConceptLabs({ index }: { index: number }) {
  const [, title, description] = conceptLabs[index],
    Experiment = experiments[index]
  const [revision, reset] = useState(0)
  const next = conceptLabs[(index + 1) % conceptLabs.length]
  return (
    <section className="page lm-lab os-panel cs-labs">
      <div className="lm-lab-nav">
        <button onClick={() => (location.hash = 'labs')}>
          <ArrowLeft />
          All labs
        </button>
        <button onClick={() => reset((n) => n + 1)}>
          <RotateCcw />
          Reset lab
        </button>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Experiment key={revision} />
      <a className="lm-link" href={'#labs/' + next[0]}>
        Next lab · {next[1]}
        <ArrowRight />
      </a>
      <a className="lm-link" href="#cs-concepts-for-technical-interviews">
        Back to CS Concepts for Technical Interviews
      </a>
    </section>
  )
}
