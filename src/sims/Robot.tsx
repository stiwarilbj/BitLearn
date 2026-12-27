import { useState } from 'react'
import { Bot, Box, Check, CircleSlash, FileCode2, Minus, X } from 'lucide-react'
import { Inline } from '../read/Text'
import { Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { flip, Key, Picks } from './Rig'
import { Paper, Timeline } from './Lift'
import * as m from './robot'
import type { Sims } from './model'

// A Recipe for a Robot
export function WhowakesSim({ set: _ }: { set: Sims['whowakes'] }) {
  const [w, put] = useState<m.Wakes>({
    push: 'all',
    pull: false,
    tags: false,
    cron: false,
    button: false,
    docs: false,
  })
  const list = m.wakes(w),
    right = list.filter((e) => e.right).length,
    on = <K extends keyof m.Wakes>(k: K, v: m.Wakes[K]) => put({ ...w, [k]: v })
  return (
    <>
      <Goal now={{ right }} />
      <Pick
        label="A push"
        options={
          [
            ['off', 'doesn’t count'],
            ['all', 'on any branch'],
            ['main', 'only on main'],
          ] as const
        }
        value={w.push}
        set={(v) => on('push', v)}
      />
      <Row>
        <Toggle on={w.pull} set={(v) => on('pull', v)}>
          A pull request
        </Toggle>
        <Toggle on={w.tags} set={(v) => on('tags', v)}>
          A tag like v1.5.0
        </Toggle>
        <Toggle on={w.cron} set={(v) => on('cron', v)}>
          Every night at 3
        </Toggle>
        <Toggle on={w.button} set={(v) => on('button', v)}>
          A button
        </Toggle>
        <Toggle on={w.docs} set={(v) => on('docs', v)}>
          Ignore texts: **.md
        </Toggle>
      </Row>
      <div className="lf-wakes">
        <Paper name="on:" lines={m.onBlock(w)} />
        <ol aria-label="A day in Arven">
          {list.map((e) => (
            <li key={e.key} data-right={e.right || undefined}>
              <time>{e.at}</time>
              <span>
                {e.name}
                <small>
                  {e.n > 1
                    ? 'wakes the robot twice, for the same change'
                    : e.n
                      ? e.right
                        ? 'wakes the robot'
                        : 'wakes the robot for nothing'
                      : e.right
                        ? 'it may sleep'
                        : 'nobody tests this'}
                </small>
              </span>
              <i>
                {range(e.n).map((i) => (
                  <Bot key={i} />
                ))}
              </i>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}

const things: Record<string, [string, string]> = {
  code: ['code', 'blue'],
  new: ['new cabin', 'good'],
  old: ['old cabin', 'warm'],
}
function Room({ name, has }: { name: string; has: string[] }) {
  return (
    <div className="lf-room">
      <b>{name}</b>
      <p>
        {has.map((h) => (
          <span key={h} className={things[h][1]}>
            {h === 'code' ? <FileCode2 /> : <Box />}
            {things[h][0]}
          </span>
        ))}
        {!has.length && <em>empty</em>}
      </p>
    </div>
  )
}
export function EmptyroomSim({ set: _ }: { set: Sims['emptyroom'] }) {
  const [on, put] = useState<m.Doing[]>([]),
    [fresh, clean] = useState(false),
    r = m.rooms(on, fresh)
  const Item = ({ k }: { k: m.Doing | 'ride' }) => {
    const line = r.lines.find((l) => l.key === k),
      name = k === 'ride' ? 'Give the cabin a push' : m.doings.find((d) => d.key === k)!.name
    return (
      <button
        aria-pressed={k === 'ride' || on.includes(k)}
        disabled={k === 'ride'}
        data-state={line ? (line.ok ? 'ok' : 'bad') : undefined}
        aria-label={name}
        onClick={() => k !== 'ride' && put(flip(on, k))}
      >
        <i>{line ? line.ok ? <Check /> : <X /> : <Minus />}</i>
        <span>
          {name}
          <small>{line?.say ?? (on.includes(k as m.Doing) ? 'Skipped.' : 'not in the recipe')}</small>
        </span>
      </button>
    )
  }
  return (
    <>
      <Goal now={{ new: r.rides === 'new' ? 1 : 0, steps: on.length, fresh: fresh ? 1 : 0 }} />
      <Pick
        label="Each job gets"
        options={
          [
            ['old', 'the same room, never cleaned'],
            ['new', 'an empty room'],
          ] as const
        }
        value={fresh ? 'new' : 'old'}
        set={(v) => clean(v === 'new')}
      />
      <div className="lf-rooms">
        <section>
          <h4>Job 1: build</h4>
          <Item k="fetch" />
          <Item k="build" />
          <Item k="up" />
          <Room name={fresh ? 'Room 1' : 'The room'} has={r.first} />
        </section>
        <section>
          <h4>Job 2: test ride</h4>
          <Item k="down" />
          <Item k="ride" />
          <Room name={fresh ? 'Room 2' : 'Still the same room'} has={r.second} />
        </section>
      </div>
      <Say>
        {r.rides === 'old'
          ? 'Green, but for the wrong reason. Something from last week was still lying around.'
          : r.rides === 'new'
            ? fresh
              ? 'What the second job needs has come through the storage. This works tomorrow as well, on any machine.'
              : 'It works, as long as both jobs happen to land in this one room.'
            : 'Nothing rides. At least you can see at once what’s missing.'}
      </Say>
    </>
  )
}

const spots: Record<string, [number, number]> = {
  lint: [64, 26],
  unit: [64, 84],
  build: [64, 142],
  browser: [204, 142],
  scan: [204, 84],
  up: [340, 84],
}
export function WiringSim({ set: _ }: { set: Sims['wiring'] }) {
  const [ties, tie] = useState(m.chain),
    [first, take] = useState<string | null>(null),
    [machines, rent] = useState(4),
    [note, say] = useState('')
  const w = m.wired(ties, machines),
    job = (k: string) => m.crewJobs.find((j) => j.key === k)!
  const tap = (k: string) => {
    if (!first) {
      take(k)
      say(`Now tap the job that should wait for “${job(k).name}”.`)
      return
    }
    take(null)
    if (first === k) return say('')
    if (ties.some((t) => t[0] === first && t[1] === k)) {
      tie(ties.filter((t) => !(t[0] === first && t[1] === k)))
      say(`“${job(k).name}” doesn’t wait for “${job(first).name}” anymore.`)
    } else if (m.leadsTo(ties, k, first))
      say('That would be a circle. Each would wait for the other, forever.')
    else {
      tie([...ties, [first, k]])
      say(`“${job(k).name}” now waits for “${job(first).name}”.`)
    }
  }
  return (
    <>
      <Goal now={{ minutes: w.minutes, early: w.early.length }} />
      <Stage
        h={172}
        label={`Six jobs, ${w.minutes} minutes. ${ties.map(([a, b]) => `${b} waits for ${a}`).join(', ')}.`}
      >
        <g className="lf-web">
          {ties.map(([a, b]) => {
            const [x, y] = spots[a],
              [u, v] = spots[b],
              flat = x === u
            return (
              <path
                key={a + b}
                className={first === a ? 'hot' : ''}
                d={
                  flat
                    ? Math.abs(v - y) < 60
                      ? `M${x} ${y + (v > y ? 20 : -20)}V${v + (v > y ? -25 : 25)}`
                      : `M${x - 56} ${y}Q${x - 74} ${(y + v) / 2} ${u - 58} ${v}`
                    : `M${x + (u > x ? 56 : -56)} ${y}L${u + (u > x ? -62 : 62)} ${v}`
                }
                markerEnd="url(#lf-tip)"
              />
            )
          })}
          <marker
            id="lf-tip"
            viewBox="0 0 8 8"
            refX="5"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0L8 4L0 8Z" />
          </marker>
          {m.crewJobs.map((j) => {
            const [x, y] = spots[j.key]
            return (
              <Hit
                key={j.key}
                label={`${j.name}, ${j.min} min${w.early.includes(j.key) ? ', starts too early' : ''}`}
                at={`translate(${x} ${y})`}
                run={() => tap(j.key)}
                on={first === j.key}
              >
                <rect
                  className={first === j.key ? 'on' : w.early.includes(j.key) ? 'bad' : ''}
                  x="-56"
                  y="-20"
                  width="112"
                  height="40"
                  rx="10"
                />
                <text y="-2">{j.name}</text>
                <text y="13" className="soft">
                  {j.min} min
                </text>
              </Hit>
            )
          })}
        </g>
      </Stage>
      <p className="lf-note" role="status">
        {note || 'Tap two jobs to tie an arrow between them, or to cut it.'}
      </p>
      <Slide label="Machines at the same time" value={machines} set={rent} min={1} max={4} />
      <Timeline
        label="When each job works"
        span={18}
        unit="min"
        rows={m.crewJobs.map((j) => {
          const s = w.slots.find((x) => x.key === j.key)!
          return {
            name: j.name,
            bars: [{ from: s.from, to: s.to, tone: w.early.includes(j.key) ? 'bad' : 'good' }],
          }
        })}
      />
      <Stats
        items={[
          ['Done after', `${w.minutes} min`],
          ['Start too early', w.early.length ? w.early.map((k) => job(k).name).join(', ') : 'none'],
        ]}
      />
      <Say>
        {w.early.length
          ? 'A red job starts before the thing that it needs exists. Without the arrow, nobody tells it to wait.'
          : w.minutes === 11
            ? 'Building, testing in the browser, sending it up: 4 + 6 + 1. No machine in the world makes this chain shorter.'
            : 'Every arrow makes somebody wait. Which of them are really needed?'}
      </Say>
      <Row>
        <Reset
          run={() => {
            tie(m.chain)
            take(null)
            say('')
          }}
        />
      </Row>
    </>
  )
}

const kinds = { hit: 'all there', near: 'partly there', miss: 'nothing there' }
export function PantrySim({ set: _ }: { set: Sims['pantry'] }) {
  const [label, write] = useState<m.Label>('same'),
    [near, allow] = useState(false),
    p = m.pantry(label, near)
  return (
    <>
      <Goal now={{ seconds: p.seconds, copies: p.copies }} />
      <Pick
        label="What’s written on the box?"
        options={
          [
            ['same', 'always “pip”'],
            ['list', 'the list of packages'],
            ['commit', 'the commit'],
          ] as const
        }
        value={label}
        set={write}
      />
      <Row>
        <Toggle on={near} set={allow}>
          If there’s no such box, take the newest one
        </Toggle>
      </Row>
      <ol className="lf-runs" aria-label="Twelve runs in one week">
        {p.runs.map((r, i) => (
          <li key={i} className={i % 4 === 0 && i ? 'new' : ''}>
            <span>
              {i + 1}
              {i % 4 === 0 && i > 0 && <small>new list</small>}
            </span>
            <code>{r.key}</code>
            <i>
              <b className={r.kind} style={{ width: `${r.seconds}%` }} />
            </i>
            <span>
              {r.seconds} s<small>{kinds[r.kind as keyof typeof kinds]}</small>
            </span>
          </li>
        ))}
      </ol>
      <Stats
        items={[
          ['Twelve runs', `${p.seconds} s`],
          ['Without any box', `${12 * 90} s`],
          ['Boxes in the pantry', p.copies],
        ]}
      />
      <Say>
        {label === 'same'
          ? 'A box is never changed after it’s been packed. With the same label forever, it holds the packages from the first day.'
          : label === 'commit'
            ? near
              ? 'Quick enough, but every single run packs another box, and the shelf fills up.'
              : 'Every commit has a new number, so nobody ever finds a box. The label is too precise.'
            : near
              ? 'The same list, the same box. And after a change, the old box still has most of what you need.'
              : 'The same list, the same box. But one new package means that everything is fetched again.'}
      </Say>
    </>
  )
}

export function TwelvecooksSim({ set: _ }: { set: Sims['twelvecooks'] }) {
  const [cells, set] = useState<number[]>(range(12)),
    c = m.cook(cells),
    wide = m.pythons.length
  return (
    <>
      <Goal now={{ found: c.found.length, cost: c.cost }} />
      <div className="lf-cooks">
        <table aria-label="Tests on every version and system">
          <thead>
            <tr>
              <td />
              {m.pythons.map((p) => (
                <th key={p} scope="col">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.systems.map((s, k) => (
              <tr key={s.name}>
                <th scope="row">
                  {s.name}
                  <small>{plural(s.cost, 'cent')}</small>
                </th>
                {m.pythons.map((p, i) => {
                  const cell = k * wide + i,
                    on = cells.includes(cell),
                    bad = m.seenIn(cell)
                  return (
                    <td key={p}>
                      <button
                        aria-pressed={on}
                        aria-label={`${s.name} with ${p}${on ? (bad.length ? ': finds ' + bad.map((b) => b.key).join(' and ') : ': green') : ': not tested'}`}
                        data-state={on ? (bad.length ? 'bad' : 'ok') : 'off'}
                        onClick={() => set(flip(cells, cell))}
                      >
                        {on ? bad.length ? bad.map((b) => b.key).join(' ') : <Check /> : ''}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="lf-found">
        {m.faults.map((f) => {
          const on = c.found.includes(f.key)
          return (
            <li key={f.key} data-on={on || undefined}>
              <b>{f.key}</b>
              <span>
                {on ? <Inline text={f.name} /> : 'Nobody has noticed this one'}
                <small>{on ? 'fails on ' + f.where : 'until a guest does'}</small>
              </span>
            </li>
          )
        })}
      </ul>
      <Stats
        items={[
          ['Kitchens', `${cells.length} of 12`],
          ['Price per run', plural(c.cost, 'cent')],
          ['Mistakes found', `${c.found.length} of 4`],
        ]}
      />
      <Row>
        <Reset run={() => set(range(12))} name="All twelve" />
      </Row>
    </>
  )
}

export function SweeperSim({ set: _ }: { set: Sims['sweeper'] }) {
  const [on, put] = useState<Record<m.Late, m.When>>({ log: 'fine', off: 'fine', tell: 'fine' }),
    s = m.sweep(on)
  return (
    <>
      <Goal now={{ wrong: s.wrong }} />
      {m.late.map((l) => (
        <Pick
          key={l.key}
          label={l.name}
          options={m.whens.map(([k, name]) => [k, name] as const)}
          value={on[l.key]}
          set={(v) => put({ ...on, [l.key]: v })}
        />
      ))}
      <div className="lf-cooks sweep">
        <table aria-label="Which steps run on which day">
          <thead>
            <tr>
              <td />
              {m.scenes.map((x) => (
                <th key={x} scope="col">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                {r.cells.map((c, i) => (
                  <td key={i}>
                    <span
                      data-state={c}
                      className={r.wrong[i] ? 'wrong' : ''}
                      role="img"
                      aria-label={
                        { ok: 'runs', bad: 'fails', skip: 'is skipped', stop: 'is stopped' }[c] +
                        (r.wrong[i] ? ', and that’s wrong' : '')
                      }
                    >
                      {c === 'ok' ? (
                        <Check />
                      ) : c === 'bad' ? (
                        <X />
                      ) : c === 'stop' ? (
                        <CircleSlash />
                      ) : (
                        <Minus />
                      )}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Key
        items={[
          ['runs', 'good'],
          ['fails', 'bad'],
          ['not what we want', 'warm'],
        ]}
      />
      <Paper
        name="The end of the recipe"
        lines={m.late.flatMap((l) => {
          const cond = m.whens.find((w) => w[0] === on[l.key])![2]
          return [`- name: ${l.name}`, ...(cond ? ['  ' + cond] : [])]
        })}
        hot={['if:']}
      />
      <Say>
        {on.off !== 'always'
          ? 'Look at the row for switching off. There’s at least one day on which the practice cable keeps running all night.'
          : s.wrong
            ? 'The cable stops every time. Now, when does Jonna want to hear from the robot?'
            : 'The cable stops every time, and Jonna only hears about it if there’s something to do.'}
      </Say>
    </>
  )
}

export function TouchedSim({ set: _ }: { set: Sims['touched'] }) {
  const [how, choose] = useState<m.Reach>('all'),
    [changed, change] = useState<string[]>(['bills'])
  const hit = m.ripple(changed),
    done = m.tested(how, changed),
    week = m.weekOf(how),
    spare = [...done].filter((k) => !hit.has(k)).length,
    gap = [...hit].filter((k) => !done.has(k)).length
  return (
    <>
      <Goal now={{ week: week.minutes, missed: week.missed, wide: hit.size, spare, gap }} />
      <Pick
        label="The robot tests"
        options={
          [
            ['all', 'everything'],
            ['only', 'what has changed'],
            ['users', 'and whoever uses it'],
          ] as const
        }
        value={how}
        set={choose}
      />
      <Stage
        h={186}
        label={`Changed: ${changed.join(', ') || 'nothing'}. Tested: ${[...done].join(', ') || 'nothing'}.`}
      >
        <g className="lf-pieces">
          {m.pieces.flatMap((p) =>
            p.uses.map((u) => {
              const q = m.pieces.find((x) => x.key === u)!
              return (
                <path
                  key={p.key + u}
                  className={hit.has(u) ? 'hot' : ''}
                  d={`M${q.x} ${q.y}L${p.x} ${p.y + 26}`}
                />
              )
            }),
          )}
          {m.pieces.map((p) => (
            <Hit
              key={p.key}
              label={`${p.key}${changed.includes(p.key) ? ', changed' : ''}${done.has(p.key) ? ', tested' : hit.has(p.key) ? ', could break, not tested' : ''}`}
              at={`translate(${p.x} ${p.y})`}
              run={() => change(flip(changed, p.key))}
            >
              <rect
                className={
                  (done.has(p.key) ? 'good' : hit.has(p.key) ? 'bad' : '') +
                  (changed.includes(p.key) ? ' own' : '')
                }
                x="-42"
                width="84"
                height="26"
                rx="8"
              />
              <text y="17">{p.key}</text>
            </Hit>
          ))}
        </g>
      </Stage>
      <Key
        items={[
          ['tested', 'good'],
          ['could break, not tested', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['This change', plural(m.costs(done), 'minute')],
          ['Tested for nothing', plural(spare, 'part')],
          ['Eight changes a week', `${week.minutes} min`],
          ['Mistakes missed', week.missed],
        ]}
      />
      <Say>
        {how === 'only'
          ? 'Quick, and blind on one eye. Two mistakes of this week were in parts that nobody had touched.'
          : how === 'users'
            ? 'The change runs up along the lines. Whatever it reaches gets tested, and the rest can sleep.'
            : 'Nothing can slip through. But a new line on a bill makes the robot test the wind sensor.'}
      </Say>
    </>
  )
}

const tones: Record<string, string> = {
  setup: 'gray',
  style: 'violet',
  unit: 'blue',
  build: 'warm',
  browser: 'good',
  pack: 'coral',
}
export function TenminutesSim({ set: _ }: { set: Sims['tenminutes'] }) {
  const [on, put] = useState<m.Cure[]>([]),
    t = m.ten(on),
    show = (n: number) => `${+n.toFixed(1)}`
  return (
    <>
      <Goal now={{ minutes: t.minutes, days: t.days }} />
      <Timeline
        label={`The pipeline takes ${show(t.minutes)} minutes`}
        span={42}
        unit="min"
        limit={10}
        rows={range(t.lanes).map((l) => ({
          name: `Machine ${l + 1}`,
          bars: t.bars
            .filter((b) => b.lane === l)
            .map((b) => ({ from: b.from, to: b.to, name: b.name, tone: tones[b.kind] })),
        }))}
      />
      <Picks
        label="What do you want to do about it?"
        items={m.cures.map((c) => ({
          ...c,
          cost: c.days ? (c.days < 1 ? 'half a day' : plural(c.days, 'day')) : 'no work',
        }))}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Stats
        items={[
          ['Until it’s green', `${show(t.minutes)} min`],
          ['First answer after', `${show(t.first)} min`],
          ['Work for you', plural(t.days, 'day')],
          ['Paid minutes', t.paid],
        ]}
      />
      <Say>
        {!on.length
          ? 'The gray parts are fetching and installing. Nothing gets tested in there.'
          : on.length === 1 && on[0] === 'jobs'
            ? 'A disappointment: every new job starts with an empty room and installs everything again.'
            : t.minutes <= 10
              ? 'Under ten minutes. That’s about as long as somebody waits before starting something else.'
              : 'Look for the longest chain. Anything that isn’t part of it can’t help you.'}
      </Say>
    </>
  )
}
