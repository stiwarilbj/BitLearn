import { useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, Check, Flag, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'
import type { Setting, Touch } from './model'
import { LabPart } from './Lab'
import { Runner } from '../run/Runner'
import { SimView } from '../sims/Sim'
import { Picture } from './Picture'
import { Inline, stop } from './Text'

const palette = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']
const paint = (i: number) => ({ '--paint': palette[i % palette.length] }) as CSSProperties
type Of<K extends Touch['touch']> = Extract<Touch, { touch: K }>

function Sentence({ a }: { a: Setting }) {
  const [i, set] = useState(a.start)
  const [head, tail = ''] = a.say[i].split('{}')
  const word = a.touch === 'choose'
  return (
    <>
      {a.view && <Picture show={a.view(i)} />}
      <p className="rd-sentence" aria-live="polite">
        <Inline text={head} />
        {word ? (
          <span className="rd-options" role="group" aria-label={a.label}>
            {a.values.map((v, k) => (
              <span key={v}>
                <button aria-pressed={i === k} onClick={() => set(k)}>
                  <Inline text={v} />
                </button>
                {k === a.values.length - 1 && stop(tail)}
              </span>
            ))}
          </span>
        ) : (
          <span className="rd-glue">
            <span className="rd-stepper" role="group" aria-label={a.label}>
              <button aria-label={'Lower: ' + a.label} disabled={!i} onClick={() => set(i - 1)}>
                <Minus />
              </button>
              <b>{a.values[i].replace(/^\d{5,}$/, (n) => (+n).toLocaleString('en-US'))}</b>
              <button
                aria-label={'Raise: ' + a.label}
                disabled={i === a.values.length - 1}
                onClick={() => set(i + 1)}
              >
                <Plus />
              </button>
            </span>
            {stop(tail)}
          </span>
        )}
        <Inline text={tail.slice(stop(tail).length)} />
      </p>
      {!word && a.values.length > 6 && (
        <input
          type="range"
          aria-label={a.label}
          aria-valuetext={a.values[i]}
          max={a.values.length - 1}
          value={i}
          onChange={(e) => set(+e.target.value)}
        />
      )}
    </>
  )
}

function Guess({ a }: { a: Of<'guess'> }) {
  const [picked, pick] = useState(-1)
  const best = (s: string) => s[0] === '*'
  return (
    <>
      <p className="rd-ask">{a.ask}</p>
      <div className="rd-guesses">
        {a.choices.map(([c], i) => (
          <button
            key={c}
            aria-pressed={picked === i}
            className={picked === i && best(c) ? 'best' : ''}
            onClick={() => pick(i)}
          >
            {picked === i && best(c) && <Check />}
            <Inline text={c.replace(/^\*/, '')} />
          </button>
        ))}
      </div>
      <p className="rd-reply" aria-live="polite">
        {picked < 0 ? <i>Take a guess before you read on.</i> : <Inline text={a.choices[picked][1]} />}
      </p>
    </>
  )
}

function Walk({ a }: { a: Of<'walk'> }) {
  const [at, go] = useState(0)
  const last = a.stops.length - 1
  return (
    <>
      {a.view && <Picture show={a.view(at)} />}
      <ol className="rd-track">
        {a.stops.map(([name], i) => (
          <li key={i} className={i === at ? 'here' : i < at ? 'past' : ''} style={paint(i)}>
            <button aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
              <b>{i + 1}</b>
              <span>
                <Inline text={name} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="rd-reply" aria-live="polite">
        <strong>{a.stops[at][0]}.</strong> <Inline text={a.stops[at][1]} />
      </p>
      <div className="rd-moves">
        <button disabled={!at} onClick={() => go(at - 1)}>
          <ArrowLeft />
          Back
        </button>
        <button onClick={() => go(at === last ? 0 : at + 1)}>
          {at === last ? <RotateCcw /> : <ArrowRight />}
          {at === last ? 'Again' : 'Next step'}
        </button>
      </div>
    </>
  )
}

function Parts({ a }: { a: Of<'parts'> }) {
  const [on, pick] = useState(-1)
  const part = (i: number) => (
    <button key={i} style={paint(i)} aria-pressed={on === i} onClick={() => pick(on === i ? -1 : i)}>
      <Inline text={a.items[i][0]} />
    </button>
  )
  const nest = (i: number) => (
    <div className={on === i ? 'on' : ''} style={paint(i)}>
      {part(i)}
      {i < a.items.length - 1 && nest(i + 1)}
    </div>
  )
  return (
    <>
      <div className={'rd-parts rd-parts-' + a.shape}>
        {a.shape === 'nest' ? nest(0) : a.items.map((_, i) => part(i))}
      </div>
      <p className="rd-reply" aria-live="polite">
        {on < 0 ? <i>Tap a part to see what it does.</i> : <Inline text={a.items[on][1]} />}
      </p>
    </>
  )
}

function Flip({ a }: { a: Of<'flip'> }) {
  const [i, set] = useState(0)
  const { say, show } = a.sides[i]
  return (
    <>
      <div className="rd-tabs">
        {a.sides.map((s, k) => (
          <button key={k} aria-pressed={i === k} onClick={() => set(k)}>
            <Inline text={s.name} />
          </button>
        ))}
      </div>
      {show && <Picture key={i} show={show} />}
      <p className="rd-reply" aria-live="polite">
        <Inline text={say} />
      </p>
    </>
  )
}

function Cards({ a }: { a: Of<'cards'> }) {
  const [up, turn] = useState<number[]>([])
  return (
    <div className="rd-cards">
      {a.cards.map(([front, back], i) => {
        const on = up.includes(i)
        return (
          <button
            key={i}
            className={on ? 'up' : ''}
            style={paint(i)}
            aria-expanded={on}
            onClick={() => turn((up) => (up.includes(i) ? up.filter((k) => k !== i) : [...up, i]))}
          >
            <span aria-hidden={on}>
              <Inline text={front} />
              <RotateCw />
            </span>
            <span aria-hidden={!on}>
              <Inline text={back} />
            </span>
          </button>
        )
      })}
    </div>
  )
}

// The slowest lane takes three seconds, and the others keep their true proportions.
function Race({ a }: { a: Of<'race'> }) {
  const [run, go] = useState(0)
  const longest = Math.max(...a.lanes.map((l) => +l[1]))
  return (
    <>
      <div className="rd-race" data-run={run > 0} key={run}>
        {a.lanes.map(([name, time], i) => (
          <div
            key={name}
            style={
              { ...paint(i), '--time': Math.max(0.02, (3 * +time) / longest) + 's' } as CSSProperties
            }
          >
            <span>{name}</span>
            <i>
              <i />
            </i>
            <b>
              {(+time).toLocaleString('en-US')} {a.unit}
            </b>
          </div>
        ))}
      </div>
      <div className="rd-moves">
        <button onClick={() => go(run + 1)}>
          {run ? <RotateCcw /> : <Flag />}
          {run ? 'Race again' : 'Start the race'}
        </button>
      </div>
      {!!run && a.say && (
        <p className="rd-reply" role="status">
          <Inline text={a.say} />
        </p>
      )}
    </>
  )
}

export function TouchPart({ a }: { a: Touch }) {
  return (
    <section className="rd-touch" data-touch={a.touch}>
      {(a.touch === 'dial' || a.touch === 'choose') && <Sentence a={a} />}
      {a.touch === 'guess' && <Guess a={a} />}
      {a.touch === 'walk' && <Walk a={a} />}
      {a.touch === 'parts' && <Parts a={a} />}
      {a.touch === 'flip' && <Flip a={a} />}
      {a.touch === 'cards' && <Cards a={a} />}
      {a.touch === 'race' && <Race a={a} />}
      {a.touch === 'sim' && <SimView a={a} />}
      {a.touch === 'lab' && <LabPart a={a} />}
      {a.touch === 'run' && <Runner r={a} />}
    </section>
  )
}
