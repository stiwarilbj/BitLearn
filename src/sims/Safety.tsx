import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CreditCard,
  Hash,
  Image,
  KeyRound,
  Play,
  Receipt,
} from 'lucide-react'
import { Chart } from './chart'
import { Do, Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import type { Sims } from './model'
import {
  bank,
  cheese,
  controls,
  cures,
  first,
  guards,
  modes,
  number,
  ready,
  remaining,
  risks,
  slips,
  stream,
  trap,
  visitors,
  walk,
  wards,
  type Bank,
  type Driver,
  type Night,
  type Pump,
} from './safety'
import './hci.css'

const swapIn = (list: number[], i: number, on: boolean) =>
  on ? [...list, i] : list.filter((k) => k !== i)

export function MishapsSim({ set }: { set: Sims['mishaps'] }) {
  const [on, turn] = useState<number[]>(set.on ?? [])
  const left = remaining(on),
    total = left.reduce((a, b) => a + b, 0)
  const color = { Slip: '#ffcf4a', Lapse: '#9fc3ff', Mistake: '#ff8d75' } as Record<string, string>
  return (
    <>
      <Goal now={{ total, cures: on.length }} />
      <Stage h={212} label={slips.map((s, i) => `${s.name}: ${left[i]} of ${s.n}`).join(', ')}>
        {slips.map((s, i) => (
          <g key={s.name} transform={`translate(0 ${6 + i * 52})`}>
            <text className="small" x="12" y="13">
              {s.kind}: {s.name}
            </text>
            {range(s.n).map((k) => (
              <circle
                key={k}
                className="sim-dot still"
                cx={20 + k * 16.5}
                cy="29"
                r="7"
                fill={k < left[i] ? color[s.kind] : 'none'}
                opacity={k < left[i] ? 1 : 0.28}
              />
            ))}
            <text x="388" y="35" textAnchor="end">
              {left[i]}
            </text>
          </g>
        ))}
      </Stage>
      <p className="sim-note">
        Mishaps per 1,000 mails. Empty circles are the ones that no longer happen.
      </p>
      <div className="hc-list">
        {cures.map((c, i) => (
          <Toggle key={c.name} on={on.includes(i)} set={(v) => turn(swapIn(on, i, v))}>
            {c.name}
          </Toggle>
        ))}
      </div>
      <Stats
        items={[
          ['Mishaps per 1,000 mails', total],
          ['Changes', on.length],
        ]}
      />
    </>
  )
}

const seat = [
  [200, 34],
  [338, 122],
  [200, 210],
  [62, 122],
]
export function ModesSim({ set }: { set: Sims['modes'] }) {
  const [wires, wire] = useState<number[][]>(set.wires ?? trap),
    [mode, go] = useState(0),
    [pick, choose] = useState(3),
    [named, name] = useState(set.named ?? false),
    [presses, count] = useState(0)
  const { home, dead, reach, exit } = walk(wires)
  const press = (b: number) => {
    go(wires[mode][b])
    count(presses + 1)
  }
  const line = (from: number, b: number) => {
    const to = wires[from][b],
      [x, y] = seat[from],
      color = b ? '#e4572e' : '#2f6fe4'
    if (to === from) {
      const side = [
        [-40, 40],
        [0, 0],
        [-40, 40],
        [0, 0],
      ][from]
      const up = from === 2 ? 1 : -1
      const [a, k] = from % 2 ? [b ? -20 : 20, from === 1 ? -1 : -1] : [side[b], up]
      return (
        <path
          key={b}
          className="hc-wire"
          style={{ stroke: color }}
          markerEnd={`url(#hc-tip-${b})`}
          d={`M${x + a - 7} ${y + 17 * k}C${x + a - 16} ${y + 44 * k} ${x + a + 16} ${y + 44 * k} ${x + a + 7} ${y + 20 * k}`}
        />
      )
    }
    const [tx, ty] = seat[to],
      d = Math.hypot(tx - x, ty - y),
      [ux, uy] = [(tx - x) / d, (ty - y) / d],
      bow = (b ? 34 : 14) * (d > 200 ? 1.4 : 1),
      cut = (vx: number, vy: number) =>
        Math.min(48 / Math.max(0.01, Math.abs(vx)), 21 / Math.max(0.01, Math.abs(vy)))
    const [mx, my] = [(x + tx) / 2 - uy * bow, (y + ty) / 2 + ux * bow]
    const s = Math.hypot(mx - x, my - y),
      e = Math.hypot(tx - mx, ty - my),
      a = cut((mx - x) / s, (my - y) / s),
      z = cut((tx - mx) / e, (ty - my) / e) + 5
    return (
      <path
        key={b}
        className="hc-wire"
        style={{ stroke: color }}
        markerEnd={`url(#hc-tip-${b})`}
        d={`M${x + ((mx - x) / s) * a} ${y + ((my - y) / s) * a}Q${mx} ${my} ${tx - ((tx - mx) / e) * z} ${ty - ((ty - my) / e) * z}`}
      />
    )
  }
  return (
    <>
      <Goal now={{ dead, reach, exit, presses }} />
      <div className="hc-watch" role="group" aria-label="The watch">
        <button onClick={() => press(0)}>A</button>
        <div aria-live="polite">
          <b>{['10:24', '7:00', '0:00', '10:24'][mode]}</b>
          <span>{named ? modes[mode] : mode === 3 ? '· ·' : '\u00a0'}</span>
        </div>
        <button onClick={() => press(1)}>B</button>
      </div>
      <Stage h={244} live label="The four modes of the watch and where each button leads">
        <defs>
          {['#2f6fe4', '#e4572e'].map((c, b) => (
            <marker
              key={b}
              id={`hc-tip-${b}`}
              viewBox="0 0 8 8"
              refX="5"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M0 0L8 4L0 8Z" fill={c} />
            </marker>
          ))}
        </defs>
        {wires.map((_, i) => range(2).map((b) => <g key={i + '-' + b}>{line(i, b)}</g>))}
        {modes.map((m, i) => (
          <Hit
            key={m}
            label={'Change ' + m}
            on={pick === i}
            run={() => choose(i)}
            at={`translate(${seat[i][0]} ${seat[i][1]})`}
          >
            <rect
              className="sim-dot"
              x="-46"
              y="-19"
              width="92"
              height="38"
              rx="10"
              fill={i === mode ? '#ffcf4a' : home[i] > 90 ? '#ff8d75' : 'var(--bg)'}
              strokeDasharray={pick === i ? '5 3' : undefined}
            />
            <text
              className={i === mode || home[i] > 90 ? 'on' : ''}
              y="5"
              textAnchor="middle"
              style={{ fontSize: 14 }}
            >
              {m}
            </text>
          </Hit>
        ))}
      </Stage>
      <p className="sim-note">
        Blue: button A. Orange: button B. Yellow: where the watch is now. Red: no way home.
      </p>
      {['A', 'B'].map((b, k) => (
        <Pick
          key={b}
          label={`In “${modes[pick]}”, ${b} leads to`}
          options={modes.map((m, i) => [i, m] as const)}
          value={wires[pick][k]}
          set={(to) => wire(wires.map((w, i) => (i === pick ? w.map((v, j) => (j === k ? to : v)) : w)))}
        />
      ))}
      <Row>
        <Toggle on={named} set={name}>
          Show the mode on the watch
        </Toggle>
        <Reset
          run={() => {
            wire(trap)
            go(0)
          }}
        />
      </Row>
      <Stats
        items={[
          ['Modes without a way home', dead],
          ['Most presses to get home', dead ? '∞' : Math.max(...home)],
          ['One button that always exits', exit ? 'Yes' : 'No'],
        ]}
      />
    </>
  )
}

export function LayersSim({ set }: { set: Sims['layers'] }) {
  const [night, plan] = useState<Night>({
      better: [0, 0, 0, 0],
      rested: false,
      extra: false,
      ...set.night,
    }),
    [bad, look] = useState(set.bad ?? false)
  const now = cheese(night),
    holes = bad ? now.bad : now.usual,
    names = night.extra ? [...guards, 'Fifth layer'] : guards,
    paths = stream(holes)
  const x = (i: number) => 92 + i * (262 / (names.length - 1))
  const through = paths.filter((p) => p < 0).length
  return (
    <>
      <Goal now={{ all: now.all, cost: now.cost }} />
      <Pick
        label="Look at"
        options={[
          ['a', 'A usual night'],
          ['b', 'A bad night'],
        ]}
        value={bad ? 'b' : 'a'}
        set={(v) => look(v === 'b')}
      />
      <Stage h={218} label={`60 dangers run into ${names.length} layers. ${through} get through.`}>
        {paths.map((p, i) => (
          <path
            key={i}
            className={'hc-danger' + (p < 0 ? ' hot' : '')}
            d={`M14 ${22 + i * 2.75}H${p < 0 ? 392 : x(p)}`}
          />
        ))}
        {names.map((n, i) => (
          <g key={n}>
            <rect className="sim-dot" x={x(i)} y="16" width="13" height="172" rx="4" fill="#ffcf4a" />
            {paths.map((p, k) =>
              p < 0 || p > i ? (
                <rect
                  key={k}
                  x={x(i) + 1.5}
                  y={20.8 + k * 2.75}
                  width="10"
                  height="2.6"
                  fill="var(--bg)"
                />
              ) : null,
            )}
            <text className="small" x={x(i) + 6} y={i % 2 ? 214 : 202} textAnchor="middle">
              {n}
            </text>
            <text className="small hc-soft" x={x(i) + 6} y="11" textAnchor="middle">
              {Math.round(holes[i] * 100)}%
            </text>
          </g>
        ))}
      </Stage>
      <p className="sim-note">The number above each layer: how often it lets something pass.</p>
      <Row>
        {guards.map((g, i) => (
          <Do
            key={g}
            off={night.better[i] > 1}
            run={() => plan({ ...night, better: night.better.map((b, k) => (k === i ? b + 1 : b)) })}
          >
            Better {g.toLowerCase()} (1)
          </Do>
        ))}
      </Row>
      <Row>
        <Toggle on={night.rested} set={(rested) => plan({ ...night, rested })}>
          No double shifts (2)
        </Toggle>
        <Toggle on={night.extra} set={(extra) => plan({ ...night, extra })}>
          A fifth layer (3)
        </Toggle>
        <Reset run={() => plan({ better: [0, 0, 0, 0], rested: false, extra: false })} />
      </Row>
      <Stats
        items={[
          ['Usual night', now.one.toFixed(0)],
          ['Bad night', now.other.toFixed(0)],
          ['Per 10,000 overall', now.all.toFixed(0)],
          ['Spent', now.cost],
        ]}
      />
      <Say>
        One night in ten is a bad one: everybody is tired, and all layers get more holes at the same
        time.
      </Say>
    </>
  )
}

export function DoseSim({ set }: { set: Sims['dose'] }) {
  const [p, protect] = useState<Pump>({
      arrows: false,
      block: false,
      limit: false,
      usual: false,
      ...set.pump,
    }),
    [text, type] = useState(''),
    [value, step] = useState(0),
    [note, say] = useState('Give 2.5 milliliters an hour.'),
    [given, give] = useState<number>()
  const { tens, secs } = wards(p),
    good = number(text) && !!+text
  const shown = p.arrows ? value.toFixed(1) : text || '0'
  const start = () => {
    // Without a check, the pump makes something out of anything. Many real ones did.
    const dose = p.arrows ? value : parseFloat(text.replace(/\.+/g, '.')) || 0
    if (p.block && !p.arrows && !good)
      return say(`“${text || '0'}” isn’t a dose. Please enter it again.`)
    if (p.limit && dose > 10) return say(`${dose} is above the limit of 10. Please check.`)
    give(dose)
    say(
      dose === 2.5
        ? 'Running at 2.5, just as ordered.'
        : `Running at ${dose}. Ordered were 2.5${dose >= 25 ? ', so that’s ten times too much' : ''}.`,
    )
    type('')
  }
  const change = (c: Partial<Pump>) => {
    protect({ ...p, ...c })
    type('')
    step(0)
    give(undefined)
    say('Give 2.5 milliliters an hour.')
  }
  const press = (k: string) => {
    if (given !== undefined) give(undefined)
    if (k === 'C') return type('')
    if (text.length < 6) type(text + k)
  }
  return (
    <>
      <Goal now={{ tens, secs, given: +(given === 2.5) }} />
      <div className="hc-pump" role="group" aria-label="The pump">
        <output className={p.block && !p.arrows && text && !good ? 'bad' : ''}>
          {given !== undefined ? given : shown}
          <small>mL/h</small>
        </output>
        {p.usual && <small>The usual dose is 1 to 4.</small>}
        {p.arrows ? (
          <div className="hc-pads up">
            {[1, 0.1, -1, -0.1].map((d) => (
              <button
                key={d}
                onClick={() => {
                  give(undefined)
                  step(Math.max(0, Math.min(99, Math.round((value + d) * 10) / 10)))
                }}
              >
                {d > 0 ? 'Up ' : 'Down '}
                {Math.abs(d)}
              </button>
            ))}
          </div>
        ) : (
          <div className="hc-pads">
            {[...'123456789C0.'].map((k) => (
              <button
                key={k}
                onClick={() => press(k)}
                aria-label={k === '.' ? 'Point' : k === 'C' ? 'Clear' : k}
              >
                {k}
              </button>
            ))}
          </div>
        )}
        <Do main run={start}>
          Start the pump
        </Do>
      </div>
      <Say>{note}</Say>
      <Row>
        <Toggle on={p.arrows} set={(arrows) => change({ arrows })}>
          Arrows instead of digits
        </Toggle>
        <Toggle on={p.block} set={(block) => change({ block })}>
          Refuse broken numbers
        </Toggle>
        <Toggle on={p.limit} set={(limit) => change({ limit })}>
          Stop above 10
        </Toggle>
        <Toggle on={p.usual} set={(usual) => change({ usual })}>
          Show the usual dose
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Ten times off, per 1,000 entries', tens.toFixed(1)],
          ['Time per entry', secs.toFixed(1) + ' s'],
        ]}
      />
    </>
  )
}

export function TakeoverSim({ set }: { set: Sims['takeover'] }) {
  const [d, change] = useState<Driver>({
      game: false,
      rare: 0,
      practice: false,
      says: false,
      ...set.driver,
    }),
    [warn, move] = useState(set.warn ?? 6)
  const { times, inTime } = ready(d, warn)
  const x = (s: number) => 16 + (s / 26) * 368
  // Drivers who react at about the same time stand on top of each other.
  const piles = new Map<number, number>()
  const slots = times.map((t) => {
    const slot = Math.round(x(t) / 7),
      n = piles.get(slot) ?? 0
    piles.set(slot, n + 1)
    return { slot, n, late: t > warn }
  })
  const tight = Math.min(6.4, 118 / Math.max(...piles.values()))
  const dots = slots.map(({ slot, n, late }) => ({ x: slot * 7, y: 148 - n * tight, late }))
  return (
    <>
      <Goal now={{ ready: inTime, warn, rare: d.rare, game: +d.game }} />
      <Stage
        h={236}
        label={`A warning ${warn} seconds before a broken-down truck. ${inTime} of 100 drivers take over in time.`}
      >
        <rect className="hc-road" x="0" y="182" width="400" height="38" rx="6" />
        <path d="M6 201H394" stroke="#fff" strokeWidth="2" strokeDasharray="14 12" />
        <rect className="sim-dot" x="10" y="191" width="32" height="18" rx="5" fill="#ffcf4a" />
        <rect
          className="sim-dot"
          x={Math.min(362, x(warn) + 8)}
          y="187"
          width="34"
          height="25"
          rx="3"
          fill="#ff8d75"
        />
        <path className="hc-mark" d={`M${x(warn)} 14V216`} />
        <text
          className="small halo"
          x={x(warn) + (warn > 19 ? -6 : 6)}
          y="20"
          textAnchor={warn > 19 ? 'end' : 'start'}
        >
          the truck
        </text>
        {dots.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill={p.late ? '#e4572e' : '#23a56f'} />
        ))}
        <path className="sim-axis" d="M14 154H390" />
        {[0, 5, 10, 15, 20, 25].map((s) => (
          <text key={s} className="small hc-soft" x={x(s)} y="169" textAnchor="middle">
            {s} s
          </text>
        ))}
      </Stage>
      <p className="sim-note">Each dot is a driver, at the moment when they’re really driving again.</p>
      <Slide
        label="Warning before the truck"
        value={warn}
        min={2}
        max={24}
        show={warn + ' s'}
        set={move}
      />
      <Pick
        label="Until then, the driver"
        options={[
          ['a', 'Watches the road'],
          ['b', 'Plays a game'],
        ]}
        value={d.game ? 'b' : 'a'}
        set={(v) => change({ ...d, game: v === 'b' })}
      />
      <Pick
        label="The car needs help"
        options={[
          [0, 'Every week'],
          [1, 'Every month'],
          [2, 'Once a year'],
        ]}
        value={d.rare}
        set={(rare) => change({ ...d, rare })}
      />
      <Row>
        <Toggle on={d.practice} set={(practice) => change({ ...d, practice })}>
          Drive yourself for ten minutes a day
        </Toggle>
        <Toggle on={d.says} set={(says) => change({ ...d, says })}>
          “Truck ahead” instead of a beep
        </Toggle>
      </Row>
      <Say>
        <b>{inTime} of 100</b> drivers make it in time. The slowest needs {times[99].toFixed(0)} seconds.
      </Say>
    </>
  )
}

const bankIcon = {
  card: CreditCard,
  pin: KeyRound,
  sum: Hash,
  money: Banknote,
  back: CreditCard,
  slip: Receipt,
}
export function CashpointSim({ set }: { set: Sims['cashpoint'] }) {
  const [order, sort] = useState<Bank[]>(set.order ?? first),
    [at, pick] = useState<Bank>('back')
  const { wrong, left, paper } = visitors(order),
    i = order.indexOf(at)
  const move = (by: number) => {
    const next = [...order]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    sort(next)
  }
  return (
    <>
      <Goal now={{ left: wrong ? 999 : left, paper: wrong ? 999 : paper, works: +!wrong }} />
      <div className="hc-steps" role="group" aria-label="Steps at the machine">
        {order.map((b, k) => {
          const Icon = bankIcon[b],
            gone = k > order.indexOf('money')
          return (
            <button
              key={b}
              aria-pressed={b === at}
              className={gone ? 'gone' : ''}
              onClick={() => pick(b)}
            >
              <i>{k + 1}</i>
              <Icon />
              {bank[b]}
            </button>
          )
        })}
      </div>
      <p className="sim-note">
        Dashed steps come after the money. In people’s heads, the visit is over by then.
      </p>
      <Row>
        <Do off={!i} run={() => move(-1)}>
          <ArrowLeft />
          {bank[at]} earlier
        </Do>
        <Do off={i === order.length - 1} run={() => move(1)}>
          {bank[at]} later
          <ArrowRight />
        </Do>
        <Reset run={() => sort(first)} />
      </Row>
      <Stage h={104} label={wrong || `${left} of 1,000 cards stay in the machine`}>
        {range(100).map((k) => (
          <rect
            key={k}
            x={20 + (k % 25) * 14.5}
            y={8 + Math.floor(k / 25) * 22}
            width="11"
            height="16"
            rx="2.5"
            fill={wrong ? '#cfd6e1' : k < Math.round(left / 10) ? '#e4572e' : '#7fe5b4'}
          />
        ))}
      </Stage>
      <Say>
        {wrong ? (
          <>This order doesn’t work. {wrong}</>
        ) : (
          <>
            Out of 1,000 customers, <b>{left}</b> leave without their card.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Cards left behind', wrong ? '–' : left],
          ['Receipts left behind', wrong ? '–' : paper],
        ]}
      />
    </>
  )
}

const photos = 8,
  odd = 6
export function HabitSim({ set }: { set: Sims['habit'] }) {
  const [calm, use] = useState(set.calm ?? false),
    [at, go] = useState(0),
    [asks, ask] = useState(false),
    [log, add] = useState<{ calm: boolean; at: number; ms: number; yes: boolean }[]>([]),
    [ends, end] = useState({ old: 0, calm: 0 }),
    since = useRef(0),
    yes = useRef<HTMLButtonElement>(null)
  const risky = at === odd
  useEffect(() => {
    if (asks && !calm) yes.current?.focus()
  }, [asks, calm])
  const next = () => {
    ask(false)
    if (at === photos - 1) end(calm ? { ...ends, calm: ends.calm + 1 } : { ...ends, old: ends.old + 1 })
    go(at + 1)
  }
  const open = () => {
    since.current = performance.now()
    // The kinder design only asks when there’s something to ask.
    if (calm && !risky) return next()
    ask(true)
  }
  const answer = (y: boolean) => {
    add([
      ...log.filter((l) => l.calm !== calm || l.at !== at),
      { calm, at, ms: performance.now() - since.current, yes: y },
    ])
    next()
  }
  const mine = log.filter((l) => l.calm === calm),
    trap = mine.find((l) => l.at === odd),
    over = at >= photos
  const usual = mine.filter((l) => l.at !== odd)
  return (
    <>
      <Goal now={ends} />
      <Pick
        label="The computer asks"
        options={[
          ['a', 'Before every photo'],
          ['b', 'Only when it’s risky'],
        ]}
        value={calm ? 'b' : 'a'}
        set={(v) => {
          use(v === 'b')
          go(0)
          ask(false)
        }}
      />
      <p className="hc-find">{over ? 'All eight are open.' : `Open all eight photos. ${at} done.`}</p>
      <div className="hc-desk">
        <div className="hc-photos">
          {range(photos).map((i) => (
            <button
              key={i}
              disabled={i !== at || asks}
              className={i < at ? 'open' : ''}
              onClick={open}
              aria-label={`Photo ${i + 1}`}
            >
              <Image />
            </button>
          ))}
        </div>
        {asks && (
          <div className={'hc-dialog' + (calm ? ' loud' : '')} role="dialog" aria-label="A question">
            {risky ? (
              calm ? (
                <>
                  <b>This one isn’t a photo.</b>
                  <p>It’s a program that wants to read all your messages.</p>
                </>
              ) : (
                <>
                  <b>Open this file?</b>
                  <p>It’s a program and will read all your messages.</p>
                </>
              )
            ) : (
              <>
                <b>Open this file?</b>
                <p>It comes from the internet. Files can be harmful.</p>
              </>
            )}
            <Row>
              <Do run={() => answer(false)}>{calm ? 'Delete it' : 'Cancel'}</Do>
              <button className="sim-do main" ref={yes} onClick={() => answer(true)}>
                {calm ? 'Run it anyway' : 'Open'}
              </button>
            </Row>
          </div>
        )}
      </div>
      {!!mine.length && (
        <Chart
          h={160}
          x={[0.4, photos + 0.6]}
          y={[0, 3]}
          xs={range(photos).map((i) => [i + 1, String(i + 1)])}
          ys={[0, 1, 2, 3].map((v) => [v, v + ' s'])}
          name="photo"
          side="time you took"
          label="Your time for each question"
          lines={[{ at: usual.map((l) => [l.at + 1, l.ms / 1000]), color: '#2f6fe4', thin: true }]}
          dots={mine.map((l) => ({
            x: l.at + 1,
            y: l.ms / 1000,
            fill: l.at === odd ? '#e4572e' : '#ffcf4a',
            r: 5,
          }))}
        />
      )}
      {over && trap && (
        <Say>
          Number 7 wasn’t a photo. It was a program that reads your messages. You{' '}
          {trap.yes ? 'opened' : 'stopped'} it after <b>{(trap.ms / 1000).toFixed(1)} seconds</b>.{' '}
          {calm
            ? 'It was the only question you had to answer.'
            : trap.yes
              ? 'The words were different. Did you see it?'
              : 'You read the seventh one, too.'}
        </Say>
      )}
      <Row>
        <Do
          off={!at}
          run={() => {
            go(0)
            ask(false)
          }}
        >
          <Play />
          Again
        </Do>
      </Row>
    </>
  )
}

export function PumpSim({ set }: { set: Sims['pump'] }) {
  const [on, turn] = useState<number[]>(set.on ?? [])
  const all = risks(on),
    worst = Math.max(...all.map((r) => r.risk))
  return (
    <>
      <Goal now={{ worst, controls: on.length }} />
      <div className="hc-risks" role="table" aria-label="Dangers of the pump">
        <div role="row">
          {['What could happen', 'Harm', 'Often', 'Unseen', 'Risk'].map((h) => (
            <span role="columnheader" key={h}>
              {h}
            </span>
          ))}
        </div>
        {all.map((r) => (
          <div role="row" key={r.name}>
            <span role="cell">{r.name}</span>
            <span role="cell">{r.bad}</span>
            <span role="cell">{r.often}</span>
            <span role="cell">{r.unseen}</span>
            <span role="cell" className={r.risk > 110 ? 'high' : ''}>
              <i style={{ width: Math.round(r.risk / 2.8) + '%' }} />
              <b>{r.risk}</b>
            </span>
          </div>
        ))}
      </div>
      <p className="sim-note">
        Each from 1 to 10, multiplied. The numbers are judgments, and teams argue about them.
      </p>
      <div className="hc-list">
        {controls.map((c, i) => (
          <Toggle key={c.name} on={on.includes(i)} set={(v) => turn(swapIn(on, i, v))}>
            {c.name}
          </Toggle>
        ))}
      </div>
      <Say>
        With {plural(on.length, 'change')}, the highest risk is <b>{worst}</b>:{' '}
        {all.find((r) => r.risk === worst)!.name.replace(/^./, (c) => c.toLowerCase())}.
      </Say>
    </>
  )
}
