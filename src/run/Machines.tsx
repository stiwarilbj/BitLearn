import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import type { Net } from './model'
import { threadColors } from './Threads'
import './machines.css'

// What the machines of a cluster said to each other. Time runs down, every machine has a line, and every
// message is an arrow from the moment it was sent to the moment it arrived. The arrows need the real
// height of the rows, because text wraps.
const tint = (i: number) => ({ '--who': threadColors[i % threadColors.length] }) as CSSProperties
type Card = { values: Map<string, string>; fresh: string[]; up: boolean }
// What each machine knew after row `at`
const cards = (n: Net, at: number): Card[] =>
  n.names.map((_, i) => {
    const c: Card = {
      values: new Map(n.first.filter((f) => f[0] === i).map(([, k, v]) => [k, v])),
      fresh: [],
      up: true,
    }
    n.rows.slice(0, at + 1).forEach(([, who, kind, , , state], r) => {
      if (who !== i) return
      if (kind === 'crash') c.up = false
      if (kind === 'restart') c.up = true
      state.forEach(([k, v]) => c.values.set(k, v))
      if (r === at) c.fresh = state.map(([k]) => k)
    })
    return c
  })

function Arrows({ n, mid, wide, at }: { n: Net; mid: number[]; wide: number; at: number }) {
  const x = (who: number) => (who + 0.5) * wide,
    end = mid.at(-1)! + 14
  // Times when a machine was down or frozen
  const off = n.names.flatMap((_, who) => {
    const out: { who: number; from: number; to: number; kind: string }[] = []
    let since = -1
    n.rows.forEach(([t, w, kind], i) => {
      if (w !== who) return
      if (kind === 'crash') since = i
      if (kind === 'restart' && since >= 0) {
        out.push({ who, from: mid[since], to: mid[i], kind: 'down' })
        since = -1
      }
      if (kind === 'pause') {
        const ms = +(n.rows[i][3].match(/\d+/)?.[0] ?? 0),
          back = n.rows.findIndex((r, j) => j > i && r[0] >= t + ms)
        out.push({ who, from: mid[i], to: back < 0 ? end : mid[back], kind: 'ice' })
      }
    })
    if (since >= 0) out.push({ who, from: mid[since], to: end, kind: 'down' })
    return out
  })
  return (
    <svg aria-hidden="true" width={wide * n.names.length} height={end}>
      {n.names.map((name, i) => (
        <path key={name} className="net-life" d={`M${x(i)} 0V${end}`} style={tint(i)} />
      ))}
      {off.map((o, i) => (
        <path key={i} className={'net-' + o.kind} d={`M${x(o.who)} ${o.from}V${o.to}`} />
      ))}
      {n.links.map(([from, row, to, stop, , lost], i) => {
        if (from === to) return null
        const whole = stop >= 0 && !lost,
          [x1, y1] = [x(from), mid[row]],
          part = whole ? 1 : 0.6,
          x2 = x1 + (x(to) - x1) * part,
          y2 = whole ? mid[stop] : y1 + 17,
          far = Math.hypot(x2 - x1, y2 - y1),
          // The arrow ends right before the dot.
          k = whole ? (far - 7) / far : 1,
          [ex, ey] = [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k],
          turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
        return (
          <g
            key={i}
            style={tint(from)}
            className="net-way"
            data-on={at >= 0 && (row === at || stop === at) ? true : undefined}
            data-off={at >= 0 && row > at ? true : undefined}
            data-lost={lost || undefined}
          >
            <path d={`M${x1} ${y1}L${ex} ${ey}`} />
            {whole ? (
              <path
                className="tip"
                d="M0 0L-8 -4.2V4.2Z"
                transform={`translate(${ex} ${ey}) rotate(${turn})`}
              />
            ) : (
              lost && <path className="cross" d={`M${ex - 4.5} ${ey - 4.5}l9 9m0 -9l-9 9`} />
            )}
          </g>
        )
      })}
      {n.rows.map(
        ([, who, kind], i) =>
          who >= 0 && (
            <circle
              key={i}
              cx={x(who)}
              cy={mid[i]}
              r={at === i ? 7.5 : 5.5}
              style={tint(who)}
              data-kind={kind}
              data-off={at >= 0 && i > at ? true : undefined}
            />
          ),
      )}
    </svg>
  )
}
export function NetView({ n }: { n: Net }) {
  const list = useRef<HTMLOListElement>(null),
    last = n.rows.length - 1,
    [at, go] = useState(-1),
    [on, play] = useState(false),
    [size, measure] = useState<{ mid: number[]; wide: number }>({ mid: [], wide: 40 })
  const longest = Math.max(...n.names.map((s) => s.length)),
    known = n.first.length > 0 || n.rows.some((r) => r[5].length)
  useLayoutEffect(() => {
    const ol = list.current!
    const look = () => {
      const room = (ol.clientWidth * 0.44) / n.names.length
      measure({
        wide: Math.floor(Math.max(24, Math.min(room, Math.max(38, longest * 8.6 + 8)))),
        mid: [...ol.children]
          .filter((e) => e.tagName === 'LI')
          .map((e) => {
            const li = e as HTMLElement
            return li.offsetTop + li.offsetHeight / 2
          }),
      })
    }
    look()
    const watch = new ResizeObserver(look)
    // The list itself stops growing at some point, but its rows still change when text wraps.
    ;[ol, ...ol.querySelectorAll('li')].forEach((e) => watch.observe(e))
    return () => watch.disconnect()
  }, [n, longest])
  useEffect(() => {
    if (!on) return
    const id = setTimeout(() => (at < last ? go(at + 1) : play(false)), 900)
    return () => clearTimeout(id)
  }, [on, at, last])
  useEffect(() => {
    const ol = list.current!,
      li = ol.querySelectorAll('li')[at]
    if (li) ol.scrollTop = Math.max(0, li.offsetTop - ol.clientHeight / 2)
  }, [at])
  const step = (to: number) => {
    play(false)
    go(to)
  }
  const shown = known ? cards(n, at < 0 ? last : at) : []
  return (
    <figure className="net" data-walking={at >= 0 || undefined}>
      {n.title && <figcaption>{n.title}</figcaption>}
      {known && (
        <div className="net-cards">
          {shown.map((c, i) => (
            <section key={n.names[i]} style={tint(i)} data-down={!c.up || undefined}>
              <b>{n.names[i]}</b>
              {[...c.values].map(([k, v]) => (
                <span key={k} data-new={(at >= 0 && c.fresh.includes(k)) || undefined}>
                  <small>{k}</small> {v}
                </span>
              ))}
              {!c.up && <em>down</em>}
            </section>
          ))}
        </div>
      )}
      <div
        className="net-names"
        style={{ '--wide': size.wide + 'px' } as CSSProperties}
        aria-hidden="true"
      >
        <i />
        {n.names.map((name, i) => (
          <b key={name} style={tint(i)}>
            {name}
          </b>
        ))}
      </div>
      <ol
        ref={list}
        style={{ '--rail': size.wide * n.names.length + 'px' } as CSSProperties}
        tabIndex={0}
        aria-label="What happened, from top to bottom"
      >
        {n.rows.map(([t, who, kind, text, say, state, bad], i) => (
          <li
            key={i}
            data-kind={kind}
            data-on={at === i || undefined}
            data-off={(at >= 0 && i > at) || undefined}
            style={who >= 0 ? tint(who) : undefined}
          >
            <time>{t}</time>
            <span>
              <span>
                {who >= 0 && <b>{n.names[who]}</b>} {text}
              </span>
              {say.map((s, j) => (
                <q key={j}>{s}</q>
              ))}
              {state.map(([k, v]) => (
                <code key={k}>
                  {k} {v}
                </code>
              ))}
              {bad && <strong>{bad}</strong>}
            </span>
          </li>
        ))}
        {size.mid.length === n.rows.length && n.rows.length > 0 && (
          <div className="net-svg">
            <Arrows n={n} mid={size.mid} wide={size.wide} at={at} />
          </div>
        )}
      </ol>
      {n.more > 0 && <p className="run-more">and {n.more.toLocaleString('en-US')} more moments</p>}
      {last > 0 && (
        <div className="film-steps">
          <button aria-label="One moment back" disabled={at < 1} onClick={() => step(at - 1)}>
            <ChevronLeft />
          </button>
          <p aria-live="polite">
            <small>
              {at < 0 ? 'Milliseconds, from top to bottom' : `Moment ${at + 1} of ${last + 1}`}
            </small>
            {at < 0 ? 'Walk through it step by step' : `After ${n.rows[at][0]} ms`}
          </p>
          <button aria-label="One moment forward" disabled={at === last} onClick={() => step(at + 1)}>
            <ChevronRight />
          </button>
          <button
            aria-label="Play from the beginning"
            data-on={on || undefined}
            onClick={() => {
              go(0)
              play(true)
            }}
          >
            <Play />
          </button>
        </div>
      )}
    </figure>
  )
}
