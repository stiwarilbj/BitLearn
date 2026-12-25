import type { CSSProperties } from 'react'
import { icons } from './icons'
import type { LucideIcon } from 'lucide-react'
import type { Still } from './model'
import { Picture } from './Picture'
import { Inline } from './Text'

const palette = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff', '#8fe3ee']
const paint = (i: number) => ({ '--paint': palette[i % palette.length] }) as CSSProperties
type Of<K extends Still['still']> = Extract<Still, { still: K }>

const Mark = ({ is: Icon }: { is: LucideIcon | string }) =>
  typeof Icon === 'string' ? <strong className="st-number">{Icon}</strong> : <Icon aria-hidden />

function Tiles({ a }: { a: Of<'tiles'> }) {
  const art = icons(a.items)
  return (
    <ul className="st-tiles" data-count={a.items.length}>
      {a.items.map(([name, text], i) => {
        return (
          <li key={i} style={paint(i)}>
            <i>
              <Mark is={art[i]} />
            </i>
            <b>
              <Inline text={name} />
            </b>
            <span>
              <Inline text={text} />
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Compare({ a }: { a: Of<'compare'> }) {
  const art = icons(a.sides.map((s) => [s.name, s.say, s.sign ?? '']))
  return (
    <div className="st-compare">
      {a.sides.map((s, i) => {
        return (
          <section key={i} style={paint(i ? 1 : 0)}>
            <h3>
              <i>
                <Mark is={art[i]} />
              </i>
              <Inline text={s.name} />
            </h3>
            {s.show && <Picture show={s.show} />}
            <p>
              <Inline text={s.say} />
            </p>
          </section>
        )
      })}
    </div>
  )
}

function Story({ a }: { a: Of<'story'> }) {
  const art = icons(a.stops)
  return (
    <ol className={a.view ? 'st-comic' : 'st-story'} data-count={a.stops.length}>
      {a.stops.map(([name, text], i) => {
        return (
          <li key={i} style={paint(i)}>
            {a.view ? (
              <Picture show={a.view(i)} />
            ) : (
              <i>
                <Mark is={art[i]} />
              </i>
            )}
            <div>
              <b>
                {(a.view || art[i] !== String(i + 1)) && <small>{i + 1}</small>}
                <Inline text={name} />
              </b>
              <span>
                <Inline text={text} />
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

// The shortest bar stays visible, and the number of times shows what the eye can't.
function Bars({ a }: { a: Of<'bars'> }) {
  const all = a.bars.map((b) => +b[1]),
    top = Math.max(...all),
    low = Math.min(...all.filter((n) => n > 0))
  const long = /^(?!.* per ).*second|minute|hour|day|week|month|year|^ms$|^ns$|µs|cycle|the time/.test(
    a.unit,
  )
    ? 'long'
    : 'much'
  const art = icons(a.bars.map((b) => [b[0], '']))
  return (
    <figure className="st-bars">
      {a.bars.map(([name, value], i) => {
        const times = Math.round((10 * +value) / low) / 10
        return (
          <div key={i} style={{ ...paint(i), '--part': +value / top } as CSSProperties}>
            <span>
              <Mark is={art[i]} />
              {name}
            </span>
            <i>
              <i />
            </i>
            <b>
              {(+value).toLocaleString('en-US')}
              {a.unit[0] === '%' ? '' : ' '}
              {+value === 1 ? a.unit.replace(/(\w{3})s$/, '$1') : a.unit}
              {times >= 1.5 && (
                <small>
                  {(times < 10 ? times : Math.round(times)).toLocaleString('en-US')} times as {long}
                </small>
              )}
            </b>
          </div>
        )
      })}
      {a.say && (
        <figcaption>
          <Inline text={a.say} />
        </figcaption>
      )}
    </figure>
  )
}

function Labels({ a }: { a: Of<'labels'> }) {
  const art = icons(a.items)
  const item = (i: number) => {
    return (
      <>
        <b>
          {/* A label like “:443” needs no number in front of it. */}
          {art[i] !== a.items[i][0].replace(/^\W+|\W+$/g, '') && <Mark is={art[i]} />}
          <Inline text={a.items[i][0]} />
        </b>
        <span>
          <Inline text={a.items[i][1]} />
        </span>
      </>
    )
  }
  const nest = (i: number) => (
    <div style={paint(i)}>
      {item(i)}
      {i < a.items.length - 1 && nest(i + 1)}
    </div>
  )
  return a.shape === 'nest' ? (
    <div className="st-nest">{nest(0)}</div>
  ) : (
    <div className={'st-' + a.shape} data-count={a.items.length}>
      {a.items.map((_, i) => (
        <div key={i} style={paint(i)}>
          {item(i)}
        </div>
      ))}
    </div>
  )
}

export function StillPart({ a }: { a: Still }) {
  return (
    <div className="st" data-still={a.still}>
      {a.still === 'tiles' && <Tiles a={a} />}
      {a.still === 'compare' && <Compare a={a} />}
      {a.still === 'story' && <Story a={a} />}
      {a.still === 'bars' && <Bars a={a} />}
      {a.still === 'labels' && <Labels a={a} />}
    </div>
  )
}
