import { useState } from 'react'
import { ArrowUp, Play, Undo2 } from 'lucide-react'
import { Do, Goal, Hit, Pick, plural, Reset, Row, Say, Slide, Stage, Stats, useClock } from './kit'
import { Movers } from './Cast'
import { shade, Shifts } from '../read/Strings'
import type { Sims } from './model'
import * as m from './solo'

// ——— Waiting doesn’t need a hand
export function OnepairSim({ set: _ }: { set: Sims['onepair'] }) {
  const [way, go] = useState<number[]>([])
  const b = m.bench(way),
    all = b.state.every((s) => s === 'done')
  return (
    <>
      <Goal now={{ done: all ? b.now : 99, puppets: b.state.filter((s) => s === 'done').length }} />
      <Shifts
        label={`Minute ${b.now}. Pim has stared at glue for ${b.idle} minutes.`}
        rows={b.rows}
        unit="min"
        end={Math.max(30, b.now + 2)}
        mark={{ at: b.now, say: way.length ? 'Now' : '' }}
      />
      <Movers
        go={(i) => go([...way, i])}
        list={m.puppets.map((name, i) => ({
          name,
          off: b.state[i] === 'done',
          next:
            b.state[i] === 'raw'
              ? 'Glue it, 2 min'
              : b.state[i] === 'dry'
                ? 'It’s dry! Paint it, 3 min'
                : b.state[i] === 'wet'
                  ? `Wait ${plural(b.left[i], 'minute')}, then paint`
                  : 'Finished',
        }))}
      />
      <Stats
        items={[
          ['On the clock', plural(b.now, 'minute')],
          ['Stared at glue', plural(b.idle, 'minute')],
          ['Finished', `${b.state.filter((s) => s === 'done').length} of 5`],
        ]}
      />
      <Row>
        <Do run={() => go(way.slice(0, -1))} off={!way.length}>
          <Undo2 /> Back
        </Do>
        <Reset run={() => go([])} />
      </Row>
      <Say>
        {!way.length ? (
          <>Every puppet needs glue, ten minutes to dry, and paint. The glue dries on its own.</>
        ) : all && b.now <= 27 ? (
          <b>
            Five puppets in {b.now} minutes instead of {m.apart}. Pim isn’t any quicker. There’s just
            hardly any staring.
          </b>
        ) : all ? (
          <>
            All of them are finished after {b.now} minutes, and {b.idle} of those were spent staring at
            glue. Is there something Pim could do in that time?
          </>
        ) : b.idle ? (
          <>Pim sat there and watched the glue dry. It didn’t dry any quicker.</>
        ) : (
          <>While one of them dries, the hands are free.</>
        )}
      </Say>
    </>
  )
}

// ——— Now, next, later
const shown = {
  now: (l: string) => `print('${l}')`,
  next: (l: string) => `Promise.resolve().then(() => print('${l}'))`,
  later: (l: string) => `setTimeout(() => print('${l}'))`,
}
export function WhatfirstSim({ set: _ }: { set: Sims['whatfirst'] }) {
  const [kinds, set] = useState<m.When[]>(() => m.letters.map(() => 'now')),
    [at, move] = useState(0)
  const film = m.order(kinds),
    look = film[Math.min(at, film.length - 1)],
    end = film[film.length - 1].out
  const [on, turn] = useClock(() => {
    if (at >= film.length - 1) return false
    move(at + 1)
  }, 420)
  const over = at >= film.length - 1
  return (
    <>
      <Goal now={{ right: over && end === m.word ? 1 : 0 }} />
      <div className="ct-loop">
        <ol aria-label="The script. Tap a line to change when it prints.">
          {kinds.map((k, i) => (
            <li key={i} className={look.line === i ? 'at' : ''}>
              <button
                aria-label={`Line ${i + 1}: ${k}`}
                onClick={() => {
                  turn(false)
                  move(0)
                  set(kinds.map((x, j) => (j === i ? m.whens[(m.whens.indexOf(x) + 1) % 3] : x)))
                }}
              >
                <b className={k}>{k}</b>
                <code>{shown[k](m.letters[i])}</code>
              </button>
            </li>
          ))}
        </ol>
        <div className="rooms">
          {(['next', 'later'] as const).map((k) => (
            <div key={k} className={k}>
              <small>
                {k === 'next' ? 'Next: right after the script' : 'Later: when nobody’s next'}
              </small>
              <p>
                {look[k].map((l) => (
                  <i key={l}>{l}</i>
                ))}
              </p>
            </div>
          ))}
        </div>
        <p className="out" role="img" aria-label={`Printed so far: ${look.out || 'nothing'}`}>
          {m.word.split('').map((l, i) => (
            <i key={i} className={!look.out[i] ? 'none' : look.out[i] === l ? 'good' : ''}>
              {look.out[i] ?? l}
            </i>
          ))}
        </p>
      </div>
      <Row>
        <Do
          main
          off={on}
          run={() => {
            if (over) move(0)
            turn(true)
          }}
        >
          <Play /> Run it
        </Do>
        <Do run={() => move(at + 1)} off={on || over}>
          One step
        </Do>
      </Row>
      <Say>
        {!at ? (
          <>Tap a line to change it from “now” to “next” or “later”. Then run it.</>
        ) : over && end === m.word ? (
          <b>STRING! The lines are still in the same order. Only the moment has changed.</b>
        ) : (
          look.say
        )}
      </Say>
    </>
  )
}

// ——— One after the other, or all at once?
export function TogetherSim({ set: _ }: { set: Sims['together'] }) {
  const [list, order] = useState(m.errands.map((e) => e.key)),
    [stop, wait] = useState<Record<string, boolean>>(
      Object.fromEntries(m.errands.map((e) => [e.key, true])),
    )
  const p = m.page(list, stop)
  return (
    <>
      <Goal now={{ time: p.time, broken: p.broken.length }} />
      <ol className="ct-lines">
        {list.map((key, i) => {
          const e = m.errands.find((x) => x.key === key)!
          return (
            <li key={key} className={p.broken.includes(key) ? 'bad' : ''}>
              <button
                className="up"
                disabled={!i}
                aria-label={`Move ${key} up`}
                onClick={() =>
                  order(list.map((k, j) => (j === i - 1 ? list[i] : j === i ? list[i - 1] : k)))
                }
              >
                <ArrowUp aria-hidden />
              </button>
              <button
                aria-label={`${key}: ${stop[key] ? 'waits here' : 'goes on'}`}
                aria-pressed={stop[key]}
                onClick={() => wait({ ...stop, [key]: !stop[key] })}
              >
                <code>
                  {key} = {stop[key] && <b>await</b>} load({e.needs ?? `'${key}'`})
                </code>
                <small>{e.secs} s</small>
              </button>
            </li>
          )
        })}
      </ol>
      <Shifts
        label={`The page is ready after ${p.time} seconds.`}
        rows={p.rows}
        unit="s"
        end={9}
        mark={{ at: p.time, say: 'Ready' }}
      />
      <Say>
        {p.broken.length ? (
          <>
            {p.broken.length === 1 && p.broken[0] === 'photo' ? 'The photo' : 'Something'} is asked for
            too early: nobody knows yet who plays the king. That one really has to wait.
          </>
        ) : p.time <= 3 ? (
          <b>
            Three seconds. Everything that can start has started, and the only one that waits is the
            photo.
          </b>
        ) : p.time === 8 ? (
          <>Every line waits for the one above. Tap a line to take its “await” away.</>
        ) : (
          <>
            {p.time} seconds. Is there still something that waits, although it could have started
            earlier?
          </>
        )}
      </Say>
    </>
  )
}

// ——— Please don’t hog the stage
export function HoldupSim({ set: _ }: { set: Sims['holdup'] }) {
  const [at, set] = useState(m.pieces.length - 1),
    [t, move] = useState(0)
  const size = m.pieces[at],
    s = m.speech(size)
  const [on, turn] = useClock(() => {
    if (t >= s.total) return (move(s.total), false)
    move(Math.min(s.total, t + 20))
  }, 50)
  const X = (ms: number) => 40 + (ms / 1700) * 350,
    last = s.frames.filter((f) => f * (1000 / 60) <= t).pop() ?? 0
  return (
    <>
      <Goal now={{ worst: s.worst, extra: s.extra }} />
      <Stage
        h={196}
        label={`The speech comes in pieces of ${size} milliseconds. ${s.frames.length} of ${s.all} pictures are drawn, and a tap waits up to ${s.worst} milliseconds.`}
      >
        <text x={58} y={16} fontSize={12} fontWeight={700}>
          The dragon on the screen
        </text>
        {s.frames.map((f) => (
          <circle key={f} cx={X(f * (1000 / 60))} cy={44} r={3} fill="#12a66a" />
        ))}
        <g transform={`translate(${X(last * (1000 / 60))} 44)`}>
          <circle r={13} fill="#7fe5b4" stroke="#15171b" strokeWidth={2.4} />
          <circle cx={-4} cy={-2} r={1.8} fill="#15171b" />
          <circle cx={4} cy={-2} r={1.8} fill="#15171b" />
          <path d="M-5 4Q0 8 5 4" stroke="#15171b" strokeWidth={1.8} fill="none" />
        </g>
        <text x={58} y={82} fontSize={12} fontWeight={700}>
          The speech
        </text>
        {s.breaks.map((b) => (
          <rect
            key={b}
            x={X(b - size)}
            y={90}
            width={Math.max(0.6, X(size) - X(0) - (size > 40 ? 1.4 : 0.5))}
            height={26}
            fill="#8db8ff"
            stroke={size > 40 ? '#15171b' : 'none'}
            strokeWidth={1.4}
          />
        ))}
        <text x={58} y={138} fontSize={12} fontWeight={700}>
          Taps, and how long they wait
        </text>
        {s.answered.map((a) => (
          <g key={a.at}>
            <path
              d={`M${X(a.at)} 160H${X(a.at + a.wait)}`}
              stroke={a.wait > 50 ? '#e2583c' : '#12a66a'}
              strokeWidth={7}
              strokeLinecap="round"
              opacity={0.55}
            />
            <circle cx={X(a.at)} cy={160} r={5} fill="#ffcf4a" stroke="#15171b" strokeWidth={2} />
          </g>
        ))}
        <path d={`M${X(t)} 26V172`} stroke="var(--ink)" strokeWidth={2} strokeDasharray="4 4" />
        <text x={X(s.total)} y={190} textAnchor="middle" fontSize={12}>
          {s.total} ms
        </text>
      </Stage>
      <Slide
        label="Stop for a moment every"
        value={at}
        max={m.pieces.length - 1}
        set={(v) => (turn(false), move(0), set(v))}
        show={size === 1200 ? 'never' : size + ' ms'}
      />
      <Row>
        <Do main off={on} run={() => (move(0), turn(true))}>
          <Play /> Watch in slow motion
        </Do>
      </Row>
      <Stats
        items={[
          ['Pictures drawn', `${s.frames.length} of ${s.all}`],
          ['A tap waits up to', s.worst + ' ms'],
          ['The speech takes', s.extra ? `${s.extra.toFixed(1)}% longer` : 'as long as it takes'],
        ]}
      />
      <Say>
        {size === 1200 ? (
          <>
            The speech is one single piece. For more than a second, nobody can move the dragon or answer
            a tap.
          </>
        ) : size === 50 ? (
          <b>
            Every tap gets an answer within 50 milliseconds, and the speech is hardly any longer. That’s
            the usual compromise.
          </b>
        ) : size > 50 ? (
          <>Better, but whoever taps at the wrong moment still notices the wait.</>
        ) : (
          <>Very smooth. But now, the breaks themselves cost quite a lot.</>
        )}
      </Say>
    </>
  )
}

// ——— The old answer comes last
export function LateanswerSim({ set: _ }: { set: Sims['lateanswer'] }) {
  const [delays, set] = useState([300, 300, 300]),
    [care, pick] = useState<m.Care>('any')
  const s = m.search(delays, care),
    plain = m.search(delays, 'any')
  const end = Math.max(2, ...s.asks.map((a) => a.back + 0.3))
  return (
    <>
      <Goal now={{ wrong: plain.right ? 0 : 1, right: s.right ? 1 : 0, asks: s.asks.length }} />
      {m.typed.map((w, i) => (
        <Slide
          key={w}
          label={`Answer for “${w}” takes`}
          value={delays[i]}
          min={100}
          max={1500}
          step={100}
          set={(v) => set(delays.map((d, k) => (k === i ? v : d)))}
          show={delays[i] + ' ms'}
        />
      ))}
      <Shifts
        label={`In the end, the page shows results for ${s.end}.`}
        rows={[
          ...m.typed.map((w) => {
            const a = s.asks.find((x) => x.say === w)
            return {
              name: `“${w}”`,
              bars: a
                ? [
                    {
                      from: a.sent,
                      to: a.back,
                      kind: a.gone ? ('wait' as const) : undefined,
                      say: a.back - a.sent > 0.5 ? (a.gone ? 'too late' : 'on its way') : '',
                    },
                  ]
                : [],
            }
          }),
          {
            name: 'Page',
            bars: s.shown.map((x, i) => {
              const to = s.shown[i + 1]?.at ?? end
              return {
                from: x.at,
                to,
                kind: x.say === 'fox' ? ('done' as const) : ('bad' as const),
                say: to - x.at > 0.18 ? x.say : '',
              }
            }),
          },
        ]}
        unit="s"
        end={end}
        mark={{ at: 0.4, say: 'typed “fox”' }}
      />
      <Pick
        label="What does the page do with the answers?"
        value={care}
        set={pick}
        options={[
          ['any', 'Shows whatever comes'],
          ['newest', 'Ignores old ones'],
          ['pause', 'Asks after a pause'],
        ]}
      />
      <Stats
        items={[
          ['The search box says', 'fox'],
          ['The page shows', s.end],
          ['Requests', s.asks.length],
        ]}
      />
      <Say>
        {care === 'any' && s.right ? (
          <>The answers happen to come in the right order. What if the one for “f” takes longer?</>
        ) : care === 'any' ? (
          <>
            “{s.end}” was asked first and answered last, so it covers up the right result. And it stays
            there.
          </>
        ) : care === 'newest' ? (
          <b>
            Every request has a number, and only the newest one counts. No matter how late the others
            are, they can’t do any harm.
          </b>
        ) : (
          <>
            <b>One request instead of three.</b> But the result comes a bit later, and with a second
            search, the same thing could happen again. Good pages do both.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Ten at a time
export function FewatatimeSim({ set: _ }: { set: Sims['fewatatime'] }) {
  const [limit, set] = useState(m.posters),
    [way, pick] = useState<m.Way>('groups')
  const r = m.printer(limit, way),
    span = Math.max(26, r.time),
    X = (t: number) => 12 + (t / span) * 376,
    h = Math.min(20, 168 / limit)
  return (
    <>
      <Goal now={{ refused: r.refused, time: r.time }} />
      <Stage
        h={206}
        label={`${limit} at the same time: ${r.refused} posters are refused, and the last one is ready after ${r.time.toFixed(0)} seconds.`}
      >
        {r.jobs.map((j, i) => (
          <rect
            key={i}
            x={X(j.from)}
            y={6 + j.lane * h}
            width={Math.max(2, X(j.to) - X(j.from) - 1)}
            height={Math.max(1.4, h - Math.min(3, h * 0.25))}
            rx={Math.min(4, h / 4)}
            fill={j.refused ? '#e2583c' : ['#ffcf4a', '#8db8ff', '#7fe5b4', '#c9b6ff'][i % 4]}
            stroke={h > 8 ? '#15171b' : 'none'}
            strokeWidth={1.4}
          />
        ))}
        <path d="M12 180H388" stroke="var(--line)" strokeWidth={2} />
        {[0, 1, 2, 3, 4].map((k) => (
          <text
            key={k}
            x={12 + k * 94}
            y={198}
            textAnchor={!k ? 'start' : k === 4 ? 'end' : 'middle'}
            fontSize={12}
          >
            {Math.round((span * k) / 4)} s
          </text>
        ))}
      </Stage>
      <Slide
        label="At the same time"
        value={limit}
        min={1}
        max={m.posters}
        set={set}
        show={String(limit)}
      />
      <Pick
        label="When does the next one start?"
        value={way}
        set={pick}
        options={[
          ['groups', 'When the whole group is done'],
          ['pool', 'As soon as one is done'],
        ]}
      />
      <Stats
        items={[
          ['Refused', `${r.refused} of 40`],
          ['Last one ready after', r.time < 10 ? r.time.toFixed(1) + ' s' : Math.round(r.time) + ' s'],
          ['Slots in use', r.busy + '%'],
        ]}
      />
      <Say>
        {r.refused ? (
          <>
            The printer takes ten at once and refuses the rest. {plural(r.refused, 'poster')} will never
            be printed, but it was over quickly.
          </>
        ) : limit === 10 && way === 'pool' ? (
          <b>
            All 40 are printed, and as quickly as this printer can. As soon as one is done, the next one
            starts.
          </b>
        ) : way === 'groups' && limit > 1 ? (
          <>
            Nothing is refused. But look at the gaps: everyone waits for the slowest one of their group.
          </>
        ) : (
          <>Nothing is refused, but the printer could do more at the same time.</>
        )}
      </Say>
    </>
  )
}

// ——— No loose ends
const spots = [
  [200, 30],
  [66, 100],
  [200, 100],
  [334, 100],
  [140, 176],
  [260, 176],
]
export function NostringsSim({ set: _ }: { set: Sims['nostrings'] }) {
  const [h, set] = useState(() => m.hang(false)),
    [seen, note] = useState(0)
  const n = m.loose(h),
    gone = h.mood.some((x) => x !== 'runs')
  return (
    <>
      <Goal now={{ loose: seen, tied: +h.tied, left: n, fell: +gone }} />
      <Pick
        label="How are they started?"
        value={h.tied ? 'tied' : 'loose'}
        set={(v) => set(m.hang(v === 'tied'))}
        options={[
          ['loose', 'Started and forgotten'],
          ['tied', 'Tied to whoever started them'],
        ]}
      />
      <Stage h={214} label={`${n} of 6 still run, although nobody holds them anymore.`}>
        {m.troupe.map((x, i) => {
          if (x.up < 0) return null
          const [a, b] = spots[x.up],
            [c, d] = spots[i],
            cut = h.mood[x.up] !== 'runs' || h.mood[i] !== 'runs'
          return (
            <path
              key={x.name}
              d={cut ? `M${c} ${d - 18}q6 -9 -2 -18t3 -14` : `M${a} ${b}L${c} ${d}`}
              stroke={cut && h.mood[i] === 'runs' ? '#e2583c' : 'var(--ink)'}
              strokeWidth={cut ? 2 : 2.8}
              strokeDasharray={cut ? '4 4' : undefined}
              opacity={cut && h.mood[i] !== 'runs' ? 0.15 : 1}
              fill="none"
            />
          )
        })}
        {m.troupe.map((x, i) => {
          const mood = h.mood[i],
            off = m.dangling(h, i),
            body = (
              <>
                <rect
                  x={-46}
                  y={-19}
                  width={92}
                  height={38}
                  rx={12}
                  fill={mood !== 'runs' ? 'var(--shade)' : off ? '#ffa593' : shade(x.name, i)}
                  stroke={mood === 'fell' ? '#e2583c' : mood === 'stopped' ? 'var(--line)' : '#15171b'}
                  strokeWidth={2.6}
                />
                <text
                  y={-1}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  style={{ fill: mood === 'runs' ? '#15171b' : 'var(--soft)' }}
                >
                  {x.name}
                </text>
                <text
                  y={13}
                  textAnchor="middle"
                  fontSize={10.5}
                  style={{ fill: mood === 'runs' ? '#15171b' : 'var(--soft)' }}
                >
                  {mood === 'fell'
                    ? 'fell over'
                    : mood === 'stopped'
                      ? 'stopped'
                      : off
                        ? 'runs alone'
                        : 'runs'}
                </text>
              </>
            )
          return (
            <g key={x.name} transform={`translate(${spots[i].join(' ')})`}>
              {mood === 'runs' ? (
                <Hit
                  label={`${x.name} falls over`}
                  run={() => {
                    const next = m.trip(h, i)
                    set(next)
                    note(Math.max(seen, m.loose(next)))
                  }}
                >
                  {body}
                </Hit>
              ) : (
                body
              )}
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['Run without anybody above', n],
          ['Has somebody heard of it?', !gone ? 'nothing to hear' : h.heard ? 'yes, Bo has' : 'no'],
        ]}
      />
      <Row>
        <Reset run={() => set(m.hang(h.tied))} />
      </Row>
      <Say>
        {!gone ? (
          <>Tap somebody to let them fall over. What happens to all the others?</>
        ) : h.tied ? (
          <b>
            One of them falls over, and the news goes up. Everybody stops in an orderly way, and Bo knows
            why.
          </b>
        ) : n ? (
          <>
            {plural(n, 'task')} {n === 1 ? 'goes' : 'go'} on without anybody who waits for{' '}
            {n === 1 ? 'it' : 'them'}. The lights will still be on tomorrow morning.
          </>
        ) : (
          <>It fell over, and nobody noticed. The others just go on as if nothing had happened.</>
        )}
      </Say>
    </>
  )
}
