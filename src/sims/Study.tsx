import { useMemo, useState } from 'react'
import { Clock, Play, Shuffle, Wrench } from 'lucide-react'
import { mock } from '../read/model'
import { Screen } from '../read/Screen'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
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
import { contrast, hex, rgb } from './looks'
import type { Sims } from './model'
import { result, scenes, type Scene, type SceneName } from './repairs'
import {
  facts,
  faults,
  flaws,
  hundred,
  learned,
  leaving,
  methods,
  share,
  tested,
  trial,
  tricks,
  type Method,
  type Trick,
} from './study'
import './ux.css'

const drawn = (frame: string, rows: string) => mock(frame, rows) as Parameters<typeof Screen>[0]['a']

export function RepairsSim({ set }: { set: Sims['repairs'] }) {
  const [name, open] = useState<SceneName>(set.scene ?? 'clinic'),
    [on, fix] = useState<boolean[]>([]),
    [last, look] = useState(-1)
  const s: Scene = scenes[name],
    now = result(name, on),
    budget = set.budget ?? 8
  return (
    <>
      <Goal now={{ secs: now.secs, wrong: now.wrong, hours: now.hours, fixed: now.count }} />
      <div className="ux-repair">
        <Screen a={drawn(...s.screen(s.repairs.map((_, i) => !!on[i])))} />
        <div>
          {s.repairs.map((r, i) => (
            <button
              key={r.name}
              aria-pressed={!!on[i]}
              onClick={() => {
                fix(s.repairs.map((_, k) => (k === i ? !on[i] : !!on[k])))
                look(on[i] ? -1 : i)
              }}
            >
              <Wrench size={16} />
              <span>{r.name}</span>
              <small>{r.hours} h</small>
            </button>
          ))}
          <div className="ux-hours" role="img" aria-label={`${now.hours} of ${budget} hours used`}>
            {range(Math.max(budget, now.hours)).map((i) => (
              <i key={i} className={i < now.hours ? (i < budget ? 'on' : 'over') : ''} />
            ))}
          </div>
          <small className="ux-clock">
            <Clock size={14} /> {now.hours} of {budget} hours
          </small>
        </div>
      </div>
      <Stats
        items={[
          ['Seconds needed', now.secs],
          ['Of 100, ' + s.count, now.wrong],
        ]}
      />
      <Say>
        {last >= 0 ? (
          s.repairs[last].why
        ) : (
          <>
            {s.title}. People want to {s.task}. Which repairs are worth the hours?
          </>
        )}
      </Say>
      <Options
        set={{ scene: 1, ...set }}
        items={
          set.scene
            ? []
            : [
                [
                  'scene',
                  <Pick
                    label="Screen"
                    options={[
                      ['clinic', 'Clinic'],
                      ['tickets', 'Ticket machine'],
                      ['checkout', 'Checkout'],
                      ['bus', 'Bus app'],
                      ['parking', 'Parking app'],
                    ]}
                    value={name}
                    set={(v) => {
                      open(v)
                      fix([])
                      look(-1)
                    }}
                  />,
                ],
              ]
        }
      />
    </>
  )
}

export function SaidSim({ set }: { set: Sims['said'] }) {
  const [used, use] = useState<Method[]>(set.used ?? []),
    budget = set.hours ?? 8,
    r = learned(used)
  return (
    <>
      <Goal now={{ hours: r.hours, real: r.real, wrong: r.wrong, methods: used.length }} />
      <div className="ux-methods">
        {methods.map((m) => (
          <button
            key={m.key}
            aria-pressed={used.includes(m.key)}
            disabled={!used.includes(m.key) && r.hours + m.hours > budget}
            onClick={() =>
              use(used.includes(m.key) ? used.filter((u) => u !== m.key) : [...used, m.key])
            }
          >
            {m.name}
            <small>{m.hours} h</small>
          </button>
        ))}
      </div>
      <div className="ux-hours" role="img" aria-label={`${r.hours} of ${budget} hours used`}>
        {range(budget).map((i) => (
          <i key={i} className={i < r.hours ? 'on' : ''} />
        ))}
      </div>
      <ul className="ux-facts">
        {facts.map((f, i) => {
          const known = r.known.includes(i)
          return (
            <li key={i} className={known ? (f.real ? 'real' : r.checked ? 'out' : 'said') : ''}>
              {known ? f.text : '?'}
              {known && !f.real && (
                <small>{r.checked ? 'said, but nobody does it' : 'that’s what they say'}</small>
              )}
            </li>
          )
        })}
      </ul>
      <Say>
        {!used.length ? (
          <>
            A bus company wants a new ticket app. You have {budget} hours to find out what riders need.
          </>
        ) : (
          <>
            You know <b>{plural(r.real, 'thing')}</b> that’s true
            {r.wrong ? (
              <>
                {' '}
                and <b>{plural(r.wrong, 'thing')}</b> that people only say. From the answers alone, you
                can’t tell which is which.
              </>
            ) : r.checked ? (
              ', and you’ve seen for yourself what isn’t.'
            ) : (
              '.'
            )}
          </>
        )}
      </Say>
    </>
  )
}

const sheets = ['Start', 'Choose', 'Pay', 'Done']
const spots = [['Buy a ticket', 'Help'], ['Airport', 'Back'], ['Pay now', 'Change it'], ['New ticket']]
export function PaperSim({ set }: { set: Sims['paper'] }) {
  const flat = spots.flatMap((s, i) => s.map((name) => ({ from: i, name })))
  const [ways, join] = useState<number[]>(set.ways ?? [-1, -1, -1, -1, -1, -1, -1]),
    [on, pick] = useState(0),
    [walk, step] = useState<number[]>([])
  // Somebody tries it: always the first spot that leads on, or the only one left.
  const path = useMemo(() => {
    const list = [0]
    const main = [0, 2, 4]
    while (list.length < 6) {
      const at = list[list.length - 1]
      if (at === 3) break
      const to = ways[main[at]]
      if (to < 0) break
      list.push(to)
    }
    return list
  }, [ways])
  const [busy, turn] = useClock(() => {
    if (walk.length >= path.length) return false
    step(path.slice(0, walk.length + 1))
  }, 550)
  const dead = ways.filter((w) => w < 0).length,
    here = walk.length ? walk[walk.length - 1] : -1,
    done = walk.length === path.length && here === 3
  const x = (i: number) => 4 + i * 99
  return (
    <>
      <Goal now={{ dead, done: +done, steps: walk.length, links: 7 - dead }} />
      <Stage h={218} live label={`Four paper screens. ${dead} of 7 spots lead nowhere.`}>
        {sheets.map((name, i) => (
          <g key={name} transform={`translate(${x(i)} 8) rotate(${[-1.2, 0.8, -0.7, 1.1][i]} 46 70)`}>
            <path
              d="M1 3C30 0 62 4 92 1C94 48 91 96 93 142C62 145 32 141 2 143C-1 96 3 50 1 3Z"
              className={'ux-sheet' + (here === i ? ' on' : '')}
            />
            <text className="ux-own" x="10" y="22" children={name} />
            <path className="ux-scribble" d="M10 33C24 30 40 36 56 32M10 43C22 40 32 45 44 42" />
          </g>
        ))}
        {flat.map((s, k) => {
          const row = flat.slice(0, k).filter((o) => o.from === s.from).length
          return (
            <Hit
              key={k}
              label={`${s.name} on ${sheets[s.from]}`}
              on={on === k}
              run={() => pick(k)}
              at={`translate(${x(s.from) + 7} ${70 + row * 36})`}
            >
              <rect
                width="80"
                height="27"
                rx="7"
                className={'ux-spot' + (ways[k] < 0 ? '' : ' set') + (on === k ? ' on' : '')}
              />
              <text className="ux-own fit" x="40" y="17.5" textAnchor="middle" children={s.name} />
            </Hit>
          )
        })}
        {ways.map((to, k) => {
          if (to < 0) return null
          const a = x(flat[k].from) + 56,
            b = x(to) + 36,
            low = 166 + (k % 3) * 9,
            same = flat[k].from === to
          return (
            <path
              key={k}
              className={'ux-wire' + (on === k ? ' on' : '')}
              d={
                same
                  ? `M${a - 18} 150C${a - 36} ${low + 22} ${a + 16} ${low + 22} ${a} 154`
                  : `M${a} 152C${a} ${low + 26} ${b} ${low + 26} ${b} 156`
              }
              markerEnd="url(#ux-tip)"
            />
          )
        })}
        <defs>
          <marker
            id="ux-tip"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" className="ux-tip" />
          </marker>
        </defs>
      </Stage>
      <Pick
        label={`“${flat[on].name}” leads to`}
        options={[[-1, 'Nowhere'], ...sheets.map((n, i) => [i, n] as [number, string])]}
        value={ways[on]}
        set={(v) => {
          join(ways.map((w, i) => (i === on ? v : w)))
          step([])
          turn(false)
        }}
      />
      <Row>
        <Do
          main
          off={busy}
          run={() => {
            step([0])
            turn(true)
          }}
        >
          <Play />
          Let somebody buy a ticket
        </Do>
      </Row>
      <Say>
        {!walk.length
          ? `${plural(dead, 'spot')} of 7 ${dead === 1 ? 'leads' : 'lead'} nowhere. You move the paper by hand, and nobody has written a line of code.`
          : done
            ? `Made it, over ${walk.length} screens. ${dead ? 'The other ways are still missing.' : 'And no spot is a dead end.'}`
            : busy || walk.length < path.length
              ? `They’re looking at “${sheets[here]}”.`
              : path.length > 5
                ? 'They’re going in circles.'
                : `Stuck at “${sheets[here]}”. They press, and nothing happens.`}
      </Say>
    </>
  )
}

export function TestersSim({ set }: { set: Sims['testers'] }) {
  const [n, invite] = useState(set.n ?? 5),
    [rate, easy] = useState(set.rate ?? 31),
    [open, close] = useState<boolean[]>(() => range(flaws).map(() => true)),
    [round, next] = useState(0),
    [seen, count] = useState(0),
    [shown, reveal] = useState(false)
  const people = useMemo(() => tested(rate / 100, n, open, round), [rate, n, open, round])
  const found = range(flaws).map((i) => shown && people.some((p) => p[i])),
    hits = found.filter(Boolean).length,
    left = open.filter(Boolean).length,
    chance = faults(rate / 100)
  const fresh = (f?: () => void) => {
    f?.()
    close(range(flaws).map(() => true))
    next(0)
    count(0)
    reveal(false)
  }
  return (
    <>
      <Goal now={{ people: seen, found: hits, rounds: round, left, n }} />
      <Stage
        h={n * 17 + 62}
        label={`${n} people test a page with ${left} open problems. ${shown ? hits + ' problems were seen.' : ''}`}
      >
        {range(flaws).map((i) => (
          <g key={i} transform={`translate(${66 + i * 16.6} 0)`}>
            <rect
              y={34 - 26 * chance[i] * 1.1}
              width="12"
              height={26 * chance[i] * 1.1 + 2}
              rx="2"
              className={!open[i] ? 'ux-bug fixed' : found[i] ? 'ux-bug found' : 'ux-bug'}
            />
            {people.map((p, k) => (
              <rect
                key={k}
                y={44 + k * 17}
                width="12"
                height="13"
                rx="3"
                className={'ux-dot' + (shown && p[i] ? ' on' : '')}
              />
            ))}
          </g>
        ))}
        <text className="small" x="58" y="32" textAnchor="end">
          problems
        </text>
        {people.map((_, k) => (
          <text key={k} className="small" x="58" y={54.5 + k * 17} textAnchor="end">
            person {k + 1}
          </text>
        ))}
        <text className="small" x="66" y={n * 17 + 58}>
          {left} still in there · {flaws - left} repaired
        </text>
      </Stage>
      <Row>
        <Do
          main
          off={shown}
          run={() => {
            reveal(true)
            count(seen + n)
          }}
        >
          <Play />
          Watch {n === 1 ? 'one person' : n + ' people'}
        </Do>
        <Do
          off={!shown || !hits}
          run={() => {
            close(open.map((o, i) => o && !found[i]))
            next(round + 1)
            reveal(false)
          }}
        >
          <Wrench />
          Repair what they found
        </Do>
        <Reset run={() => fresh()} off={!seen && !round} />
      </Row>
      <Say>
        {shown ? (
          <>
            {n === 1 ? 'One person runs' : `${n} people run`} into{' '}
            <b>
              {hits} of {left}
            </b>{' '}
            problems. {hits < left ? 'The rare ones are still hiding.' : ''}
          </>
        ) : round ? (
          <>
            {plural(flaws - left, 'problem')} repaired after {plural(round, 'round')} with{' '}
            {plural(seen, 'person', 'people')}. {left ? `${left} are left.` : 'Nothing is left.'}
          </>
        ) : (
          <>
            By the formula, {n} {n === 1 ? 'person finds' : 'people find'} about{' '}
            {Math.round(share(rate / 100, n))}% of the problems.
          </>
        )}
      </Say>
      <Row>
        <Count
          label="People in a round"
          value={n}
          max={15}
          set={(v) => {
            invite(v)
            reveal(false)
          }}
        />
      </Row>
      <Options
        set={set}
        items={[
          [
            'rate',
            <Slide
              label="One person finds"
              value={rate}
              min={5}
              max={60}
              show={rate + '%'}
              set={(v) => fresh(() => easy(v))}
            />,
          ],
        ]}
      />
      <Stats
        items={[
          ['People so far', seen],
          ['Rounds of repairs', round],
          ['Problems left', left],
        ]}
      />
    </>
  )
}

export function VersionsSim({ set }: { set: Sims['versions'] }) {
  const [lift, better] = useState(set.lift ?? 0),
    [visitors, send] = useState(set.visitors ?? 500),
    [peek, stop] = useState(set.peek ?? false),
    [day, go] = useState(0),
    [seed, shuffle] = useState(3),
    [many, all] = useState(false)
  const days = 20,
    run = useMemo(() => trial(0.05, lift / 100, visitors, days, seed), [lift, visitors, seed]),
    crowd = useMemo(
      () => (many ? hundred(lift / 100, visitors, days, peek) : undefined),
      [many, lift, visitors, peek],
    )
  const [on, turn] = useClock(() => {
    if (day >= days || (peek && day > 1 && Math.abs(run[day - 1].z) > 1.96)) return false
    go(day + 1)
  }, 140)
  const d = run[Math.max(0, day - 1)],
    sure = Math.abs(d.z) > 1.96
  const again = (f: () => void) => {
    f()
    go(0)
    all(false)
    turn(false)
  }
  const y = (v: number) => 88 - Math.max(-60, Math.min(60, v)) * 1.25,
    x = (i: number) => 44 + (i / days) * 346
  const band = run.slice(0, day)
  return (
    <>
      <Goal
        now={{
          day,
          sure: +(day > 0 && sure),
          wins: crowd?.wins ?? -1,
          fooled: crowd ? crowd.wins + crowd.losses : -1,
          lift,
          visitors,
          peek: +peek,
        }}
      />
      <Stage
        h={186}
        label={`After ${day} days, version B is ${day ? d.gain.toFixed(0) : 0} percent ahead, give or take ${day ? d.wide.toFixed(0) : 0}.`}
      >
        <path className="ux-axis" d={`M44 10V164M44 ${y(0)}H392`} />
        {[-40, 40].map((v) => (
          <text key={v} className="small" x="38" y={y(v) + 4} textAnchor="end">
            {v > 0 ? '+' : '−'}40%
          </text>
        ))}
        <text className="small" x="38" y={y(0) + 4} textAnchor="end">
          equal
        </text>
        {band.length > 1 && (
          <path
            className="ux-band"
            d={
              'M' +
              band.map((b, i) => `${x(i + 1)} ${y(b.gain + b.wide)}`).join('L') +
              'L' +
              band
                .map((b, i) => `${x(i + 1)} ${y(b.gain - b.wide)}`)
                .reverse()
                .join('L') +
              'Z'
            }
          />
        )}
        {band.length > 1 && (
          <path
            className="ux-curve"
            d={'M' + band.map((b, i) => `${x(i + 1)} ${y(b.gain)}`).join('L')}
          />
        )}
        {day > 0 && <circle cx={x(day)} cy={y(d.gain)} r="5.5" fill={sure ? '#12a66a' : '#d98a1f'} />}
        <text className="small" x="218" y="182" textAnchor="middle">
          20 days
        </text>
      </Stage>
      <Row>
        <Do main off={on || day >= days} run={() => turn(true)}>
          <Play />
          Run the test
        </Do>
        <Do run={() => again(() => shuffle(seed + 1))}>
          <Shuffle />
          Other visitors
        </Do>
        <Do off={many} run={() => all(true)}>
          Run it 100 times
        </Do>
      </Row>
      <Say>
        {!day ? (
          <>
            Half of the visitors get button A, half get button B. Both buy 5% of the time
            {lift ? `, B a little more often: ${lift}%` : ', since there’s really no difference'}.
          </>
        ) : (
          <>
            After day {day}, B is at <b>{(d.gain > 0 ? '+' : '−') + Math.abs(d.gain).toFixed(0)}%</b>,
            give or take {d.wide.toFixed(0)}.{' '}
            {sure ? 'That looks like more than luck.' : 'That could still be luck.'}
          </>
        )}
      </Say>
      {crowd && (
        <>
          <div
            className="ux-hundred"
            role="img"
            aria-label={`Of 100 tests, ${crowd.wins} say B is better and ${crowd.losses} say A is.`}
          >
            {[...crowd.ends]
              .sort((a, b) => b - a)
              .map((e, i) => (
                <i key={i} className={e > 0 ? 'win' : e < 0 ? 'gone' : ''} />
              ))}
          </div>
          <Say>
            Of 100 tests like this one, <b>{crowd.wins}</b> say that B is better, and {crowd.losses} say
            A.
            {!lift && ' All of them are wrong.'}
          </Say>
        </>
      )}
      <Slide
        label="B is really better by"
        value={lift}
        max={40}
        step={5}
        show={lift + '%'}
        set={(v) => again(() => better(v))}
      />
      <Options
        set={{ visitors: 1, peek: 1, ...set }}
        items={[
          [
            'visitors',
            <Slide
              label="Visitors a day, each"
              value={visitors}
              min={100}
              max={3000}
              step={100}
              show={visitors.toLocaleString('en-US')}
              set={(v) => again(() => send(v))}
            />,
          ],
          [
            'peek',
            <Row>
              <Toggle on={peek} set={(v) => again(() => stop(v))}>
                Stop as soon as it looks good
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const boards = ['Log in', 'Search', 'Cart', 'Pay', 'Settings', 'Help']
// What each team had built on its own: hue, corners and height of the button
const wild = [
  [212, 0, 26],
  [221, 6, 34],
  [150, 18, 30],
  [205, 3, 40],
  [262, 9, 24],
  [220, 12, 32],
]
export function TokensSim({ set }: { set: Sims['tokens'] }) {
  const [linked, join] = useState<number[]>(set.linked ?? []),
    [hue, tint] = useState(set.hue ?? 221),
    [corner, round] = useState(set.corner ?? 8),
    [dark, shade] = useState(set.light ?? 48),
    [work, count] = useState(0)
  const looks = boards.map((_, i) => (linked.includes(i) ? [hue, corner, 34] : wild[i])),
    kinds = new Set(looks.map((l) => l.join())).size,
    ratio = contrast(rgb([hue, 72, dark]), [1, 1, 1])
  // One change in the shared place, plus one in every screen that has its own copy
  const change = (f: () => void) => {
    f()
    count(work + 1)
  }
  return (
    <>
      <Goal now={{ linked: linked.length, kinds, ratio, hue, corner, work }} />
      <div className="ux-boards">
        {boards.map((b, i) => {
          const on = linked.includes(i),
            [h, r, tall] = looks[i]
          return (
            <button
              key={b}
              aria-pressed={on}
              aria-label={(on ? 'Unlink ' : 'Link ') + b}
              onClick={() => join(on ? linked.filter((l) => l !== i) : [...linked, i])}
            >
              <small>{b}</small>
              <i />
              <i />
              <b
                style={{
                  background: hex(rgb([h, 72, on ? dark : 44])),
                  borderRadius: r,
                  height: tall,
                }}
              >
                {['Log in', 'Find', 'Buy', 'Pay', 'Save', 'Send'][i]}
              </b>
              <em>{on ? 'shared' : 'own copy'}</em>
            </button>
          )
        })}
      </div>
      <Slide
        label="Shared hue"
        value={hue}
        max={350}
        step={5}
        show={hue + '°'}
        set={(v) => change(() => tint(v))}
      />
      <Slide
        label="Shared lightness"
        value={dark}
        min={25}
        max={75}
        show={dark + '%'}
        set={(v) => change(() => shade(v))}
      />
      <Slide
        label="Shared corners"
        value={corner}
        max={17}
        show={corner + ' px'}
        set={(v) => change(() => round(v))}
      />
      <Say>
        There {kinds === 1 ? 'is' : 'are'} <b>{plural(kinds, 'kind')} of button</b> on six screens. A new
        color reaches {linked.length} of them at once, and the other {6 - linked.length} have to be
        changed by hand.{' '}
        {linked.length > 0 &&
          ratio < 4.5 &&
          `White text on this color only has ${ratio.toFixed(1)} to 1. That mistake spreads just as fast.`}
      </Say>
      <code className="ux-css">
        --main: {hex(rgb([hue, 72, dark]))}; --corner: {corner}px;
      </code>
    </>
  )
}

export function TricksSim({ set }: { set: Sims['tricks'] }) {
  const [on, use] = useState<Trick[]>(set.on ?? tricks.map((t) => t.key)),
    r = leaving(on)
  const has = (t: Trick) => on.includes(t)
  const swap = (no: string, yes: string) =>
    has('swap') ? `main ${yes}\nquiet.center ${no}` : `main ${no}\nbutton ${yes}`
  const screens: [string, string][] = [
    has('hide')
      ? ['phone Account', 'row Name | Sam\nrow Plan | $10\nlines 2\nquiet Help > Terms > Section 9']
      : ['phone Account', 'row Name | Sam\nrow Plan | $10\nlink Cancel plan'],
    ...(has('call')
      ? ([['phone Cancel', 'p Please call us.\nh 555-0142\nquiet Mon to Thu, 9 to 11']] as [
          string,
          string,
        ][])
      : []),
    ...(has('offers')
      ? ([
          ['phone Wait!', 'p 50% off for a month?\n' + swap('No thanks', 'Yes!')],
          ['phone Really?', 'p A free mug?\n' + swap('No thanks', 'Yes!')],
        ] as [string, string][])
      : []),
    [
      'phone Cancel',
      'p Ends on May 31.\n' + swap(has('shame') ? 'No, I like paying more' : 'Cancel plan', 'Keep it'),
    ],
  ]
  return (
    <>
      <Goal now={{ steps: r.steps, gone: r.gone, held: r.held, year: r.year, tricks: on.length }} />
      <div className="ux-flowline" tabIndex={0} role="group" aria-label="The screens on the way out">
        {screens.map(([frame, rows], i) => (
          <Screen key={i} a={drawn(frame, rows)} />
        ))}
      </div>
      <Row>
        {tricks.map((t) => (
          <Toggle
            key={t.key}
            on={has(t.key)}
            set={(v) => use(v ? [...on, t.key] : on.filter((o) => o !== t.key))}
          >
            {t.name}
          </Toggle>
        ))}
      </Row>
      <Say>
        1,000 people want to leave. <b>{r.gone}</b> manage to, over {r.steps} steps, and {r.held} are
        held back.{' '}
        {r.held > 100
          ? 'This month, that looks like a success.'
          : 'They leave in peace, and some of them come back.'}
      </Say>
      <Stats
        items={[
          ['Extra money this month', '$' + r.month.toLocaleString('en-US')],
          ['Come back within a year', r.back],
          ['After a year', (r.year < 0 ? '−$' : '$') + Math.abs(r.year).toLocaleString('en-US')],
        ]}
      />
    </>
  )
}
