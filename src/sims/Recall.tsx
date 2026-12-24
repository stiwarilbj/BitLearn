import { useEffect, useRef, useState } from 'react'
import {
  Anchor,
  Bell,
  Bike,
  Camera,
  Coffee,
  Flower2,
  Gift,
  Key,
  Music,
  Plane,
  Play,
  Scissors,
  StickyNote,
  Umbrella,
} from 'lucide-react'
import { Chart } from './chart'
import {
  Count,
  Do,
  Goal,
  Hit,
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
} from './kit'
import type { Sims } from './model'
import {
  chunks,
  code,
  kept,
  lived,
  memory,
  mixed,
  month,
  password,
  people,
  reply,
  seen,
  shuffled,
  square,
  staff,
  targets,
  trio,
  until,
  visit,
  type Secrets,
  type Reminder,
} from './recall'
import './hci.css'

export function DigitsSim({ set }: { set: Sims['digits'] }) {
  const [size, group] = useState(set.size ?? 0),
    [n, long] = useState(5),
    [round, next] = useState(0),
    [phase, turn] = useState<'off' | 'show' | 'type'>('off'),
    [text, type] = useState(''),
    [log, add] = useState<{ n: number; size: number; right: boolean }[]>([])
  const now = code(n, round)
  useEffect(() => {
    if (phase !== 'show') return
    const id = setTimeout(() => turn('type'), 600 + n * 380)
    return () => clearTimeout(id)
  }, [phase, n])
  const answer = (t: string) => {
    const digits = t.replace(/\D/g, '').slice(0, n)
    type(digits)
    if (digits.length < n) return
    const right = digits === now
    add([...log, { n, size, right }])
    long(Math.max(3, Math.min(14, right ? n + 1 : n - 1)))
    next(round + 1)
    turn('off')
  }
  const best = (s: boolean) =>
      Math.max(0, ...log.filter((l) => l.right && !!l.size === s).map((l) => l.n)),
    last = log.at(-1)
  return (
    <>
      <Goal now={{ plain: best(false), grouped: best(true) }} />
      <Pick
        label="Show the code"
        options={[
          [0, 'In one row'],
          [3, 'In groups of three'],
          [4, 'In groups of four'],
        ]}
        value={size}
        set={(s) => {
          group(s)
          long(5)
          turn('off')
        }}
      />
      <Stage h={96} label={phase === 'show' ? 'The code ' + now : 'The code is hidden'}>
        <rect className="hc-dark" width="400" height="96" rx="12" />
        <text className="hc-digits" x="200" y="62" textAnchor="middle">
          {phase === 'show'
            ? (size ? chunks(now, size) : [now]).join('\u2002')
            : phase === 'type'
              ? '•'.repeat(n)
              : last
                ? last.right
                  ? `${last.n} digits, right`
                  : `${last.n} were too many`
                : `${n} digits`}
        </text>
      </Stage>
      <Row>
        <Do
          main
          off={phase !== 'off'}
          run={() => {
            type('')
            turn('show')
          }}
        >
          <Play />
          Show a code
        </Do>
      </Row>
      <div className="sim-field">
        <input
          aria-label="Type the code"
          placeholder="Type the code"
          inputMode="numeric"
          autoComplete="off"
          disabled={phase !== 'type'}
          ref={(e) => {
            if (phase === 'type') e?.focus({ preventScroll: true })
          }}
          value={text}
          onChange={(e) => answer(e.target.value)}
        />
      </div>
      <Stats
        items={[
          ['Longest in one row', best(false) || '–'],
          ['Longest in groups', best(true) || '–'],
        ]}
      />
      <Say>
        {phase === 'show'
          ? 'Look at it. It disappears in a moment.'
          : phase === 'type'
            ? 'Now type it from memory.'
            : 'Each code you get right is followed by a longer one.'}
      </Say>
    </>
  )
}

export function RecallSim(_: { set: Sims['recall'] }) {
  const [at, show] = useState(-1),
    [phase, turn] = useState<'off' | 'show' | 'write' | 'pick' | 'end'>('off'),
    [text, type] = useState(''),
    [wrote, write] = useState<string[]>([]),
    [strange, miss] = useState(''),
    [picked, pick] = useState<string[]>([])
  useEffect(() => {
    if (phase !== 'show') return
    const id = setTimeout(
      () => (at === seen.length - 1 ? turn('write') : show(at + 1)),
      at < 0 ? 300 : 800,
    )
    return () => clearTimeout(id)
  }, [phase, at])
  const add = () => {
    const word = text.trim().toLowerCase()
    type('')
    if (!word) return
    if (!seen.includes(word)) return miss(word)
    miss('')
    if (!wrote.includes(word)) write([...wrote, word])
  }
  const good = picked.filter((w) => seen.includes(w)).length,
    bad = picked.length - good
  return (
    <>
      <Goal now={{ ends: +(phase === 'end'), wrote: wrote.length, picked: good }} />
      {phase === 'off' || phase === 'show' ? (
        <>
          <Stage
            h={96}
            label={phase === 'show' && at >= 0 ? 'The word ' + seen[at] : 'Ten words, one at a time'}
          >
            <rect className="hc-dark" width="400" height="96" rx="12" />
            <text className="hc-digits" x="200" y="62" textAnchor="middle">
              {phase === 'show' && at >= 0 ? seen[at] : 'Ten words'}
            </text>
          </Stage>
          <Row>
            <Do main off={phase === 'show'} run={() => turn('show')}>
              <Play />
              Show me the words
            </Do>
          </Row>
        </>
      ) : phase === 'write' ? (
        <>
          <Say>Write down every word you remember, in any order.</Say>
          <div className="sim-field">
            <input
              aria-label="A word you saw"
              placeholder="A word you saw"
              autoComplete="off"
              value={text}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
            <Do off={!text.trim()} run={add}>
              Write down
            </Do>
          </div>
          <div className="hc-words">
            {wrote.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <Say>{strange ? `“${strange}” wasn’t there.` : plural(wrote.length, 'word') + ' so far.'}</Say>
          <Row>
            <Do main run={() => turn('pick')}>
              That’s all I remember
            </Do>
          </Row>
        </>
      ) : (
        <>
          <Say>
            {phase === 'pick'
              ? 'Ten of these twenty words were there. Tap the ones you’ve seen.'
              : 'Green words were on the list.'}
          </Say>
          <div className="hc-words big">
            {mixed.map((w) => (
              <button
                key={w}
                className={phase === 'end' && seen.includes(w) ? 'was' : ''}
                aria-pressed={picked.includes(w)}
                disabled={phase === 'end'}
                onClick={() => pick(picked.includes(w) ? picked.filter((p) => p !== w) : [...picked, w])}
              >
                {w}
              </button>
            ))}
          </div>
          <Row>
            {phase === 'pick' ? (
              <Do main off={!picked.length} run={() => turn('end')}>
                Compare the two ways
              </Do>
            ) : (
              <Reset
                run={() => {
                  show(-1)
                  write([])
                  pick([])
                  miss('')
                  turn('off')
                }}
              />
            )}
          </Row>
        </>
      )}
      {phase === 'end' && (
        <Stage h={92} label={`Written down: ${wrote.length} of 10. Picked: ${good} of 10.`}>
          {(
            [
              ['From the head', wrote.length, '#ffcf4a'],
              ['From the list', good, '#7fe5b4'],
            ] as const
          ).map(([name, v, fill], i) => (
            <g key={name} transform={`translate(0 ${12 + i * 42})`}>
              <text className="small" x="112" y="19" textAnchor="end">
                {name}
              </text>
              <rect className="hc-cup" x="122" width="230" height="28" rx="6" />
              <rect
                className="sim-dot"
                x="122"
                width={Math.max(4, v * 23)}
                height="28"
                rx="6"
                fill={fill}
              />
              <text x="388" y="20" textAnchor="end">
                {v}
              </text>
            </g>
          ))}
        </Stage>
      )}
      {phase === 'end' && !!bad && <Say>You also picked {plural(bad, 'word')} that you never saw.</Say>}
    </>
  )
}

export function SpacedSim({ set }: { set: Sims['spaced'] }) {
  const [reviews, plan] = useState<number[]>(set.reviews ?? []),
    [day, move] = useState(5)
  const { at, kept: times, end } = memory(reviews)
  const toggle = (d: number) => {
    const v = Math.max(1, Math.min(60, Math.round(d)))
    move(v)
    plan(
      reviews.some((r) => Math.abs(r - v) < 2)
        ? reviews.filter((r) => Math.abs(r - v) >= 2)
        : reviews.length < 6
          ? [...reviews, v].sort((a, b) => a - b)
          : reviews,
    )
  }
  return (
    <>
      <Goal now={{ left: end, reviews: reviews.length }} />
      <Chart
        h={230}
        x={[0, until]}
        y={[0, 100]}
        xs={[0, 15, 30, 45, 60, 75, 90].map((d) => [d, String(d)])}
        ys={[0, 50, 100].map((v) => [v, v + '%'])}
        name="days after learning it"
        side="still remembered"
        label={`After 90 days, ${end}% is left. Reviews on days ${reviews.join(', ') || 'none'}.`}
        tap={toggle}
        live
        lines={[{ at, color: '#2f6fe4' }]}
        dots={times.map((k) => ({ x: k.day, y: k.at, fill: '#ffcf4a', r: 5 }))}
      >
        {(px, py) => (
          <>
            <path className="hc-mark" d={`M${px(60)} ${py(100)}V${py(0)}`} />
            <circle
              className="sim-dot"
              cx={px(until)}
              cy={py(end)}
              r="6.5"
              fill={end > 64 ? '#7fe5b4' : '#ff8d75'}
            />
            <text className="halo" x={px(until) - 10} y={py(end) - 12} textAnchor="end">
              {end}%
            </text>
          </>
        )}
      </Chart>
      <Slide label="Day" value={day} min={1} max={60} set={move} />
      <Row>
        <Do main off={reviews.length > 5 && !reviews.includes(day)} run={() => toggle(day)}>
          {reviews.some((r) => Math.abs(r - day) < 2) ? 'Remove this review' : `Review on day ${day}`}
        </Do>
        <Reset run={() => plan([])} />
      </Row>
      <Say>
        {reviews.length ? (
          <>
            {plural(reviews.length, 'review')}, and <b>{end}%</b> is left on day 90.
          </>
        ) : (
          <>Without a review, almost nothing survives. Tap the diagram to add one.</>
        )}
      </Say>
    </>
  )
}

const things = [
  ['Scissors', Scissors],
  ['Music', Music],
  ['Key', Key],
  ['Umbrella', Umbrella],
  ['Camera', Camera],
  ['Bell', Bell],
  ['Anchor', Anchor],
  ['Plane', Plane],
  ['Coffee', Coffee],
  ['Flower', Flower2],
  ['Bike', Bike],
  ['Gift', Gift],
] as const
export function PlacesSim({ set }: { set: Sims['places'] }) {
  const [still, keep] = useState(set.still ?? true),
    [log, add] = useState<{ still: boolean; ms: number }[]>([]),
    [goal, aim] = useState(-1),
    [wrong, slip] = useState(''),
    since = useRef(0)
  const mine = log.filter((l) => l.still === still)
  const list = targets(60, 1),
    now = goal < 0 ? -1 : list[goal % 60],
    seats = shuffled(12, still ? 3 : 40 + log.length)
  const tap = (i: number) => {
    if (goal < 0) return
    if (i !== now) return slip(things[i][0])
    const t = performance.now()
    slip('')
    add([...log, { still, ms: Math.min(6000, t - since.current) }])
    since.current = t
    aim(mine.length % 12 === 11 ? -1 : goal + 1)
  }
  const by = (s: boolean) => log.filter((l) => l.still === s).map((l) => l.ms)
  const smooth = (all: number[]) =>
    all.map((_, i) => {
      const near = all.slice(Math.max(0, i - 2), i + 3)
      return [i + 1, near.reduce((a, b) => a + b, 0) / near.length / 1000]
    })
  const wide = Math.max(24, by(true).length, by(false).length)
  return (
    <>
      <Goal now={{ still: by(true).length, moving: by(false).length }} />
      <Pick
        label="The icons"
        options={[
          ['a', 'Stay in their places'],
          ['b', 'Trade places after each tap'],
        ]}
        value={still ? 'a' : 'b'}
        set={(v) => {
          keep(v === 'a')
          aim(-1)
        }}
      />
      <p className="hc-find" aria-live="polite">
        {goal < 0 ? 'Twelve icons to find, one after the other' : <>Find: {things[now][0]}</>}
      </p>
      <div className="hc-icons" role="group" aria-label="Icons">
        {seats.map((i) => {
          const [name, Icon] = things[i]
          return (
            <button key={i} aria-label={name} disabled={goal < 0} onClick={() => tap(i)}>
              <Icon />
            </button>
          )
        })}
      </div>
      <Row>
        <Do
          main
          off={goal >= 0}
          run={() => {
            since.current = performance.now()
            slip('')
            aim(mine.length)
          }}
        >
          <Play />
          Start twelve taps
        </Do>
      </Row>
      {wrong && <Say>That was the {wrong.toLowerCase()}.</Say>}
      <Chart
        h={180}
        x={[0, wide]}
        y={[0, 3]}
        xs={range(Math.floor(wide / 6) + 1).map((i) => [i * 6, String(i * 6)])}
        ys={[0, 1, 2, 3].map((v) => [v, v + ' s'])}
        name="taps so far"
        side="time to find it"
        label="How your time per tap develops"
        lines={[
          { at: smooth(by(true)), color: '#23a56f' },
          { at: smooth(by(false)), color: '#e4572e' },
        ]}
        dots={[
          ...by(true).map((ms, i) => ({ x: i + 1, y: ms / 1000, fill: '#7fe5b4', r: 3.5 })),
          ...by(false).map((ms, i) => ({ x: i + 1, y: ms / 1000, fill: '#ff8d75', r: 3.5 })),
        ]}
      />
      <p className="sim-note">Green: fixed places. Red: icons that move.</p>
    </>
  )
}

export function PolicySim({ set }: { set: Sims['policy'] }) {
  const start: Secrets = {
    length: 8,
    signs: true,
    expires: 90,
    block: false,
    manager: false,
    ...set.rules,
  }
  const [rules, rule] = useState(start),
    [months, wait] = useState(0)
  const { guessed, notes, calls } = staff(rules)
  const change = (r: Partial<Secrets>) => {
    rule({ ...rules, ...r })
    wait(0)
  }
  return (
    <>
      <Goal now={{ guessed, notes, calls }} />
      <div className="hc-notes" role="img" aria-label="What six people do with these rules">
        {people.map((name, i) => {
          const note = i * 16 + 8 < notes * 1.7
          return (
            <div key={name} className={note ? 'note' : ''}>
              <span>
                {name}
                {note && <StickyNote />}
              </span>
              <code>{password(i, rules, months)}</code>
            </div>
          )
        })}
      </div>
      <p className="sim-note">
        {months ? `After ${plural(months, 'month')}. ` : ''}A yellow card means that it’s on a note under
        the keyboard.
      </p>
      <Slide
        label="At least"
        value={rules.length}
        min={6}
        max={16}
        show={rules.length + ' characters'}
        set={(length) => change({ length })}
      />
      <Pick
        label="A new one"
        options={[
          [0, 'Only after a leak'],
          [90, 'Every 3 months'],
          [30, 'Every month'],
        ]}
        value={rules.expires}
        set={(expires) => change({ expires })}
      />
      <Row>
        <Toggle on={rules.signs} set={(signs) => change({ signs })}>
          Capital, digit and symbol
        </Toggle>
        <Toggle on={rules.block} set={(block) => change({ block })}>
          Refuse common ones
        </Toggle>
        <Toggle on={rules.manager} set={(manager) => change({ manager })}>
          A password manager for everyone
        </Toggle>
      </Row>
      <Row>
        <Do off={months > 11} run={() => wait(months + 3)}>
          Three months later
        </Do>
      </Row>
      <Stats
        items={[
          ['Guessed in a day', guessed + '%'],
          ['On a note', notes + '%'],
          ['Calls for help', calls + ' a month'],
        ]}
      />
    </>
  )
}

export function MomentsSim({ set }: { set: Sims['moments'] }) {
  const [mine, plan] = useState<number[]>(set.visit ?? visit),
    [at, pick] = useState(mine.length - 1)
  const spot = Math.min(at, mine.length - 1)
  const bars = (v: number[], y: number, name: string, edit: boolean) => (
    <g transform={`translate(0 ${y})`}>
      <text className="small" x="14" y="12">
        {name}
      </text>
      <path className="sim-axis" d="M14 96H300" />
      {v.map((p, i) => {
        const bar = (
          <>
            <rect x={18 + i * 34} y="16" width="30" height="80" fill="transparent" />
            <rect
              className="sim-dot"
              x={18 + i * 34}
              y={96 - p * 8}
              width="30"
              height={Math.max(2, p * 8)}
              rx="4"
              fill={
                edit && i === spot
                  ? '#ffcf4a'
                  : i === v.length - 1 || p === Math.max(...v)
                    ? '#ff8d75'
                    : '#cfd6e1'
              }
            />
          </>
        )
        return edit ? (
          <Hit key={i} label={'Minute ' + (i + 1)} on={i === spot} run={() => pick(i)}>
            {bar}
          </Hit>
        ) : (
          <g key={i}>{bar}</g>
        )
      })}
      <text className="small hc-soft" x="318" y="50">
        remembered
      </text>
      <text x="318" y="76" style={{ fontSize: 24 }}>
        {kept(v).toFixed(1)}
      </text>
    </g>
  )
  const change = (d: number) =>
    plan(mine.map((p, i) => (i === spot ? Math.max(0, Math.min(10, p + d)) : p)))
  return (
    <>
      <Goal
        now={{
          more: lived(mine) - lived(visit),
          better: +(kept(mine) <= kept(visit) - 2),
          peak: Math.max(...mine),
        }}
      />
      <Stage h={232} live label="Two visits to the dentist. The higher the bar, the worse the minute.">
        {bars(visit, 4, 'Visit 1 stops at the worst moment', false)}
        {bars(mine, 122, 'Visit 2 is yours', true)}
      </Stage>
      <p className="sim-note">
        Red bars are the worst minute and the last one. They make up the memory.
      </p>
      <Row>
        <Do off={mine[spot] > 9} run={() => change(1)}>
          Worse
        </Do>
        <Do off={mine[spot] < 1} run={() => change(-1)}>
          Milder
        </Do>
        <Do
          main
          off={mine.length > 7}
          run={() => {
            plan([...mine, Math.max(0, mine.at(-1)! - 2)])
            pick(mine.length)
          }}
        >
          Add a minute
        </Do>
        <Do off={mine.length < 3} run={() => plan(mine.slice(0, -1))}>
          Remove the last
        </Do>
      </Row>
      <Stats
        items={[
          ['Pain in visit 1', lived(visit)],
          ['Pain in visit 2', lived(mine)],
          [
            'Which one again?',
            kept(mine) < kept(visit) ? 'Visit 2' : kept(mine) > kept(visit) ? 'Visit 1' : 'Either',
          ],
        ]}
      />
    </>
  )
}

export function FifteenSim({ set }: { set: Sims['fifteen'] }) {
  const [board, show] = useState(set.board ?? false),
    [mine, take] = useState<number[]>([]),
    [theirs, give] = useState<number[]>([]),
    [played, count] = useState({ row: 0, board: 0 })
  const won = trio(mine),
    lost = trio(theirs),
    over = !!won || !!lost || mine.length + theirs.length > 8
  const go = (n: number) => {
    if (over || mine.includes(n) || theirs.includes(n)) return
    const next = [...mine, n],
      answer = trio(next) ? undefined : reply(theirs, next)
    take(next)
    const all = answer === undefined ? theirs : [...theirs, answer]
    give(all)
    if (trio(next) || trio(all) || next.length + all.length > 8)
      count(board ? { ...played, board: played.board + 1 } : { ...played, row: played.row + 1 })
  }
  const again = () => {
    take([])
    give([])
  }
  const cells = board ? square : range(9).map((i) => i + 1)
  const at = (i: number) =>
    board ? [140 + (i % 3) * 60, 36 + Math.floor(i / 3) * 60] : [32 + i * 42, 60]
  const line = won ?? lost
  return (
    <>
      <Goal now={{ row: played.row, board: played.board, won: +!!won }} />
      <Pick
        label="Look at the numbers"
        options={[
          ['a', 'In a row'],
          ['b', 'On a board'],
        ]}
        value={board ? 'b' : 'a'}
        set={(v) => {
          show(v === 'b')
          again()
        }}
      />
      <Stage h={board ? 192 : 100} live label="Nine numbers. Take three that add up to 15.">
        {cells.map((n, i) => {
          const [x, y] = at(i),
            who = mine.includes(n) ? 1 : theirs.includes(n) ? 2 : 0
          return (
            <Hit
              key={n}
              label={`Take ${n}`}
              off={over || !!who}
              run={() => go(n)}
              at={`translate(${x} ${y})`}
            >
              <rect
                className="sim-dot"
                x={board ? -28 : -19}
                y={board ? -28 : -24}
                width={board ? 56 : 38}
                height={board ? 56 : 48}
                rx="9"
                fill={who === 1 ? '#7fe5b4' : who ? '#ff8d75' : 'var(--bg)'}
              />
              {line?.includes(n) && (
                <rect
                  className="hc-trail"
                  x={board ? -28 : -19}
                  y={board ? -28 : -24}
                  width={board ? 56 : 38}
                  height={board ? 56 : 48}
                  rx="9"
                />
              )}
              <text className={who ? 'on' : ''} y="7" textAnchor="middle" style={{ fontSize: 20 }}>
                {n}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {won ? (
          <>
            You win: {won.join(' + ')} = <b>15</b>.
          </>
        ) : lost ? (
          <>
            The computer has {lost.join(' + ')} = <b>15</b>.
          </>
        ) : over ? (
          <>Nobody has 15. A draw.</>
        ) : mine.length ? (
          <>
            You have {mine.join(', ')}. The computer has {theirs.join(', ')}.
          </>
        ) : (
          <>Take turns with the computer. You start.</>
        )}
      </Say>
      <Row>
        <Do main={over} off={!mine.length} run={again}>
          New round
        </Do>
      </Row>
    </>
  )
}

export function ReminderSim({ set }: { set: Sims['reminder'] }) {
  const start: Reminder = { tied: false, repeats: 0, shows: false, proof: false, ...set.rules }
  const [rules, rule] = useState(start),
    [late, wait] = useState(set.late ?? false)
  const { days, missed, doubled, buzzes } = month(rules, late)
  const change = (r: Partial<Reminder>) => rule({ ...rules, ...r })
  return (
    <>
      <Goal now={{ missed, doubled, buzzes, late: +late }} />
      <Pick
        label="Look at"
        options={[
          ['a', 'The first month'],
          ['b', 'Month ten'],
        ]}
        value={late ? 'b' : 'a'}
        set={(v) => wait(v === 'b')}
      />
      <Stage h={142} label={`30 evenings: ${missed} missed, ${doubled} doubled`}>
        {days.map((d, i) => {
          const x = 20 + (i % 10) * 36,
            y = 4 + Math.floor(i / 10) * 46
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect className="hc-day" width="32" height="42" rx="6" />
              <text className="small hc-soft" x="16" y="13" textAnchor="middle">
                {i + 1}
              </text>
              {range(d.twice ? 2 : 1).map((k) => (
                <circle
                  key={k}
                  className="sim-dot still"
                  cx={d.twice ? 10 + k * 12 : 16}
                  cy="28"
                  r={d.twice ? 6 : 8}
                  fill={!d.taken ? 'none' : d.twice ? '#ff8d75' : '#7fe5b4'}
                  strokeDasharray={d.taken ? undefined : '3 3'}
                />
              ))}
            </g>
          )
        })}
      </Stage>
      <p className="sim-note">Green: taken. Empty: missed. Two red ones: taken twice by mistake.</p>
      <Pick
        label="Remind"
        options={[
          ['a', 'At 8 pm'],
          ['b', 'After brushing the teeth'],
        ]}
        value={rules.tied ? 'b' : 'a'}
        set={(v) => change({ tied: v === 'b' })}
      />
      <Row>
        <Count
          label="Ask again"
          value={rules.repeats}
          min={0}
          max={3}
          set={(repeats) => change({ repeats })}
        />
      </Row>
      <Row>
        <Toggle on={rules.shows} set={(shows) => change({ shows })}>
          Show whether today’s is taken
        </Toggle>
        <Toggle on={rules.proof} set={(proof) => change({ proof })}>
          The box counts, not a tap on “Done”
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Missed', missed],
          ['Taken twice', doubled],
          ['Buzzes a day', buzzes.toFixed(1)],
        ]}
      />
    </>
  )
}
