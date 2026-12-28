import { useState } from 'react'
import { ArrowDown, ArrowUp, Bot, Hand } from 'lucide-react'
import { Cabin, Mountain, cable } from '../read/Cable.tsx'
import { cabinTones } from '../read/cable'
import { Inline } from '../read/Text'
import { Do, Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { flip, Key, Picks } from './Rig'
import * as m from './cabins'
import type { Sims } from './model'
import './lift.css'

// Small Cabins, Often
export function StickynoteSim({ set: _ }: { set: Sims['stickynote'] }) {
  const [robot, give] = useState<m.Chore[]>([]),
    y = m.year(robot)
  return (
    <>
      <Goal now={{ rough: y.rough, script: y.script }} />
      <div className="lf-chores" role="group" aria-label="Eleven steps, for 52 releases">
        {m.chores.map((c, i) => {
          const on = robot.includes(c.key),
            slips = y.slips[i].filter(Boolean).length
          return (
            <button
              key={c.key}
              aria-pressed={on}
              aria-label={`${c.name}: ${on ? 'the robot' : 'by hand'}, ${plural(slips, 'slip')} in a year`}
              onClick={() => give(flip(robot, c.key))}
            >
              <i className="who">{on ? <Bot /> : <Hand />}</i>
              <span>
                <b>{c.name}</b>
                <small>{on ? 'done by the robot' : `${c.script} h for a script`}</small>
              </span>
              <span className="weeks" aria-hidden="true">
                {y.slips[i].map((x, w) => (
                  <i key={w} className={x ? 'bad' : undefined} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <Stats
        items={[
          ['Rough releases', `${y.rough} of 52`],
          ['Time by hand, each week', `${y.minutes} min`],
          ['Work on scripts', plural(y.script, 'hour')],
        ]}
      />
      <Say>
        {robot.length
          ? `With ${plural(m.chores.length - robot.length, 'step')} left by hand, a release goes smoothly ${Math.round(y.smooth * 100)}% of the time.`
          : 'Each red mark is a step that went wrong that week. No single row looks bad, and still every third week has one.'}
      </Say>
    </>
  )
}

export function ThreeweeksSim({ set: _ }: { set: Sims['threeweeks'] }) {
  const [gap, wait] = useState(21),
    [pace, write] = useState(3),
    [day, look] = useState(21)
  const all = m.merges(gap, pace),
    worst = Math.max(...all.map((x) => x.torn)),
    now = all.find((x) => x.day >= day) ?? all.at(-1)!,
    from = now.day - gap < 0 ? 0 : (all[all.indexOf(now) - 1]?.day ?? 0)
  const [a, b] = [0, 1].map((w) => m.linesOf(w, from, day, pace)),
    torn = [...a].filter((x) => b.has(x)).length
  return (
    <>
      <Goal now={{ worst, pace }} />
      <Slide label="Days until they put it together" value={gap} set={wait} min={1} max={21} />
      <Slide label="Lines each one changes per day" value={pace} set={write} min={1} max={5} />
      <Slide label="Look at day" value={day} set={look} min={1} max={21} />
      <Stage
        h={214}
        label={`Day ${day}. Since the last merge, Jonna has changed ${a.size} lines and Emre ${b.size}. ${torn} of them are the same.`}
      >
        <g className="lf-pages">
          {[a, b].map((set, k) => (
            <g key={k} transform={`translate(${24 + k * 188} 0)`}>
              <rect className="sheet" x="0" y="4" width="164" height="206" rx="6" />
              <text x="12" y="20">
                {k ? 'Emre' : 'Jonna'}
              </text>
              <text x="152" y="20" textAnchor="end" className="soft">
                {plural(set.size, 'line')}
              </text>
              {range(m.wide).map((i) => (
                <rect
                  key={i}
                  className={
                    'line' + (set.has(i) ? (a.has(i) && b.has(i) ? ' torn' : k ? ' b' : ' a') : '')
                  }
                  x="12"
                  y={28 + i * 3.7}
                  width={70 + ((i * 53) % 70)}
                  height="2.6"
                  rx="1"
                />
              ))}
            </g>
          ))}
        </g>
      </Stage>
      <ol className="lf-days" aria-label="21 days">
        {range(m.days).map((d) => {
          const x = all.find((y) => y.day === d + 1)
          return (
            <li key={d} className={(d + 1 === day ? 'now ' : '') + (x ? (x.torn ? 'bad' : 'ok') : '')}>
              {x ? x.torn : ''}
            </li>
          )
        })}
      </ol>
      <Key
        items={[
          ['put together, no clash', 'good'],
          ['lines that both have changed', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Clashes in 21 days', all.reduce((n, x) => n + x.torn, 0)],
          ['The worst day', plural(worst, 'clash', 'clashes')],
        ]}
      />
    </>
  )
}

const calls = [
  { key: 'ticket', x: 70, y: 126, need: null },
  { key: 'group', x: 200, y: 126, need: 'group' },
  { key: 'season', x: 330, y: 126, need: 'season' },
] as const
export function TwogreensSim({ set: _ }: { set: Sims['twogreens'] }) {
  const [on, put] = useState<m.Edit[]>([]),
    bad = m.mixed(on),
    torn = bad.some((b) => b.kind === 'torn'),
    red = bad.filter((b) => b.kind === 'red')
  const name = on.includes('rename') ? 'fare' : 'price',
    wants = on.includes('month') ? 'age, month' : 'age',
    hurt = (k: string) => red.some((b) => b.b === k)
  return (
    <>
      <Goal now={{ red: red.length && !torn ? 1 : 0, changes: on.length }} />
      <Picks
        label="Let these changes into main"
        items={m.edits.map((e) => ({
          ...e,
          name: e.name.replaceAll('`', ''),
          say: e.say.replaceAll('`', ''),
          cost: 'green',
        }))}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Stage
        h={196}
        label={`main now has ${name}(${wants}), used by ${calls
          .filter((c) => !c.need || on.includes(c.need))
          .map((c) => c.key + (hurt(c.key) ? ' (broken)' : ''))
          .join(', ')}.`}
      >
        <g className="lf-calls">
          {calls.map((c) =>
            c.need && !on.includes(c.need) ? null : (
              <path
                key={c.key}
                className={hurt(c.key) ? 'bad' : ''}
                d={`M${c.x} ${c.y}C${c.x} 92 200 100 200 64`}
              />
            ),
          )}
          <g className={torn ? 'bad' : ''}>
            <rect x="110" y="20" width="180" height="44" rx="10" />
            <text x="200" y="47">
              {torn ? '<<<<<<< which one?' : `${name}(${wants})`}
            </text>
          </g>
          {calls.map((c) => {
            const there = !c.need || on.includes(c.need)
            return (
              <g key={c.key} className={there ? (hurt(c.key) ? 'bad' : '') : 'none'}>
                <rect x={c.x - 54} y={c.y} width="108" height="44" rx="10" />
                <text x={c.x} y={c.y + 27}>
                  {there ? c.key + '()' : '…'}
                </text>
              </g>
            )
          })}
        </g>
      </Stage>
      <div className={'lf-verdict ' + (torn ? 'warm' : red.length ? 'bad' : 'good')}>
        <b>{torn ? 'Git stops and asks' : red.length ? 'main is red' : 'main is green'}</b>
        {bad.length ? (
          <ul>
            {bad.map((b) => (
              <li key={b.a + b.b}>
                <Inline text={b.why} />
              </li>
            ))}
          </ul>
        ) : (
          <p>{on.length ? 'These changes get along.' : 'Nothing has changed yet.'}</p>
        )}
      </div>
    </>
  )
}

export function RobotdaySim({ set: _ }: { set: Sims['robotday'] }) {
  const [order, sort] = useState<m.Move[]>(['tell', 'test', 'python', 'fetch', 'tools']),
    { list, told } = m.routine(order)
  const lift = (i: number, by: number) => {
    const next = [...order]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    sort(next)
  }
  return (
    <>
      <Goal now={{ told: told ? 1 : 0 }} />
      <ol className="lf-routine" aria-label="What the robot does after each push">
        {list.map((d, i) => {
          const name = m.moves.find((x) => x.key === d.key)!.name
          return (
            <li
              key={d.key}
              data-state={d.skip ? 'skip' : d.key === 'test' && d.ok ? 'find' : d.ok ? 'ok' : 'bad'}
            >
              <span className="no">{i + 1}</span>
              <span>
                <b>{name}</b>
                <small>{d.say}</small>
              </span>
              <button aria-label={'Earlier: ' + name} disabled={!i} onClick={() => lift(i, -1)}>
                <ArrowUp />
              </button>
              <button
                aria-label={'Later: ' + name}
                disabled={i === order.length - 1}
                onClick={() => lift(i, 1)}
              >
                <ArrowDown />
              </button>
            </li>
          )
        })}
      </ol>
      <Say>
        {told
          ? 'Three minutes after the push, Jonna knows that the cable would run in a storm. That’s what the robot is for.'
          : 'Someone has just pushed a change that lets the cable run at 80 km/h. Jonna doesn’t know yet.'}
      </Say>
    </>
  )
}

export function ExitcodesSim({ set: _ }: { set: Sims['exitcodes'] }) {
  const [broken, crack] = useState<m.Spot[]>(['test']),
    [stop, halt] = useState(false),
    [pipe, watch] = useState(false)
  const { rows, last } = m.exits(broken, stop, pipe),
    names: m.Spot[][] = [['install'], ['test', 'tee'], ['echo']]
  return (
    <>
      <Goal now={{ heard: last ? 1 : 0, tests: broken.length === 1 && broken[0] === 'test' ? 1 : 0 }} />
      <div className="lf-exits" role="group" aria-label="Three lines of a step">
        {m.lines.map((l, i) => (
          <div key={i} className={rows[i].ran ? '' : 'off'}>
            {l.parts.map((p, k) => {
              const spot = names[i][k],
                code = rows[i].codes[k]
              return (
                <span key={p}>
                  {k > 0 && <em>|</em>}
                  <button
                    aria-pressed={broken.includes(spot)}
                    aria-label={`${p}: ${rows[i].ran ? 'ends with ' + code : 'doesn’t run'}`}
                    onClick={() => crack(flip(broken, spot))}
                  >
                    <code>{p}</code>
                    <b className={rows[i].ran ? (code ? 'bad' : 'good') : ''}>
                      {rows[i].ran ? code : '–'}
                    </b>
                  </button>
                </span>
              )
            })}
            <span className="sum">{rows[i].ran ? `the line says ${rows[i].code}` : 'never runs'}</span>
          </div>
        ))}
      </div>
      <Row>
        <Toggle on={stop} set={halt}>
          Stop at the first line that fails: -e
        </Toggle>
        <Toggle on={pipe} set={watch}>
          Listen to the whole pipe: pipefail
        </Toggle>
      </Row>
      <div className={'lf-verdict ' + (last ? 'bad' : 'good')}>
        <b>The robot hears {last}</b>
        <p>
          {last
            ? 'The step turns red, and nothing after it runs.'
            : broken.length
              ? 'The step turns green, although something went wrong.'
              : 'The step turns green, and rightly so.'}
        </p>
      </div>
    </>
  )
}

const clock = (t: number) => `${9 + Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`
export function StandstillSim({ set: _ }: { set: Sims['standstill'] }) {
  const [way, choose] = useState<m.Way>('fix'),
    [repair, take] = useState(60),
    [gap, push] = useState(60)
  const s = m.standstill(way, repair, gap),
    x = (t: number) => 62 + (t / 480) * 330
  return (
    <>
      <Goal now={{ lost: s.lost, search: repair }} />
      <Pick
        label="main turns red at 10:00"
        options={
          [
            ['fix', 'Look for the mistake'],
            ['back', 'Take the change back'],
            ['on', 'Carry on'],
          ] as const
        }
        value={way}
        set={choose}
      />
      <Slide
        label="Minutes to find and mend it"
        value={repair}
        set={take}
        min={10}
        max={240}
        step={10}
      />
      <Slide
        label="Everybody pushes every … minutes"
        value={gap}
        set={push}
        min={20}
        max={120}
        step={10}
      />
      <Stage
        h={196}
        label={`main is red from 10:00 to ${clock(s.until)}. ${s.people.filter((p) => p.waits).length} people wait.`}
      >
        <g className="lf-lanes">
          <rect className="red" x={x(s.from)} y="8" width={x(s.until) - x(s.from)} height="166" />
          {s.people.map((p, i) => {
            const y = 20 + i * 19.5
            return (
              <g key={p.name}>
                <text x="54" y={y + 4} textAnchor="end">
                  {p.name}
                </text>
                <path className="day" d={`M62 ${y}H392`} />
                {p.waits > 0 && <path className="wait" d={`M${x(p.first!)} ${y}H${x(s.until)}`} />}
                {p.wants.map((t) => {
                  const held = t >= s.from && t < s.until
                  return (
                    <circle
                      key={t}
                      className={held ? (way === 'on' ? 'risk' : 'held') : ''}
                      cx={x(t)}
                      cy={y}
                      r="4"
                    />
                  )
                })}
              </g>
            )
          })}
          {[0, 120, 240, 360, 480].map((t) => (
            <text key={t} className="soft" x={x(t)} y="190" textAnchor={t === 480 ? 'end' : 'middle'}>
              {clock(t)}
            </text>
          ))}
        </g>
      </Stage>
      <Stats
        items={[
          ['main is red for', `${s.until - s.from} min`],
          ['Time lost, all together', s.lost >= 120 ? `${(s.lost / 60).toFixed(1)} h` : `${s.lost} min`],
          ['Changes nobody can judge', s.stacked],
        ]}
      />
      <Say>
        {way === 'back'
          ? 'Going back takes four minutes, no matter how long the search will be. After that, one person looks for the mistake, and the others work.'
          : way === 'on'
            ? `Nobody waits. But ${plural(s.stacked, 'change')} went in while main was red, and ${s.extra ? plural(s.extra, 'new mistake') + ' came along unseen.' : 'no one can tell whether they work.'}`
            : 'The orange lines are people who have finished something and can’t bring it in.'}
      </Say>
    </>
  )
}

export function BisectlineSim({ set: _ }: { set: Sims['bisectline'] }) {
  const [round, again] = useState(1),
    [tests, test] = useState<number[]>([])
  const bad = m.culprit(round),
    { lo, hi, found } = m.left(tests, bad),
    middle = Math.floor((lo + hi) / 2)
  const cell = (i: number) => (i <= lo ? 'good' : i >= hi ? (found && i === hi ? 'found' : 'bad') : '')
  return (
    <>
      <Goal now={{ found: found ? 1 : 0, tries: tests.length }} />
      <Stage
        columns={16}
        h={118}
        live
        label={`64 changes since Monday. Change ${lo || 'none'} is the last good one so far, and change ${hi} the first broken one.`}
      >
        <g className="lf-line">
          {range(m.many).map((k) => {
            const i = k + 1,
              x = 5 + (k % 16) * 24.4,
              y = 6 + Math.floor(k / 16) * 27
            return (
              <Hit
                key={i}
                cell={k}
                at={`translate(${x} ${y})`}
                label={`Test change ${i}`}
                off={found}
                run={() => !tests.includes(i) && test([...tests, i])}
              >
                <rect className={cell(i)} width="22" height="22" rx="6" />
                {tests.includes(i) && <circle cx="11" cy="11" r="3.4" />}
              </Hit>
            )
          })}
        </g>
      </Stage>
      <Key
        items={[
          ['works', 'good'],
          ['last cabin is lost', 'bad'],
        ]}
      />
      <Row>
        <Do main run={() => test([...tests, middle])} off={found}>
          Test the middle
        </Do>
        <Reset
          run={() => {
            test([])
            again(round + 1)
          }}
          name="Hide it again"
        />
      </Row>
      <Stats
        items={[
          ['Tests', tests.length],
          ['Still possible', hi - lo],
          ['One after another, it takes', plural(bad, 'test')],
        ]}
      />
      <Say>
        {found
          ? `It was change ${hi}: change ${lo ? lo + ' still works' : '0 worked'}, and ${hi} doesn’t. ${tests.length <= 6 ? 'Each test has thrown out half of the rest.' : 'From the middle, six tests are always enough.'}`
          : tests.length
            ? `The culprit is somewhere between ${lo + 1} and ${hi}.`
            : 'Tap any change to run the tests there. Everything before the first broken one works.'}
      </Say>
    </>
  )
}

const gaps = [
  [1, 'every day'],
  [2, 'every 2 days'],
  [5, 'every week'],
  [10, 'every 2 weeks'],
  [20, 'once a month'],
] as const
export function MonthrideSim({ set: _ }: { set: Sims['monthride'] }) {
  const [gap, ride] = useState<number>(20),
    [robot, test] = useState(false),
    [back, undo] = useState(false)
  const o = m.month({ gap, robot, back })
  return (
    <>
      <Goal now={{ down: o.down, wait: o.wait, team: o.team }} />
      <Pick label="A cabin goes up" options={gaps} value={gap} set={ride} />
      <Row>
        <Toggle on={robot} set={test}>
          A robot tests and packs
        </Toggle>
        <Toggle on={back} set={undo}>
          A way back, in 15 minutes
        </Toggle>
      </Row>
      <Mountain
        stations={[
          { name: 'Valley', say: '40 changes' },
          { name: 'Summit', say: '2,000 guests' },
        ]}
        label={`${plural(o.rides.length, 'cabin')} in a month, with ${o.rides[0].changes.length} changes each`}
      >
        {o.rides.map((r, i) => {
          const at =
              o.rides.length === 1
                ? 0.5
                : 0.06 + (0.88 * (o.rides.length - 1 - i)) / (o.rides.length - 1),
            p = cable(at),
            k = 0.62 + Math.sqrt(r.changes.length) * 0.3
          return (
            <Cabin
              key={r.day}
              x={p.x}
              y={p.y}
              k={k}
              fill={r.bad.length ? cabinTones.coral : cabinTones.green}
            >
              {r.bad.length > 0 && (
                <text className="lf-count" x="0" y="23">
                  {r.bad.length}
                </text>
              )}
            </Cabin>
          )
        })}
      </Mountain>
      <Stats
        items={[
          ['Guests see a mistake for', `${+o.down.toFixed(1)} h`],
          ['A finished change waits', `${o.wait} days`],
          ['Work around the rides', `${Math.round(o.team)} h`],
        ]}
      />
      <Say>
        {gap === 20 && !robot
          ? 'One big cabin with 40 changes. Something in it is broken, and there are 40 places to look.'
          : gap === 1 && !robot
            ? 'Small cabins, but each one costs an hour and a half of handwork. No wonder that people ride once a month.'
            : robot && back && gap <= 2
              ? 'Mistakes still happen. They’re found among a few changes, and they’re gone before most guests notice.'
              : 'The red number tells how many broken changes are inside.'}
      </Say>
    </>
  )
}
