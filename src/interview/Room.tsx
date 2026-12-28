import { useState, type ComponentType, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Lightbulb, MessageCircleQuestion, Minus } from 'lucide-react'
import { Illustration } from '../read/Art'
import { Picture } from '../read/Picture'
import { Inline } from '../read/Text'
import { Wire } from '../read/Wire'
import type { Show } from '../read/model'
import { SimView } from '../sims/Sim'
import type { Sim } from '../sims/model'
import type { Lesson } from '../course'
import { phases, type Case } from './model'
import '../agents/agents.css'

function Said({ who, me, children }: { who: string; me?: boolean; children: ReactNode }) {
  return (
    <div className={me ? 'iv-said me' : 'iv-said'}>
      <small>{who}</small>
      <p>{typeof children === 'string' ? <Inline text={children} /> : children}</p>
    </div>
  )
}
// Ask the interviewer. Every reply says what it changes about the design.
function Asking({ c }: { c: Case }) {
  const [asked, ask] = useState<number[]>([])
  const left = c.asks.filter((_, i) => !asked.includes(i)).length
  return (
    <>
      <Said who="Interviewer">{c.brief}</Said>
      <p className="iv-aim">
        <Lightbulb size={20} />
        <span>
          <b>What they want to find out:</b> <Inline text={c.aim} />
        </span>
      </p>
      {asked.map((i) => (
        <div key={i} className="iv-talk">
          <Said who="You" me>
            {c.asks[i][0]}
          </Said>
          <Said who="Interviewer">{c.asks[i][1]}</Said>
          <p className="iv-note">
            <b>For your notes:</b> <Inline text={c.asks[i][2]} />
          </p>
        </div>
      ))}
      {!!left && (
        <div className="iv-asks" role="group" aria-label="Questions you can ask">
          <h3>{asked.length ? 'What else would you ask?' : 'Ask before you draw anything'}</h3>
          {c.asks.map(
            ([q], i) =>
              !asked.includes(i) && (
                <button key={i} onClick={() => ask([...asked, i])}>
                  <MessageCircleQuestion size={18} />
                  {q}
                </button>
              ),
          )}
        </div>
      )}
      <p aria-live="polite" className="iv-count">
        {left ? asked.length + ' of ' + c.asks.length + ' asked' : 'Now you know enough to calculate.'}
      </p>
    </>
  )
}
function Numbers({ c }: { c: Case }) {
  const [v, set] = useState(c.dials.map((d) => d.start))
  return (
    <>
      <p>Rough numbers are enough. Say them out loud, then move a slider and see which one matters.</p>
      <div className="iv-dials">
        {c.dials.map((d, i) => (
          <label key={d.name}>
            <span>{d.name}</span>
            <input
              type="range"
              aria-label={d.name}
              min={d.min}
              max={d.max}
              step={d.step}
              value={v[i]}
              onChange={(e) => set(v.map((x, k) => (k === i ? +e.target.value : x)))}
            />
            <b>{d.unit === ' $' ? '$' + v[i] : v[i].toLocaleString('en-US') + (d.unit ?? '')}</b>
          </label>
        ))}
      </div>
      <dl className="iv-sums" aria-live="polite">
        {c.math(v).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="iv-note">
        <b>What you could say:</b> <Inline text={c.say(v)} />
      </p>
      <small>The numbers are made up, but plausible.</small>
    </>
  )
}
function Design({ c, at, look }: { c: Case; at?: number[]; look?: Show }) {
  const last = c.steps.length - 1
  const [i, go] = useState(0)
  const [name, text, parts, arrows] = c.steps[at ? last : i]
  const { nodes, arrows: ways, zones } = c.plan as Extract<Case['plan'], { art: 'wire' }>
  const fresh = i ? c.steps[i - 1][2] : 0
  const sketch = look ?? (at ? undefined : c.looks?.[i])
  // Tables, timelines and code need more room than the column next to the plan has.
  const roomy = sketch && (!('art' in sketch) || ['runs', 'code'].includes(sketch.art))
  const hot = at ?? nodes.map((_, k) => k).filter((k) => k >= fresh && k < parts)
  return (
    <>
      <div className={sketch && (roomy ? 'iv-board roomy' : 'iv-board')}>
        <Wire nodes={nodes} arrows={ways} zones={zones} hot={hot} upTo={[parts, arrows]} />
        {sketch && (
          <div className="iv-sketch">
            {'art' in sketch ? <Illustration a={sketch} /> : <Picture show={sketch} />}
          </div>
        )}
      </div>
      {!at && (
        <div className="iv-step">
          <button aria-label="One step back" disabled={!i} onClick={() => go(i - 1)}>
            <ArrowLeft size={18} />
          </button>
          <div aria-live="polite">
            <small>
              Step {i + 1} of {last + 1}
            </small>
            <h3>{name}</h3>
            <p>
              <Inline text={text} />
            </p>
          </div>
          <button aria-label="Add the next part" disabled={i === last} onClick={() => go(i + 1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </>
  )
}
function Trouble({ c }: { c: Case }) {
  const [i, pick] = useState(0)
  const t = c.twists[i]
  return (
    <>
      <p>Now something changes. The yellow parts of your design are the ones it hits.</p>
      <div className="iv-tabs" role="group" aria-label="What changes">
        {c.twists.map((x, k) => (
          <button key={x.name} aria-pressed={i === k} onClick={() => pick(k)}>
            {x.name}
          </button>
        ))}
      </div>
      <Said who="Interviewer">{t.ask}</Said>
      <Design c={c} at={t.at} look={t.look} />
      <div className="iv-pair">
        <div>
          <h3>
            <Minus size={18} /> Sounds easy, helps little
          </h3>
          <p>
            <Inline text={t.weak} />
          </p>
        </div>
        <div className="good">
          <h3>
            <Check size={18} /> Holds up in practice
          </h3>
          <p>
            <Inline text={t.strong} />
          </p>
        </div>
      </div>
    </>
  )
}
function Ending({ c, lesson }: { c: Case; lesson: Lesson }) {
  return (
    <>
      <p>These questions come up a lot at the end. Open one and compare it with what you’d say.</p>
      {c.more.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>
            <Inline text={a} />
          </p>
        </details>
      ))}
      <Illustration a={c.sheet} />
      <a className="maplink" href={'#lesson/' + lesson.id}>
        Open the lesson for this case <ArrowRight />
      </a>
    </>
  )
}
const counts =
  'No One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen'.split(
    ' ',
  )
// The interview guide of a course: one case for each unit, and a simulator that belongs to it.
export function Room(p: {
  unit: number
  title: string
  // Links look like #labs/agent-3
  path: string
  cases: Case[]
  units: string[]
  lessons: Lesson[]
  Icon: ComponentType<{ unit: number }>
}) {
  const { unit, cases, path, Icon } = p
  const c = cases[unit]
  const [phase, go] = useState(0)
  const [name, from, to] = phases[phase]
  return (
    <section className="page labpage ai-room">
      <a className="maplink" href="#labs">
        <ArrowLeft />
        All labs
      </a>
      <h1>{p.title}</h1>
      <p>
        {counts[cases.length] ?? cases.length} cases as they come up in real interviews. Nothing is
        marked here: look around, turn things and use what helps you.
      </p>
      <select
        aria-label="Interview scenario"
        value={unit}
        onChange={(e) => (location.hash = `labs/${path}-${e.target.value}`)}
      >
        {cases.map(({ title }, j) => (
          <option key={j} value={j}>
            {j + 1}. {title}
          </option>
        ))}
      </select>
      <h2>
        <Icon unit={unit} />
        <span>
          {c.title}
          <small>{p.units[unit]}</small>
        </span>
      </h2>
      <nav className="iv-time" aria-label="The 45 minutes">
        {phases.map(([label, a, b], i) => (
          <button
            key={label}
            style={{ flexGrow: b - a }}
            aria-current={i === phase ? 'step' : undefined}
            onClick={() => go(i)}
          >
            <b>{label}</b>
            <small>
              {a}–{b} min
            </small>
          </button>
        ))}
      </nav>
      <div className="iv-phase" key={phase}>
        <h2>
          {name}{' '}
          <small>
            minute {from} to {to}
          </small>
        </h2>
        {phase === 0 && <Asking c={c} />}
        {phase === 1 && <Numbers c={c} />}
        {phase === 2 && <Design c={c} />}
        {phase === 3 && <Trouble c={c} />}
        {phase === 4 && <Ending c={c} lesson={p.lessons.filter((l) => l.unit === unit).at(-1)!} />}
        {phase < 4 && (
          <button className="pill" onClick={() => go(phase + 1)}>
            Next: {phases[phase + 1][0]}
          </button>
        )}
      </div>
      <h2 className="iv-try">Try the idea behind it</h2>
      <SimView a={c.model as Sim} />
      <a className="maplink" href={`#labs/${path}-${(unit + 1) % cases.length}`}>
        Next case <ArrowRight />
      </a>
    </section>
  )
}
