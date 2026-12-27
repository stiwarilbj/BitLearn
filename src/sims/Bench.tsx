import { useMemo, useState } from 'react'
import {
  Do,
  Goal,
  Hit,
  listed,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars, type Hue } from './Rig'
import { Board, Lines, Part, Pile, Result, Side, Source, TapTree } from './Reef'
import type { Sims } from './model'
import * as m from './cups'

// ——— Tiles on a tree
export function TreetilesSim({ set: _ }: { set: Sims['treetiles'] }) {
  const [which, take] = useState(0),
    [all, choose] = useState<m.Choice[]>(m.trees.map(() => ({}))),
    [at, go] = useState(0)
  const top = m.trees[which].top,
    best = useMemo(() => m.trees.map((t) => m.cheapest(t.top)), []),
    now = m.covered(top, all[which]),
    knot = m.find(top, at)!,
    head = now.heads[now.of.get(at) ?? -1],
    fit = knot.kind === 'name' ? [] : m.tiles(knot),
    set = (c: m.Choice) => choose(all.map((x, i) => (i === which ? c : x))),
    good = all.filter((c, i) => m.covered(m.trees[i].top, c).beats === best[i].beats).length
  return (
    <>
      <Goal now={{ best: good }} />
      <Pick
        label="Line"
        options={m.trees.map((t, i) => [i, t.say] as [number, string])}
        value={which}
        set={(i) => {
          take(i)
          go(0)
        }}
      />
      <div className="rf-tiles">
        <TapTree
          t={m.knotOf(top)}
          label="The tree with its tiles"
          look={(d) => (now.of.has(d.knot.id!) ? 'tile' + (now.of.get(d.knot.id!)! % 6) : 'bare')}
          hot={(d) => d.knot.id === at}
          tap={(_, k) => go(k.id!)}
          name={(k) => `Knot ${k.name === '+' ? 'plus' : k.name === '*' ? 'times' : k.name}`}
          on={(k) => k.id === at}
        />
      </div>
      {knot.kind === 'name' ? (
        <p className="rf-hint">
          <code>{knot.say}</code> is in a cup already. It needs no tile.
        </p>
      ) : head !== at ? (
        <p className="rf-hint">
          This knot lies under a larger tile. Tap <code>{m.find(top, head)!.say}</code> above it to
          change that.
        </p>
      ) : (
        <Pick
          label="Tiles that fit here"
          options={fit.map((t, i) => [i, `${t.name}: ${plural(t.beats, 'beat')}`] as [number, string])}
          value={all[which][at] ?? 0}
          set={(i) => set({ ...all[which], [at]: i })}
        />
      )}
      <Side>
        <Part name="The machine’s words">
          <Lines
            label="Code"
            list={now.lines.map((l) => ({
              say: <span className={'rf-mark tile' + (l.tile % 6)}>{l.say}</span>,
              note: l.beats,
            }))}
          />
        </Part>
        <div className="rf-col">
          <Bars
            label="Beats"
            rows={[
              {
                name: 'Small tiles only',
                part: m.covered(top, {}).beats / 12,
                say: String(m.covered(top, {}).beats),
                hue: 'dim',
              },
              {
                name: 'Yours',
                part: now.beats / 12,
                say: String(now.beats),
                hue: now.beats === best[which].beats ? 'good' : 'warm',
              },
            ]}
          />
          <Row>
            <Do run={() => set(m.largest(top))}>Always the largest</Do>
            <Do run={() => set({})}>Always the smallest</Do>
          </Row>
        </div>
      </Side>
      <Say>
        {now.beats === best[which].beats ? (
          <b>{plural(now.beats, 'beat')}. There’s no cheaper way to cover this tree.</b>
        ) : (
          <>
            {plural(now.beats, 'beat')}. There’s a cheaper way. Tap a sign and see which other tiles fit
            on it.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Four cups on the table
export function CupjuggleSim({ set: _ }: { set: Sims['cupjuggle'] }) {
  const [past, keep] = useState<m.Desk[]>([m.start()]),
    d = past[past.length - 1],
    [last, note] = useState(99)
  const least = useMemo(() => m.fewest(), []),
    done = d.at >= m.work.length
  if (done && d.trips < last) note(d.trips)
  const next = () => {
      const n = m.serve(d)
      keep([...past, n])
      return !n.wants && n.at < m.work.length
    },
    put = (i: number) => keep([...past, m.away(d, i)])
  const line = m.work[d.at]
  return (
    <>
      <Goal now={{ trips: last }} />
      <Side>
        <Part name="The work">
          <Lines
            label="The work"
            numbers
            list={m.work.map((l, i) => ({ say: l.say, hue: i < d.at ? 'dim' : undefined }))}
            hot={d.at}
          />
        </Part>
        <div className="rf-col">
          <Part name="On the table">
            <ul className="rf-cups">
              {d.cups.map((c, i) => {
                const until = c ? m.nextUse(c, d.at) : 0
                return (
                  <li key={i} className={c ? (line?.needs.includes(c) ? 'busy' : 'full') : ''}>
                    <b>{c ?? 'empty'}</b>
                    <small>{!c ? '\u00a0' : until === d.at ? 'needed now' : `line ${until}`}</small>
                    <button
                      disabled={!m.mayGo(d, i)}
                      onClick={() => put(i)}
                      aria-label={c ? `Take ${c} away` : `Cup ${i + 1}`}
                    >
                      take away
                    </button>
                  </li>
                )
              })}
            </ul>
          </Part>
          <Part name="In the cellar">
            <p className="rf-chips">
              {d.cellar.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </p>
          </Part>
        </div>
      </Side>
      <Row>
        <Do main run={next} off={done || (!!d.wants && !d.cups.includes(undefined))}>
          Next line
        </Do>
        <Do run={() => keep(past.slice(0, -1))} off={past.length < 2}>
          One back
        </Do>
        <Reset run={() => keep([m.start()])} off={past.length < 2} />
      </Row>
      <Stats
        items={[
          ['Trips', String(d.trips)],
          ['Beats on the stairs', String(d.trips * 3)],
          ['Your best', last === 99 ? '–' : String(last)],
        ]}
      />
      <Say>
        {done ? (
          d.trips <= least ? (
            <b>{plural(d.trips, 'trip')}. It can’t be done with fewer.</b>
          ) : (
            <>
              Done with {plural(d.trips, 'trip')}. It can be done with fewer. Which cup won’t be needed
              for the longest time?
            </>
          )
        ) : d.wants ? (
          <b>
            <code>{d.wants}</code> needs a cup, and all four are taken. Whose value goes away?
          </b>
        ) : (
          <>
            Under each value, you can see in which line it’s needed next. Whatever is only here and still
            needed has to be carried down first.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Neighbors never share a color
const paints: Hue[] = ['warm', 'cool', 'good', 'bad', 'violet']
export function ColormapSim({ set: _ }: { set: Sims['colormap'] }) {
  const [text, write] = useState(m.mapText),
    [brush, dip] = useState(0),
    [of, paint] = useState<Record<string, number>>({}),
    [near, show] = useState('')
  const x = useMemo(() => m.mapWeb(text), [text])
  const names = typeof x === 'string' ? [] : x.web.names,
    lines = typeof x === 'string' ? [] : m.edges(x.web),
    bad = lines.filter(([a, b]) => of[a] !== undefined && of[a] === of[b]),
    left = names.filter((n) => of[n] === undefined).length,
    pairs = typeof x === 'string' ? [] : x.web.pairs,
    gone = pairs.filter(([a, b]) => of[a] !== undefined && of[a] === of[b]).length,
    used = new Set(names.flatMap((n) => (of[n] === undefined ? [] : [of[n]]))).size
  const spot = (n: string) => {
    const i = names.indexOf(n),
      a = (i / names.length) * 2 * Math.PI - Math.PI / 2
    return [160 + Math.cos(a) * 118, 122 + Math.sin(a) * 98]
  }
  return (
    <>
      <Goal
        now={{ right: +(!!names.length && !left && !bad.length), colors: used, gone: +(gone > 0) }}
      />
      <Side wide={230}>
        <div className="rf-col">
          <Source
            code={text}
            set={(s) => {
              write(s)
              paint({})
            }}
          />
          <Pick
            label="Color"
            options={[0, 1, 2, 3].map((c) => [c, `cup ${c}`] as [number, string])}
            value={brush}
            set={dip}
          />
        </div>
        {typeof x === 'string' ? (
          <p className="rf-hint">{x}</p>
        ) : (
          <svg
            className="rf-map"
            viewBox="0 0 320 244"
            role="group"
            aria-label="Who is needed at the same time as whom"
          >
            {lines.map(([a, b]) => {
              const [x1, y1] = spot(a),
                [x2, y2] = spot(b)
              return (
                <path
                  key={a + b}
                  d={`M${x1} ${y1}L${x2} ${y2}`}
                  className={
                    bad.some(([p, q]) => p === a && q === b)
                      ? 'bad'
                      : near === a || near === b
                        ? 'near'
                        : ''
                  }
                />
              )
            })}
            {pairs.map(([a, b]) => {
              const [x1, y1] = spot(a),
                [x2, y2] = spot(b)
              return <path key={'p' + a + b} d={`M${x1} ${y1}L${x2} ${y2}`} className="wish" />
            })}
            {names.map((n) => {
              const [cx, cy] = spot(n)
              return (
                <Hit
                  key={n}
                  label={`Paint ${n}`}
                  on={of[n] !== undefined}
                  run={() => {
                    show(n)
                    const c = { ...of }
                    if (c[n] === brush) delete c[n]
                    else c[n] = brush
                    paint(c)
                  }}
                >
                  <g className={'knot ' + (of[n] === undefined ? '' : paints[of[n]])}>
                    <circle cx={cx} cy={cy} r={20} />
                    <text x={cx} y={cy + 4}>
                      {n}
                    </text>
                  </g>
                </Hit>
              )
            })}
          </svg>
        )}
      </Side>
      <Row>
        <Reset run={() => paint({})} off={!Object.keys(of).length} name="Wash it off" />
        <Do
          run={() => {
            write(m.mapText)
            paint({})
          }}
          off={text === m.mapText}
        >
          Old text
        </Do>
      </Row>
      <Stats
        items={[
          ['Without a cup', String(left)],
          ['Quarrels', String(bad.length)],
          ['Cups used', String(used)],
          ['Copies gone', `${gone} of ${pairs.length}`],
        ]}
      />
      <Say>
        {bad.length ? (
          <b>
            <code>{bad[0][0]}</code> and <code>{bad[0][1]}</code> are needed at the same time. In one
            cup, one of them would be lost.
          </b>
        ) : left ? (
          <>
            A line between two names means that both are needed at the same time. The dashed one would
            like to share a cup, since one is a copy of the other.
          </>
        ) : gone < pairs.length ? (
          <>
            No quarrels. But the two on the dashed line have different cups, so a copy is still needed.
          </>
        ) : (
          <b>{plural(used, 'cup')}, no quarrels, and the copy isn’t needed anymore.</b>
        )}
      </Say>
    </>
  )
}

// ——— Somebody has to go
export function WhogoesSim({ set: _ }: { set: Sims['whogoes'] }) {
  const [goes, send] = useState<string[]>([])
  const x = useMemo(() => m.spill(goes), [goes]),
    fits = !x.extra.length
  return (
    <>
      <Goal now={{ fits: +fits, beats: x.beats }} />
      <Part name="Who lives in the cellar?">
        <Row>
          {m.spillNames.map((n) => (
            <Toggle
              key={n}
              on={goes.includes(n)}
              set={() => send(goes.includes(n) ? goes.filter((g) => g !== n) : [...goes, n])}
            >
              {n}
            </Toggle>
          ))}
        </Row>
      </Part>
      <Part name="Values that need a cup on each line, at most">
        <ol className="rf-press" aria-label="The program with the cups it needs">
          {x.lines.map((l, i) => (
            <li key={i}>
              <code>{l.say}</code>
              <span aria-label={plural(l.most, 'cup')}>
                {Array.from({ length: l.most }, (_, k) => (
                  <i key={k} className={k < 4 ? 'good' : 'bad'} />
                ))}
              </span>
            </li>
          ))}
        </ol>
      </Part>
      <Bars
        label="Beats"
        rows={[
          {
            name: 'All beats',
            part: x.beats / 400,
            say: String(x.beats),
            hue: fits ? (x.beats <= 160 ? 'good' : 'warm') : 'dim',
          },
          { name: 'on the stairs', part: (x.trips * 3) / 400, say: String(x.trips * 3), hue: 'violet' },
        ]}
      />
      <Say>
        {!fits ? (
          <>
            {goes.length ? 'That’s not enough yet. ' : ''}In some lines, more than four values need a
            cup. The compiler would have to send away <b>{listed(x.extra)}</b> as well.
          </>
        ) : x.beats <= 160 ? (
          <b>It fits, with only {plural(x.trips, 'trip')}. The loop never has to take the stairs.</b>
        ) : (
          <>
            It fits, but with {plural(x.trips, 'trip')}.{' '}
            {x.trips > 20
              ? 'Somebody has to take the stairs in every single round.'
              : 'Is there anyone the loop doesn’t need?'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— Once from top to bottom
export function OnewalkSim({ set: _ }: { set: Sims['onewalk'] }) {
  const [cups, put] = useState(4),
    [rule, take] = useState<m.Rule>('newest'),
    [list, edit] = useState(m.bars),
    [who, pick] = useState('wind'),
    [at, go] = useState(0),
    [seen, note] = useState({ free: 9, three: 9 })
  const x = useMemo(() => m.oneWalk(list, cups, rule), [list, cups, rule]),
    end = x.trail.length,
    same = list === m.bars
  const step = () => {
      go(Math.min(end, at + 1))
      return at + 1 < end
    },
    [on, turn] = useClock(step, 600)
  const back = () => {
    turn(false)
    go(0)
  }
  const done = at >= end
  if (done && same) {
    if (!x.out.length && cups < seen.free) note({ ...seen, free: cups })
    if (cups === 3 && x.out.length < seen.three) note({ ...seen, three: x.out.length })
  }
  const now = x.trail[at - 1],
    out = new Set(x.trail.slice(0, at).flatMap((t) => (t.out ? [t.out] : []))),
    placed = new Set(x.trail.slice(0, at).map((t) => t.name)),
    cupOf = (n: string) =>
      x.trail
        .slice(0, at)
        .findLast((t) => t.busy.includes(n))
        ?.busy.indexOf(n),
    w = 22
  const one = list.find((b) => b.name === who)!,
    move = (b: Partial<m.Bar>) => {
      back()
      edit(list.map((x) => (x.name === who ? { ...x, ...b } : x)))
    }
  return (
    <>
      <Goal now={{ free: seen.free, three: seen.three }} />
      <Pick
        label="Cups"
        options={[2, 3, 4, 5].map((n) => [n, String(n)] as [number, string])}
        value={cups}
        set={(n) => {
          back()
          put(n)
        }}
      />
      <Pick
        label="If no cup is free, send away"
        options={Object.entries(m.rules) as [m.Rule, string][]}
        value={rule}
        set={(r) => {
          back()
          take(r)
        }}
      />
      <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
      <svg
        className="rf-spans"
        viewBox={`0 0 330 ${list.length * 25 + 24}`}
        role="group"
        aria-label="From when to when each value is needed"
      >
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i} className="tick">
            <path d={`M${50 + i * w} 16V${list.length * 25 + 20}`} />
            <text x={50 + i * w} y={11}>
              {i}
            </text>
          </g>
        ))}
        {list.map((b, i) => {
          const cup = cupOf(b.name),
            look = out.has(b.name) ? 'out' : placed.has(b.name) && cup !== undefined ? paints[cup] : ''
          return (
            <Hit key={b.name} label={`Choose ${b.name}`} on={b.name === who} run={() => pick(b.name)}>
              <g className={`span ${look}${b.name === who ? ' on' : ''}`}>
                <text x={42} y={i * 25 + 36} className="name">
                  {b.name}
                </text>
                <rect
                  x={50 + b.from * w}
                  y={i * 25 + 22}
                  width={(b.to - b.from) * w}
                  height={19}
                  rx={6}
                />
                <text x={50 + ((b.from + b.to) / 2) * w} y={i * 25 + 36} className="cup">
                  {out.has(b.name)
                    ? 'cellar'
                    : cup !== undefined && placed.has(b.name)
                      ? `cup ${cup}`
                      : ''}
                </text>
              </g>
            </Hit>
          )
        })}
        {now && <path className="now" d={`M${50 + now.at * w} 14V${list.length * 25 + 22}`} />}
      </svg>
      <Row>
        <Slide
          label={`${who}: from line`}
          value={one.from}
          min={0}
          max={11}
          set={(n) => move({ from: n, to: Math.max(n + 1, one.to) })}
        />
        <Slide
          label={`${who}: to line`}
          value={one.to}
          min={1}
          max={12}
          set={(n) => move({ to: n, from: Math.min(n - 1, one.from) })}
        />
      </Row>
      <Row>
        <Reset
          run={() => {
            back()
            edit(m.bars)
          }}
          off={same}
          name="Old bars"
        />
      </Row>
      <Say>
        {!at ? (
          <>
            Each bar goes from the line where a value is made to the last one that needs it. Walk through
            them once, from left to right.
          </>
        ) : now.out ? (
          <b>
            All {cups} are taken.{' '}
            {now.out === now.name
              ? `${now.name} goes to the cellar right away.`
              : `${now.out} has to leave, and ${now.name} gets the cup.`}
          </b>
        ) : done && !x.out.length ? (
          <b>Through, and nobody had to go to the cellar.</b>
        ) : done ? (
          <>
            Through. {plural(x.out.length, 'value')} had to go: {listed(x.out)}.
          </>
        ) : (
          <>
            Line {now.at}: <code>{now.name}</code> gets cup {now.cup}. Whoever isn’t needed anymore has
            given theirs back.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Don’t just stand there
export function DontwaitSim({ set: _ }: { set: Sims['dontwait'] }) {
  const all = m.jobs.map((_, i) => i),
    [order, sort] = useState(all),
    [at, go] = useState(0)
  const x = useMemo(() => m.timed(order), [order]),
    first = useMemo(() => m.timed(all), []) // eslint-disable-line
  const move = (by: number) => {
    const to = at + by,
      o = [...order]
    ;[o[at], o[to]] = [o[to], o[at]]
    sort(o)
    go(to)
  }
  const w = 300 / 20
  return (
    <>
      <Goal now={{ right: +x.right, beats: x.beats }} />
      <Side wide={230}>
        <Part name="Tap a line, and move it">
          <Lines
            label="The order"
            list={order.map((j) => ({
              say: m.jobs[j].say,
              hue: x.early.includes(j) ? 'bad' : undefined,
              note: m.jobs[j].wait ? `ready after ${m.jobs[j].wait + 1}` : undefined,
              key: String(j),
              name: m.jobs[j].say.replace(/[[\],]/g, ''),
            }))}
            hot={at}
            tap={go}
          />
        </Part>
        <Part name="Beat by beat">
          <svg
            className="rf-gantt"
            viewBox={`0 0 300 ${order.length * 22 + 18}`}
            role="img"
            aria-label={`${x.beats} beats, ${x.idle} of them waiting`}
          >
            {Array.from({ length: 21 }, (_, i) => (
              <path key={i} className="grid" d={`M${i * w} 0V${order.length * 22}`} />
            ))}
            {order.map((j, i) => (
              <g key={j}>
                {m.jobs[j].wait > 0 && (
                  <rect
                    className="wait"
                    x={(x.begin[j] + 1) * w}
                    y={i * 22 + 6}
                    width={m.jobs[j].wait * w}
                    height={10}
                  />
                )}
                <rect
                  className={x.early.includes(j) ? 'job bad' : i === at ? 'job on' : 'job'}
                  x={x.begin[j] * w}
                  y={i * 22 + 2}
                  width={w}
                  height={18}
                  rx={3}
                />
              </g>
            ))}
            <text x={4} y={order.length * 22 + 14}>
              beat 1
            </text>
            <text x={296} y={order.length * 22 + 14} className="end">
              beat 20
            </text>
          </svg>
        </Part>
      </Side>
      <Row>
        <Do run={() => move(-1)} off={at === 0}>
          Move up
        </Do>
        <Do run={() => move(1)} off={at === order.length - 1}>
          Move down
        </Do>
        <Reset run={() => sort(all)} off={order.every((j, i) => i === j)} name="Old order" />
      </Row>
      <Stats
        items={[
          ['At first', plural(first.beats, 'beat')],
          ['Now', plural(x.beats, 'beat')],
          ['Of which waiting', String(x.idle)],
          ['Cups needed', String(x.cups)],
        ]}
      />
      <Say>
        {x.early.length ? (
          <b>
            <code>{m.jobs[x.early[0]].say}</code> needs something that hasn’t been made yet.
          </b>
        ) : x.swapped ? (
          <b>First dark and then flash. If you swap them, the ship reads something else.</b>
        ) : x.idle ? (
          <>
            {plural(x.idle, 'beat')} {x.idle === 1 ? 'is' : 'are'} spent on waiting. What else could be
            done in the meantime, without needing the answer?
          </>
        ) : (
          <b>
            Not a single beat is wasted. In return, you need {plural(x.cups, 'cup')} at the same time.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— How do I get back?
const words: Record<m.Cell['what'], [string, Hue]> = {
  back: ['way back', 'warm'],
  kept: ['put away', 'good'],
  given: ['handed over', 'cool'],
  empty: ['–', 'dim'],
}
export function PileupSim({ set: _ }: { set: Sims['pileup'] }) {
  const [text, write] = useState(m.backText),
    [keep, save] = useState(true),
    [at, go] = useState(0),
    [seen, note] = useState({ deep: 0, wrong: 0 })
  const x = useMemo(() => m.wayBack(text, keep), [text, keep]),
    other = useMemo(() => m.wayBack(text, true), [text]),
    ok = typeof x !== 'string',
    end = ok ? x.shots.length - 1 : 0
  const step = () => {
      go(Math.min(end, at + 1))
      return at + 1 < end
    },
    [on, turn] = useClock(step, 260)
  const back = () => {
    turn(false)
    go(0)
  }
  const s = ok ? x.shots[Math.min(at, end)] : undefined,
    wrong = ok && typeof other !== 'string' && JSON.stringify(x.did) !== JSON.stringify(other.did)
  if (s && s.deep > seen.deep) note({ ...seen, deep: s.deep })
  if (wrong && at >= end && !seen.wrong) note({ ...seen, wrong: 1 })
  return (
    <>
      <Goal now={seen} />
      <div className="rf-col">
        <Source
          code={text}
          set={(t) => {
            back()
            write(t)
          }}
        />
        <Toggle
          on={keep}
          set={(v) => {
            back()
            save(v)
          }}
        >
          Put cups away before a call
        </Toggle>
        <Transport on={on} turn={turn} step={step} reset={back} done={at >= end} fresh={!at} />
        <Row>
          <Do
            run={() => {
              turn(false)
              if (ok) go(x.shots.findIndex((q) => q.deep === x.most))
            }}
          >
            To the highest pile
          </Do>
          <Do
            run={() => {
              turn(false)
              go(end)
            }}
          >
            To the end
          </Do>
        </Row>
      </div>
      {ok && s ? (
        <div className="rf-back">
          <Part name="Machine code">
            <Lines
              label="Machine code"
              numbers
              list={x.code.map((c) => ({
                say: m.spell(c),
                pad: c.w === 'at' ? 0 : 1,
                hue: c.keep ? 'good' : undefined,
              }))}
              hot={s.at}
            />
          </Part>
          <Part name="The pile">
            <Pile
              label="The pile"
              empty="nobody is away"
              list={[...s.pile].reverse().map((c) => (
                <span key={c.at} className={'rf-cell ' + words[c.what][1] + (c.frame % 2 ? ' odd' : '')}>
                  <b>{c.what === 'back' ? `to ${c.value}` : c.what === 'empty' ? '' : c.value}</b>{' '}
                  {words[c.what][0]}
                </span>
              ))}
            />
          </Part>
        </div>
      ) : null}
      {ok && s ? (
        <>
          <Board
            label="The four cups"
            rows={['holds']}
            cols={['r0', 'r1', 'r2', 'r3']}
            cell={(_, i) => ({ say: String(s.cups[i]) })}
          />
          <Result did={x.did.slice(0, s.did)} name="The lamp" />
          {s.did > 0 && (
            <p className="rf-hint">
              Beats of light, one after the other:{' '}
              {x.did
                .slice(0, s.did)
                .slice(0, 12)
                .map((d) => ('flash' in d ? d.flash : 'dark' in d ? d.dark : '…'))
                .join(', ')}
            </p>
          )}
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : at >= end && wrong ? (
          <b>Wrong light! The function below used the same cups, and nobody had put the value away.</b>
        ) : at >= end ? (
          <>Everybody found the way back. The highest pile had {plural(x.most, 'call')} on it.</>
        ) : (
          <>
            {plural(s!.deep, 'call')} {s!.deep === 1 ? 'is' : 'are'} waiting right now. Each “way back”
            is the number of the line where it goes on afterward.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Beat the compiler
export function BeatitSim({ set: _ }: { set: Sims['beatit'] }) {
  const start = useMemo(() => m.byHand(), []),
    [text, write] = useState(start)
  const x = useMemo(() => m.tryCode(text), [text]),
    first = useMemo(() => m.tryCode(start), [start]),
    rival = useMemo(() => m.hurried(), []),
    ok = !x.wrong,
    right = ok && JSON.stringify(x.did) === JSON.stringify(rival.did)
  const lines = text.split('\n'),
    most = ok ? Math.max(1, ...x.per.values()) : 1
  return (
    <>
      <Goal now={{ right: +right, beats: ok ? x.beats : 999 }} />
      <Side wide={230}>
        <Source
          code={text}
          set={write}
          lang="shell"
          name="Machine code"
          was={start}
          wrong={x.wrong?.line}
        />
        <div className="rf-col">
          <Part name="Where do the beats go?">
            <ol className="rf-heat" aria-label="Beats per line">
              {lines.map((l, i) => {
                const n = ok ? (x.per.get(i + 1) ?? 0) : 0
                return (
                  <li key={i}>
                    <i style={{ width: `${(n / most) * 100}%` }} />
                    <code>{l.trim() || '\u00a0'}</code>
                    <em>{n || ''}</em>
                  </li>
                )
              })}
            </ol>
          </Part>
        </div>
      </Side>
      <Bars
        label="Beats"
        rows={[
          { name: 'Without improvements', part: 1, say: String(first.beats), hue: 'dim' },
          {
            name: 'Our compiler',
            part: rival.cycles / first.beats!,
            say: String(rival.cycles),
            hue: 'cool',
          },
          {
            name: 'You',
            part: ok ? x.beats / first.beats! : 0,
            say: ok ? String(x.beats) : '–',
            hue: right ? 'good' : 'bad',
          },
        ]}
      />
      {ok && <Result did={x.did} name="The lamp" />}
      <Say>
        {x.wrong ? (
          <b>
            Line {x.wrong.line}: {x.wrong.say}
          </b>
        ) : !right ? (
          <b>
            That’s not the same light as before. It should be 1, 3, 5, 7, 9, 11, and then 36 on the
            screen.
          </b>
        ) : x.beats! <= 45 ? (
          <b>
            {x.beats} beats! The compiler needs {rival.cycles}. You’ve beaten it.
          </b>
        ) : x.beats! < rival.cycles ? (
          <>
            {x.beats} beats, and that’s already better than the compiler. Is there still something in the
            loop that could go?
          </>
        ) : (
          <>The long bars are in the loop. A line in there costs six times as much as one outside.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(start)} off={text === start} name="Old text" />
      </Row>
    </>
  )
}
