import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  Archive,
  Bot,
  Check,
  Clapperboard,
  GitCommitHorizontal,
  HardDrive,
  Hourglass,
  Moon,
  PencilLine,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  useClock,
} from './kit'
import { Key } from './Rig'
import type { Sims } from './model'
import * as m from './keeping'
import './harbor.css'
import './keeping.css'

// ——— Lockers with and without a name
type Memo = Record<string, number>
export function LockersSim({ set: _ }: { set: Sims['lockers'] }) {
  const [kind, sort] = useState<m.Kind>('Deployment'),
    [y, begin] = useState(() => m.lockers('Deployment')),
    [many, want] = useState(3),
    [, blink] = useState(0),
    [tally, count] = useState({ back: 0, shelf: 0, lost: 0, moves: 0 })
  // What was written into a pod before it was thrown away or put on the shelf
  const gone = useRef<Memo>({}),
    resting = useRef<Memo>({})
  const doors = m.doors(y),
    shelf = m.lonely(y),
    done = m.settled(y, many)
  const [on, run] = useClock(() => {
    y.shell.wait(1000)
    blink((n) => n + 1)
    if (!m.settled(y, many)) return
    const now = Object.fromEntries(m.doors(y).map((d) => [d.name, d.notes]))
    const next = { back: 0, shelf: 0, lost: 0 }
    for (const [name, notes] of Object.entries(gone.current))
      if ((now[name] ?? 0) >= notes) next.back++
      else next.lost++
    gone.current = {}
    for (const [name, notes] of Object.entries(resting.current))
      if ((now[name] ?? 0) >= notes) {
        next.shelf++
        delete resting.current[name]
      } else if (kind === 'Deployment') {
        next.lost++
        delete resting.current[name]
      }
    count((t) => ({
      ...t,
      back: t.back + next.back,
      shelf: t.shelf + next.shelf,
      lost: t.lost + next.lost,
    }))
    return false
  }, 420)
  const moved = () => {
    count((t) => ({ ...t, moves: t.moves + 1 }))
    run(true)
  }
  const fresh = (k: m.Kind) => {
    run(false)
    sort(k)
    begin(m.lockers(k))
    want(3)
    gone.current = {}
    resting.current = {}
    count({ back: 0, shelf: 0, lost: 0, moves: 0 })
  }
  return (
    <>
      <Goal now={{ back: tally.back, shelf: tally.shelf }} />
      <Pick
        label="The database is a"
        options={[
          ['Deployment', 'Deployment'],
          ['StatefulSet', 'StatefulSet'],
        ]}
        value={kind}
        set={fresh}
      />
      <div className="hk-lockers">
        {doors.map((d) => (
          <section key={d.name} className={d.ready ? '' : 'is-shut'} aria-label={d.name}>
            <h4>{kind === 'StatefulSet' ? d.name : '…' + d.name.slice(-5)}</h4>
            <p>
              <HardDrive aria-hidden />
              {kind === 'StatefulSet' ? `data-${d.name}` : 'scratch space'}
            </p>
            <div
              className="hk-notes"
              role="img"
              aria-label={d.ready ? plural(d.notes, 'note') : 'starting or leaving'}
            >
              {d.ready
                ? range(Math.min(6, d.notes)).map((i) => <i key={i} />)
                : d.going
                  ? 'leaving'
                  : 'starting'}
            </div>
            <span>
              <button
                aria-label={`Write into ${d.name}`}
                disabled={!d.ready || on || d.notes > 5}
                onClick={() => {
                  m.jot(y, d.name)
                  blink((n) => n + 1)
                }}
              >
                <PencilLine />
              </button>
              <button
                aria-label={`Throw away ${d.name}`}
                disabled={!d.ready || on}
                onClick={() => {
                  if (d.notes) gone.current[d.name] = d.notes
                  m.toss(y, d.name)
                  moved()
                }}
              >
                <Trash2 />
              </button>
            </span>
          </section>
        ))}
        {!!shelf.length && (
          <section className="is-shelf" aria-label="Disks without a pod">
            <h4>
              <Archive aria-hidden />
              On the shelf
            </h4>
            {shelf.map((s) => (
              <p key={s}>
                <HardDrive aria-hidden />
                {s}
              </p>
            ))}
          </section>
        )}
      </div>
      <Count
        label="Copies of db"
        value={many}
        set={(n) => {
          if (on) return
          if (n < many) for (const d of doors) if (d.notes) resting.current[d.name] = d.notes
          m.crowd(y, kind, n)
          want(n)
          moved()
        }}
        max={4}
      />
      <Stats
        items={[
          ['Came back with its notes', tally.back + tally.shelf],
          ['Notes gone for good', tally.lost],
        ]}
      />
      <Say>
        {!done ? (
          <>
            {kind === 'StatefulSet'
              ? 'The pods take turns, in the order of their numbers.'
              : 'A new pod with a new name takes the free place.'}
          </>
        ) : tally.back && tally.shelf ? (
          <b>The name leads back to the disk, whether the pod was gone for a second or for a while.</b>
        ) : tally.lost ? (
          <>The notes are gone. The new pod has another name and an empty disk. Try a StatefulSet.</>
        ) : tally.back ? (
          <>Same name, same disk, same notes. Now go down to one copy, and up again.</>
        ) : doors.some((d) => d.notes) ? (
          <>There’s something in it now. Throw exactly this pod away and see what comes back.</>
        ) : (
          <>Three pods with a disk each. Write a few notes into one of them with the pencil.</>
        )}
      </Say>
      <Reset run={() => fresh(kind)} off={!tally.moves && !doors.some((d) => d.notes)} />
    </>
  )
}

// ——— A night with jobs
export function NightshiftSim({ set: _ }: { set: Sims['nightshift'] }) {
  const [n, set] = useState(m.night),
    s = useMemo(() => m.shift(n), [n])
  const x = (t: number) => 8 + (t / m.dark) * 384,
    rows = Math.max(2, s.most),
    tall = Math.min(24, 120 / rows)
  const say: Record<m.Policy, string> = {
    Allow: 'With Allow, the next one starts anyway. In a slow hour, they get in each other’s way.',
    Forbid:
      'With Forbid, only one runs at a time. If one is late, the next waits, and older ones are dropped.',
    Replace: 'With Replace, the next one pushes the old one out, no matter how far it got.',
  }
  return (
    <>
      <Goal now={{ out: +n.outage, most: s.most, cut: s.cut, done: s.done }} />
      <Pick
        label="A report every"
        options={[10, 15, 20, 30, 60].map((v) => [v, v === 60 ? 'hour' : v + ' min'] as const)}
        value={n.every}
        set={(every) => set({ ...n, every })}
      />
      <Pick
        label="If the last one still runs"
        options={[
          ['Allow', 'Allow'],
          ['Forbid', 'Forbid'],
          ['Replace', 'Replace'],
        ]}
        value={n.policy}
        set={(policy) => set({ ...n, policy })}
      />
      <Stage
        h={196}
        label={`The night from 0:00 to 6:00. ${s.done} reports finished, ${s.cut} cut off, ${s.skipped.length} left out, and at most ${s.most} at the same time.`}
      >
        {n.backup && (
          <>
            <rect
              x={x(m.slow[0])}
              y="4"
              width={x(m.slow[1]) - x(m.slow[0])}
              height="158"
              className="hk-slow"
            />
            <text x={(x(m.slow[0]) + x(m.slow[1])) / 2} y="17" textAnchor="middle" className="hk-tag">
              backup runs
            </text>
          </>
        )}
        {n.outage && (
          <>
            <rect
              x={x(m.away[0])}
              y="4"
              width={x(m.away[1]) - x(m.away[0])}
              height="158"
              className="hk-away"
            />
            <text x={(x(m.away[0]) + x(m.away[1])) / 2} y="17" textAnchor="middle" className="hk-tag">
              nobody there
            </text>
          </>
        )}
        {s.runs.map((r, i) => {
          const wide = Math.max(3, x(Math.min(m.dark, r.to)) - x(r.from) - 1.5)
          return (
            <g key={i}>
              <rect
                x={x(r.from)}
                y={28 + r.row * (tall + 3)}
                width={wide}
                height={tall}
                rx="3"
                className={'hk-run ' + (r.cut ? 'is-cut' : r.from > r.due ? 'is-late' : '')}
              />
              {r.cut && wide > 9 && (
                <path
                  d={`M${x(r.from) + wide / 2 - 4} ${28 + r.row * (tall + 3) + tall / 2 - 4}l8 8m0 -8l-8 8`}
                  className="hk-cross"
                />
              )}
            </g>
          )
        })}
        {range(Math.ceil(m.dark / n.every)).map((k) => {
          const t = k * n.every,
            out = s.skipped.includes(t)
          return (
            <path
              key={k}
              d={out ? `M${x(t) - 3.5} 164l7 7m0 -7l-7 7` : `M${x(t)} 163v9`}
              className={out ? 'hk-cross' : 'hk-tick'}
            />
          )
        })}
        {range(7).map((h) => (
          <text
            key={h}
            x={x(h * 60)}
            y="190"
            textAnchor={h ? (h === 6 ? 'end' : 'middle') : 'start'}
            className="hk-hour"
          >
            {h}:00
          </text>
        ))}
      </Stage>
      <Key
        items={[
          ['On time', 'good'],
          ['Started late', 'warm'],
          ['Cut off', 'bad'],
        ]}
      />
      <Row>
        <Toggle on={n.outage} set={(outage) => set({ ...n, outage })}>
          The controllers are away from {m.clock(m.away[0])} to {m.clock(m.away[1])}
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Finished', s.done],
          ['Cut off', s.cut],
          ['Left out', s.skipped.length],
          ['At once', s.most],
        ]}
      />
      <Say>
        {n.policy === 'Replace' && s.cut > s.done ? (
          <>
            <b>{s.cut} reports were started and thrown away.</b> While they take longer than the gap, not
            one gets finished.
          </>
        ) : s.most > 1 ? (
          <>{say.Allow}</>
        ) : n.outage && n.policy === 'Forbid' ? (
          <>
            After the gap, only the latest missed report is made up for.{' '}
            <b>The others are gone, and nobody tells you.</b>
          </>
        ) : (
          <>{say[n.policy]}</>
        )}
      </Say>
      <details className="sim-more hb-file">
        <summary>report.yaml</summary>
        <pre>{m.plan(n)}</pre>
      </details>
    </>
  )
}

// ——— A day you draw yourself
type Which = m.Day | 'own'
export function DrawdaySim({ set: _ }: { set: Sims['drawday'] }) {
  const [which, pick] = useState<Which>('quiet'),
    [line, draw] = useState<number[]>([...m.days.quiet.line]),
    [t, hire] = useState(m.team),
    held = useRef(false)
  const load = useMemo(() => m.spread(line), [line]),
    d = useMemo(() => m.day(load, t), [load, t])
  const W = 400,
    H = 212,
    x = (s: number) => 34 + (s / (m.minutes * 60)) * (W - 42),
    y = (v: number) => 186 - (v / (m.roof + 40)) * 176
  const path = (of: (b: m.Beat) => number) =>
    d.beats
      .map(
        (b, i) => `${i ? 'L' : 'M'}${x(b.at).toFixed(1)} ${y(Math.min(m.roof + 40, of(b))).toFixed(1)}`,
      )
      .join('')
  const back = (of: (b: m.Beat) => number) =>
    [...d.beats]
      .reverse()
      .map((b) => `L${x(b.at).toFixed(1)} ${y(of(b)).toFixed(1)}`)
      .join('')
  const put = (i: number, v: number) => {
    pick('own')
    draw((l) => l.map((o, k) => (k === i ? Math.round(Math.max(0, Math.min(m.roof, v))) : o)))
  }
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.querySelector('svg')!.getBoundingClientRect(),
      px = ((e.clientX - box.left) / box.width) * W,
      py = ((e.clientY - box.top) / box.height) * H
    const i = Math.round(((px - 34) / (W - 42)) * (line.length - 1))
    if (i >= 0 && i < line.length) put(i, ((186 - py) / 176) * (m.roof + 40))
  }
  const nudge = (e: KeyboardEvent, i: number) => {
    const by = { ArrowUp: 10, ArrowDown: -10, PageUp: 50, PageDown: -50 }[e.key]
    if (!by) return
    e.preventDefault()
    put(i, line[i] + by)
  }
  const room = t.least * m.each
  return (
    <>
      <Goal now={{ lost: d.lost, paid: d.paid, top: d.top }} />
      <Pick
        label="Visitors per second"
        options={[
          ...(Object.keys(m.days) as m.Day[]).map((k) => [k as Which, m.days[k].name] as const),
          ...(which === 'own' ? [['own' as Which, 'Drawn by you'] as const] : []),
        ]}
        value={which}
        set={(k) => {
          pick(k)
          if (k !== 'own') draw([...m.days[k].line])
        }}
      />
      <div
        className="hk-draw"
        onPointerDown={(e) => {
          if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId)
          held.current = true
          follow(e)
        }}
        onPointerMove={(e) => held.current && follow(e)}
        onPointerUp={() => (held.current = false)}
        onPointerCancel={() => (held.current = false)}
      >
        <Stage
          w={W}
          h={H}
          live
          label={`Half an hour. At most ${Math.round(d.top)} visitors a second, up to ${d.crowd} pods, ${d.lost} visitors turned away. Drag to draw another curve.`}
        >
          {[0, 100, 200].map((v) => (
            <g key={v}>
              <path d={`M34 ${y(v)}H392`} className="hk-grid" />
              <text x="29" y={y(v) + 4} textAnchor="end" className="hk-hour">
                {v}
              </text>
            </g>
          ))}
          <path
            d={path((b) => b.ready * m.each) + `L${x(m.minutes * 60)} ${y(0)}L${x(0)} ${y(0)}Z`}
            className="hk-room"
          />
          <path d={path((b) => b.pods * m.each)} className="hk-soon" />
          <path d={path((b) => b.load) + back((b) => b.served) + 'Z'} className="hk-lost" />
          <path d={path((b) => b.load)} className="hk-load" />
          {line.map((v, i) => (
            <circle
              key={i}
              cx={x((i / (line.length - 1)) * m.minutes * 60)}
              cy={y(v)}
              r="6"
              className="hk-dot"
              role="slider"
              tabIndex={0}
              aria-label={`Visitors at minute ${(i / (line.length - 1)) * m.minutes}`}
              aria-valuenow={v}
              aria-valuemin={0}
              aria-valuemax={m.roof}
              onKeyDown={(e) => nudge(e, i)}
            />
          ))}
          {[0, 10, 20, 30].map((k) => (
            <text
              key={k}
              x={x(k * 60)}
              y="205"
              textAnchor={k ? (k === 30 ? 'end' : 'middle') : 'start'}
              className="hk-hour"
            >
              {k ? k + ' min' : '0'}
            </text>
          ))}
        </Stage>
      </div>
      <Key
        items={[
          ['Visitors', 'cool'],
          ['Room in ready pods', 'good'],
          ['Turned away', 'bad'],
        ]}
      />
      <Slide
        label="Add pods above"
        value={t.goal}
        set={(goal) => hire({ ...t, goal })}
        min={30}
        max={90}
        step={5}
        show={t.goal + '%'}
      />
      <Pick
        label="A pod needs to start"
        options={[
          [5, '5 s'],
          [40, '40 s'],
          [90, '90 s'],
        ]}
        value={t.boot}
        set={(boot) => hire({ ...t, boot })}
      />
      <Count label="At least" value={t.least} set={(least) => hire({ ...t, least })} max={9} />
      <Stats
        items={[
          ['Turned away', d.lost.toLocaleString('en-US')],
          ['Pod minutes', d.paid],
          ['Most pods', d.crowd],
        ]}
      />
      <Say>
        {d.lost ? (
          d.top > room * 2 ? (
            <>
              The curve climbs faster than new pods arrive. A pod at its limit shows 100%, never more. So
              with a target of {t.goal}%, each look adds only about{' '}
              {Math.round((100 / t.goal - 1) * 100)}%.
            </>
          ) : (
            <>For a moment, there was too little room.</>
          )
        ) : d.paid > 280 ? (
          <>Nobody was turned away, but many pods stood around. Can you do it with fewer?</>
        ) : d.top >= 150 ? (
          <b>The rush came, and there was always just enough room.</b>
        ) : (
          <>
            Everybody gets in. Now let the paper write about you, or draw a wilder day with your finger.
          </>
        )}{' '}
        {!d.lost && 'After the rush, the pods stay for five more minutes, in case it comes back.'}
      </Say>
    </>
  )
}

// ——— A card with holes
export function PunchcardSim({ set: _ }: { set: Sims['punchcard'] }) {
  const [p, punch] = useState(m.punched),
    r = useMemo(() => m.rob(p), [p]),
    [look, at] = useState<keyof typeof m.errands | keyof typeof m.tricks>()
  const works = Object.values(r.errands).filter((e) => e.ok).length,
    harm = Object.values(r.tricks).filter((e) => e.ok).length
  const flip = (hole: string) =>
    punch({
      ...p,
      holes: p.holes.includes(hole) ? p.holes.filter((h) => h !== hole) : [...p.holes, hole],
    })
  const list = (
    all: Record<string, { name: string; run: string }>,
    got: Record<string, m.Tried>,
    good: boolean,
  ) =>
    Object.entries(all).map(([k, e]) => (
      <li key={k} className={got[k].ok === good ? 'is-fine' : 'is-off'}>
        <button aria-expanded={look === k} onClick={() => at(look === k ? undefined : (k as never))}>
          {got[k].ok ? <Check aria-label="works" /> : <X aria-label="refused" />}
          {e.name}
        </button>
        {look === k && (
          <pre>
            $ {e.run}
            {'\n' + got[k].said.split('\n').slice(0, 3).join('\n')}
          </pre>
        )}
      </li>
    ))
  return (
    <>
      <Goal now={{ jobs: works, harm }} />
      <div className="hk-card">
        <p>
          <Bot aria-hidden />
          <b>robot</b> may
        </p>
        <table>
          <thead>
            <tr>
              <th aria-label="Kind" />
              {m.verbs.map((v) => (
                <th key={v} scope="col">
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.goods.map((g) => (
              <tr key={g}>
                <th scope="row">{g}</th>
                {m.verbs.map((v) => (
                  <td key={v}>
                    {m.fits(v, g) && (
                      <button
                        aria-label={`${v} ${g.replace('/', ' ')}`}
                        aria-pressed={p.holes.includes(`${v} ${g}`)}
                        onClick={() => flip(`${v} ${g}`)}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pick
        label="The card is valid in"
        options={[
          ['all', 'the whole cluster'],
          ['one', 'the room “hives”'],
        ]}
        value={p.everywhere ? 'all' : 'one'}
        set={(v) => punch({ ...p, everywhere: v === 'all' })}
      />
      <div className="hk-two">
        <section aria-label="What the robot has to do">
          <h4>Its two jobs</h4>
          <ul>{list(m.errands, r.errands, true)}</ul>
        </section>
        <section aria-label="What a thief could do with the card">
          <h4>If somebody steals the card</h4>
          <ul>{list(m.tricks, r.tricks, false)}</ul>
        </section>
      </div>
      <Say>
        {works === 2 && !harm ? (
          <b>
            Both jobs work, and {plural(p.holes.length, 'hole')} are left. A thief could still bring
            another image to web, though, so somebody should look at every change first.
          </b>
        ) : works < 2 ? (
          <>
            One of the jobs doesn’t work anymore. Tap it, and the cluster tells you which hole is
            missing.
          </>
        ) : p.holes.length > 15 ? (
          <>
            Everything is allowed, “so that it works”. Tap the holes to close them, or tap a line below.
          </>
        ) : (
          <>Still {harm} too many. Tap a line to see the command behind it.</>
        )}
      </Say>
      <Row>
        <Do run={() => punch({ ...p, holes: [] })} off={!p.holes.length}>
          Close all holes
        </Do>
        <Reset
          run={() => punch(m.punched())}
          off={p.everywhere && p.holes.length === m.punched().holes.length}
        />
      </Row>
      <details className="sim-more hb-file">
        <summary>role.yaml</summary>
        <pre>{m.role(p)}</pre>
      </details>
    </>
  )
}

// ——— Two notes that should say the same
export function TwonotesSim({ set: _ }: { set: Sims['twonotes'] }) {
  const [l, put] = useState(m.loop)
  const top = l.log.at(-1)!,
    real = m.real(l),
    same = m.same(l),
    full = l.log.length > 8
  const row = (name: string, a: string, b?: string) => (
    <tr className={a === b ? '' : 'is-off'}>
      <th scope="row">{name}</th>
      <td>{a}</td>
      <td>{b ?? 'nothing'}</td>
    </tr>
  )
  return (
    <>
      <Goal now={{ healed: l.healed, undone: l.undone, same: +same }} />
      <ol className="hk-beads" aria-label="The history in Git, latest last">
        {l.log.map((c, i) => (
          <li key={c.id} className={i === l.at ? 'is-here' : i > l.at ? 'is-new' : ''}>
            <i />
            <code>{c.id}</code>
            <span>{c.say}</span>
            {i === l.at && <Bot aria-label="The robot has brought this one to the cluster" />}
          </li>
        ))}
      </ol>
      <table className="hk-both">
        <thead>
          <tr>
            <th aria-label="Line" />
            <th scope="col">In Git</th>
            <th scope="col">In the cluster</th>
          </tr>
        </thead>
        <tbody>
          {row('image', 'web:' + top.id, real && 'web:' + real.id)}
          {row('replicas', String(top.copies), real && String(real.copies))}
        </tbody>
      </table>
      <Row>
        <Do run={() => put(m.release(l))} off={full}>
          <GitCommitHorizontal />
          Commit a new version
        </Do>
        <Do run={() => put(m.grow(l))} off={full}>
          <GitCommitHorizontal />
          Commit “{top.copies >= 5 ? 3 : 5} copies”
        </Do>
        <Do run={() => put(m.revert(l))} off={full || l.log.length < 2}>
          <Undo2 />
          Take back the last commit
        </Do>
      </Row>
      <Row>
        <Do run={() => put(m.meddle(l, 'less'))} off={!real}>
          <Moon />
          At night, somebody types “one copy”
        </Do>
        <Do run={() => put(m.meddle(l, 'gone'))} off={!real}>
          <Moon />
          Somebody deletes web
        </Do>
      </Row>
      <Row>
        <Toggle on={l.robot} set={(robot) => put({ ...l, robot })}>
          The robot is at work
        </Toggle>
        <Toggle on={l.heal} set={(heal) => put({ ...l, heal })}>
          It repairs what others change
        </Toggle>
      </Row>
      <Row>
        <Do main run={() => put(m.round(l))}>
          <Hourglass />
          Wait three minutes
        </Do>
        <Reset run={() => put(m.loop())} off={l.log.length === 1 && !l.mins && same} />
      </Row>
      <Say>
        {l.last === 'healed' ? (
          <b>The robot noticed that the cluster had strayed, and put it back.</b>
        ) : l.last === 'new' ? (
          <>
            The robot found commit {top.id} and brought it to the cluster. You never typed{' '}
            <code>kubectl</code>.
          </>
        ) : l.last === 'saw' ? (
          <>
            The robot sees the difference and says so, but it leaves it alone. Whoever reads Git now gets
            the wrong idea.
          </>
        ) : l.last === 'off' && !same ? (
          <>Nobody compares anything, so the two notes stay different.</>
        ) : same ? (
          <>Both sides say the same. Commit something, or let somebody meddle with the cluster.</>
        ) : l.at < l.log.length - 1 ? (
          <>Git is one step ahead. The robot looks every three minutes.</>
        ) : (
          <>Somebody has changed the cluster directly. In Git, there’s no trace of it.</>
        )}
      </Say>
    </>
  )
}

// ——— The long Saturday
const faces: Record<m.Slice['pods'][number]['face'], string> = {
  ready: '#7fe5b4',
  starting: '#9fc3ff',
  late: '#ffcf4a',
  leaving: '#c9ccd6',
  lost: '#ff8f77',
  waiting: '#ffffff',
}
export function WarmdaySim({ set: _ }: { set: Sims['warmday'] }) {
  const [s, plan] = useState<m.Safety>({ copies: 1, grow: false, ask: false, again: false }),
    [film, show] = useState<ReturnType<typeof m.saturday>>(),
    [at, go] = useState(0)
  const [, play] = useClock(() => {
    if (!film || at >= film.slices.length - 1) return false
    go(at + 1)
  }, 110)
  const change = (next: m.Safety) => {
    plan(next)
    show(undefined)
    play(false)
    go(0)
  }
  const now = film?.slices[at],
    over = !!film && at === film.slices.length - 1,
    seen = film?.slices.slice(0, at + 1) ?? [],
    lost = seen.reduce((t, x) => t + x.failed, 0),
    all = seen.reduce((t, x) => t + x.failed + x.ok, 0)
  const wide = 384 / (m.length / 15),
    x = (t: number) => 8 + (t / 15) * wide,
    high = (v: number) => (v / 760) * 74
  const flags = [
    [m.events.paper, 'the paper'],
    [m.events.power, 'power cut'],
    [m.events.ship, 'version 2'],
  ] as const
  return (
    <>
      <Goal now={{ over: +over, lost: over ? lost : 1, copies: s.copies }} />
      <Count
        label="Copies of web, at least"
        value={s.copies}
        set={(copies) => change({ ...s, copies })}
        max={8}
      />
      <Row>
        <Toggle on={s.grow} set={(grow) => change({ ...s, grow })}>
          Add pods when it gets busy
        </Toggle>
        <Toggle on={s.ask} set={(ask) => change({ ...s, ask })}>
          Ask each pod whether it’s ready
        </Toggle>
        <Toggle on={s.again} set={(again) => change({ ...s, again })}>
          The door tries another pod
        </Toggle>
      </Row>
      <Stage
        h={222}
        label={`Twelve minutes of a Saturday. ${now ? `Minute ${Math.floor(now.at / 60)}, ${now.pods.length} pods, ${lost} visitors lost so far.` : 'Not started yet.'}`}
      >
        {(film?.names ?? ['north', 'south', 'west']).map((_, n) => {
          const off = !!film && !!now && now.at >= m.events.power && film.dead === n,
            here = now?.pods.filter((p) => p.node === n) ?? []
          return (
            <g key={n} transform={`translate(${8 + n * 130} 4)`}>
              <rect width="124" height="74" rx="10" className={'hk-node' + (off ? ' is-off' : '')} />
              <text x="9" y="17" className="hk-tag">
                {['north', 'south', 'west'][n]}
                {off ? ' · no power' : ''}
              </text>
              {here.slice(0, 8).map((p, i) => (
                <g
                  key={p.id}
                  transform={`translate(${8 + (i % 4) * 28} ${24 + Math.floor(i / 4) * 24})`}
                >
                  <rect
                    width="25"
                    height="21"
                    rx="4"
                    fill={faces[p.face]}
                    stroke="#15171b"
                    strokeWidth="1.5"
                  />
                  <text x="12.5" y="15" textAnchor="middle" className="on hk-v">
                    v{p.v}
                  </text>
                </g>
              ))}
            </g>
          )
        })}
        <path d="M8 188H392" className="hk-grid" />
        {seen.map((b) => (
          <g key={b.at}>
            <rect x={x(b.at)} y={188 - high(b.ok)} width={wide - 1} height={high(b.ok)} fill="#2f9d6d" />
            <rect
              x={x(b.at)}
              y={188 - high(b.ok + b.failed)}
              width={wide - 1}
              height={high(b.failed)}
              fill="#e5482d"
            />
          </g>
        ))}
        {flags.map(([t, name]) => (
          <g key={name}>
            <path d={`M${x(t)} 100V192`} className="hk-flag" />
            <text x={x(t) + 4} y="106" className="hk-tag">
              {name}
            </text>
          </g>
        ))}
        {[0, 3, 6, 9, 12].map((k) => (
          <text
            key={k}
            x={x(k * 60)}
            y="208"
            textAnchor={k ? (k === 12 ? 'end' : 'middle') : 'start'}
            className="hk-hour"
          >
            {k ? k + ' min' : '0'}
          </text>
        ))}
      </Stage>
      <Key
        items={[
          ['Answers', 'good'],
          ['Starting', 'cool'],
          ['Gets visitors too early', 'warm'],
          ['No answer', 'bad'],
        ]}
      />
      <Row>
        <Do
          main
          run={() => {
            show(m.saturday(s))
            go(0)
            play(true)
          }}
        >
          <Clapperboard />
          Let Saturday begin
        </Do>
        <Reset
          run={() => change({ copies: 1, grow: false, ask: false, again: false })}
          off={!film && s.copies === 1 && !s.grow && !s.ask && !s.again}
        />
      </Row>
      <Stats
        items={[
          ['Without an answer', lost.toLocaleString('en-US')],
          ['Answered', all ? Math.floor((1 - lost / all) * 1000) / 10 + '%' : '–'],
          ['Pods', now?.pods.filter((p) => p.face !== 'lost').length ?? '–'],
        ]}
      />
      <Say>
        {!film ? (
          <>
            At minute 2, the paper writes about the hives. At 5:30, the machine with the most pods loses
            its power. At 8:30, version 2 goes out. What do you prepare?
          </>
        ) : !over ? (
          <>The clock is running. Red means that somebody saw an error page.</>
        ) : !lost ? (
          <b>
            Not one of {all.toLocaleString('en-US')} visitors noticed. The cluster did the rest by
            itself.
          </b>
        ) : lost / all > 0.2 ? (
          <>
            {lost.toLocaleString('en-US')} visitors got nothing. A single pod can’t carry the rush, and
            nobody brought help.
          </>
        ) : !s.again &&
          film.slices.some((b) => b.at >= m.events.power && b.at < 400 && b.failed > 50) ? (
          <>
            Most of them were lost after the power cut. It takes the cluster about 45 seconds to believe
            that a machine is gone, and until then, it keeps sending people there.
          </>
        ) : film.slices.some((b) => b.at < 200 && b.failed) ? (
          <>The rush at minute 2 was too much for the pods that were already there.</>
        ) : (
          <>Almost. Look at which moment the bars turn red, and ask yourself what was new just then.</>
        )}
      </Say>
    </>
  )
}
