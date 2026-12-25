import { useState } from 'react'
import { ArrowLeftRight, Dices } from 'lucide-react'
import { Do, Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Device, n0, Under } from './Gear'
import type { Sims } from './model'
import { reseed } from './goal'
import * as w from './wire'

// ——— High or low?
const greeting = w.bitsOf('Hi')
export function NoiseSim({ set }: { set: Sims['noise'] }) {
  const [swing, pull] = useState(set.swing ?? 2),
    [noise, shake] = useState(0.6),
    [line, put] = useState(set.line ?? 30),
    [seed, roll] = useState(11)
  const { volts, read, wrong, chance } = w.hear(greeting, swing, noise, line / 100, seed),
    [low, high] = [-2.2, 10],
    y = (v: number) => 16 + ((high - v) / (high - low)) * 150,
    x = (i: number) => 12 + i * 23.6
  const path = greeting.map((b, i) => `L${x(i)} ${y(b * swing)}H${x(i + 1)}`).join('')
  return (
    <>
      <Goal now={{ safe: -Math.log10(chance), swing, noise }} />
      <Stage h={206} label={`Sixteen bits as voltages. ${plural(wrong, 'bit')} read wrongly.`}>
        <path className="nw-grid" d={`M12 ${y(0)}H390`} />
        <path className="nw-wave" style={{ opacity: 0.35 }} d={'M' + path.slice(1)} />
        <path className="nw-rule" d={`M8 ${y((line / 100) * swing)}H394`} />
        {volts.map((v, i) => (
          <g key={i}>
            <circle
              className={read[i] === greeting[i] ? 'nw-dot' : 'nw-dot wrong'}
              cx={x(i + 0.5)}
              cy={y(Math.max(low, Math.min(high, v)))}
              r="6"
            />
            <text
              className={'nw-ink mono' + (read[i] === greeting[i] ? '' : ' wrong')}
              x={x(i + 0.5)}
              y="192"
            >
              {read[i]}
            </text>
          </g>
        ))}
      </Stage>
      <Say>
        “Hi” was sent, and <b>“{w.textOf(read)}”</b> arrives.{' '}
        {wrong
          ? `${plural(wrong, 'bit')} on the wrong side of the line.`
          : 'All bits are right this time.'}
      </Say>
      <Slide
        label="Volts for a one"
        value={swing}
        min={0.4}
        max={8}
        step={0.2}
        set={pull}
        show={swing.toFixed(1) + ' V'}
      />
      <Slide
        label="Where the line is"
        value={line}
        min={10}
        max={90}
        step={5}
        set={put}
        show={line + '%'}
      />
      <Slide
        label="Noise"
        value={noise}
        max={1.6}
        step={0.1}
        set={shake}
        show={noise.toFixed(1) + ' V'}
      />
      <Row>
        <Do main run={() => roll(reseed(seed))}>
          <Dices /> Send it again
        </Do>
      </Row>
      <Under>
        In the long run, a bit goes wrong <b>{w.odds(chance)}</b>
        {chance > 1e-12 && ' times'}.
      </Under>
    </>
  )
}

// ——— When do you look?
const words = { quiet: w.quiet, busy: w.busy }
export function DriftSim({ set }: { set: Sims['drift'] }) {
  const [off, turn] = useState(set.off ?? 5),
    [text, pick] = useState<keyof typeof words>('quiet'),
    [how, code] = useState<w.Line>('plain')
  const cells = w.encode(words[text], how),
    { looks, wrong, count, longest } = w.listen(cells, off),
    unit = 380 / cells.length
  const path = cells.map((c, i) => `L${10 + i * unit} ${c ? 34 : 104}H${10 + (i + 1) * unit}`).join('')
  return (
    <>
      <Goal now={{ wrong: count, off, extra: w.extra[how], quiet: +(text === 'quiet') }} />
      <Stage
        h={162}
        label={`The signal and the moments at which the receiver looks. ${count} are wrong.`}
      >
        {cells.map((_, i) => (
          <path key={i} className="nw-tick" d={`M${10 + i * unit} 22V116`} />
        ))}
        <path className="nw-wave" d={'M' + path.slice(1)} />
        {looks.map((t, i) => {
          const px = 10 + Math.min(cells.length, t) * unit
          return (
            <g key={i}>
              <path
                className="nw-grid"
                d={`M${px} ${cells[Math.min(cells.length - 1, Math.floor(t))] ? 34 : 104}V128`}
              />
              <circle
                className={wrong[i] ? 'nw-dot wrong' : 'nw-dot'}
                cx={px}
                cy="132"
                r={cells.length > 20 ? 4 : 6}
              />
            </g>
          )
        })}
        <text className="nw-ink soft" x="200" y="157">
          when the receiver looks
        </text>
        <text className="nw-ink soft" x="200" y="14">
          {cells.length} pieces for 16 bits
        </text>
      </Stage>
      <Say>
        {count ? (
          <>
            <b>{plural(count, 'look')} hit the wrong piece.</b> Nothing changed for {longest} pieces, so
            the receiver had nothing to set its clock by.
          </>
        ) : (
          <>
            <b>Every look hits its piece.</b> The longest time without a change is{' '}
            {plural(longest, 'piece')}.
          </>
        )}
      </Say>
      <Slide
        label="The receiver’s clock is slow by"
        value={off}
        max={10}
        step={0.5}
        set={turn}
        show={off + '%'}
      />
      <Pick
        label="Message"
        options={[
          ['quiet', 'A long silence'],
          ['busy', 'Many changes'],
        ]}
        value={text}
        set={pick}
      />
      <Pick
        label="On the wire"
        options={[
          ['plain', 'As it is'],
          ['both', 'A step in every bit'],
          ['four', 'Five bits for four'],
        ]}
        value={how}
        set={code}
      />
      <Under>
        This way needs <b>{w.extra[how] ? w.extra[how] + '% more' : 'no more'}</b> room on the wire than
        the message itself.
      </Under>
    </>
  )
}

// ——— Dots on a map
const schemes = w.dense.map((b) => [b, (2 ** b).toLocaleString('en-US')] as const)
export function StarsSim({ set }: { set: Sims['stars'] }) {
  const [far, walk] = useState(set.far ?? 5),
    [bits, pick] = useState<number>(2),
    [seen, note] = useState<Record<string, number>>({}),
    [seed, roll] = useState(5)
  const db = w.snrAt(far),
    now = w.carried(bits, db),
    top = Math.max(...w.dense.map((b) => w.carried(b, db).rate)),
    dots = w.stars(bits, db, bits > 6 ? 700 : 420, seed),
    side = 2 ** (bits / 2)
  const at = (v: number) => 200 + v * 78
  const tried: Record<string, number> = { ...seen, [bits]: now.rate }
  return (
    <>
      <Goal now={{ rate: now.rate, far, best: +(now.rate >= top && top > 1) }} />
      <Stage h={250} label={`Received signals around ${side * side} agreed places.`}>
        <g transform="translate(0 -75)">
          {range(side + 1).map((i) => {
            const g = Math.sqrt(3 / (2 * (side * side - 1))),
              e = at((2 * i - side) * g),
              [a, b] = [at(-side * g), at(side * g)]
            return <path key={i} className="nw-grid" d={`M${e} ${a}V${b}M${a} ${e}H${b}`} />
          })}
          {dots.map((d, i) => (
            <circle
              key={i}
              className={'nw-star ' + (d.ok ? 'ok' : 'off')}
              cx={at(d.x)}
              cy={at(d.y)}
              r={bits > 6 ? 1.8 : 2.6}
            />
          ))}
        </g>
      </Stage>
      <Say>
        {now.lost > 0.98 ? (
          <>
            <b>Hardly a packet survives.</b> The dots spill into the neighbors’ squares.
          </>
        ) : now.lost > 0.02 ? (
          <>{Math.round(now.lost * 100)}% of the packets are damaged and have to be sent again.</>
        ) : (
          <>
            <b>Each dot stays in its square.</b> One signal carries {bits} bits.
          </>
        )}
      </Say>
      <Slide
        label="Distance to the router"
        value={far}
        min={2}
        max={40}
        set={(n) => {
          walk(n)
          note({})
          roll(reseed(seed))
        }}
        show={far + ' m'}
      />
      <Pick
        label="Places on the map"
        options={schemes}
        value={bits}
        set={(b) => {
          note(tried)
          pick(b)
        }}
      />
      <div className="nw-tried">
        {schemes.map(([b, name]) => (
          <p key={b} className={b === bits ? 'now' : undefined}>
            <span>{name}</span>
            <i>{tried[b] !== undefined && <u style={{ width: Math.max(1, tried[b] / 2) + '%' }} />}</i>
            <b>{tried[b] === undefined ? '' : n0(tried[b]) + ' Mbit/s'}</b>
          </p>
        ))}
      </div>
    </>
  )
}

// ——— Where does it begin?
const samples = [
  ['0110010111001010', 'Ordinary'],
  ['0110111111011001', 'With a mark inside'],
  ['1111111111111111', 'All ones'],
] as const
export function FramingSim({ set }: { set: Sims['framing'] }) {
  const [bits, type] = useState<string>(set.bits ?? samples[0][0]),
    [on, turn] = useState(false)
  const clean = bits.replace(/[^01]/g, ''),
    { inside, parts, same } = w.frameUp(clean, on),
    found = w.markers(inside)
  // Color the marks, and the zeros that were pushed in
  const body: { b: string; kind: string }[] = []
  let ones = 0
  for (const b of inside) {
    const pushed = on && ones === 5
    body.push({ b, kind: pushed ? 'stuff' : '' })
    ones = pushed || b === '0' ? 0 : ones + 1
  }
  if (!on)
    for (let k = inside.indexOf(w.flag); k >= 0; k = inside.indexOf(w.flag, k + 8))
      for (let i = k; i < k + 8; i++) body[i].kind = 'bad'
  const cell = (c: { b: string; kind: string }, i: number) => (
    <span key={i} className={c.kind || undefined}>
      {c.b}
    </span>
  )
  const edge = [...w.flag].map((b) => ({ b, kind: 'mark' }))
  return (
    <>
      <Goal now={{ inside: w.markers(clean), pieces: parts.length, same: +same }} />
      <Pick label="Message" options={samples} value={bits as (typeof samples)[number][0]} set={type} />
      <div className="sim-field">
        <label>
          Or your own{' '}
          <input
            aria-label="Message in bits"
            value={bits}
            maxLength={28}
            inputMode="numeric"
            onChange={(e) => type(e.target.value)}
          />
        </label>
      </div>
      <p className="nw-cap">On the wire</p>
      <div className="nw-bits">{[...edge, ...body, ...edge].map(cell)}</div>
      <p className="nw-cap">
        The receiver finds {parts.length === 1 ? 'one message' : plural(parts.length, 'message')}
      </p>
      <div className="nw-pieces">
        {parts.map((p, i) => (
          <code key={i} className={same ? 'yes' : 'no'}>
            {p}
          </code>
        ))}
      </div>
      <Say>
        {same ? (
          on && inside !== clean ? (
            <>
              <b>The same message arrives.</b> The green zeros were pushed in after five ones. The
              receiver takes them out again.
            </>
          ) : (
            <>
              <b>The same message arrives.</b> No mark appears inside it.
            </>
          )
        ) : found ? (
          <>
            <b>The message was cut into pieces.</b> It contains the mark itself, so the receiver thinks
            it’s over.
          </>
        ) : (
          <>
            <b>Something else arrives.</b> The message and the mark run into each other.
          </>
        )}
      </Say>
      <Row>
        <Toggle on={on} set={turn}>
          Push in a zero after five ones
        </Toggle>
      </Row>
    </>
  )
}

// ——— Is it still the same?
const letters = [...'PAY9'].map((c) => c.charCodeAt(0))
const names = { parity: 'One bit: even or odd?', sum: 'Add up all bytes', crc: 'CRC, a remainder' }
export function CrcSim({ set: _ }: { set: Sims['crc'] }) {
  const [bytes, put] = useState(letters)
  const flips = bytes.reduce(
    (n, b, i) => n + [...(b ^ letters[i]).toString(2)].filter((c) => c === '1').length,
    0,
  )
  const seen = Object.fromEntries(
    Object.entries(w.checks).map(([k, f]) => [k, f(bytes) !== f(letters)]),
  ) as Record<keyof typeof w.checks, boolean>
  const show = (b: number) => (b > 32 && b < 127 ? String.fromCharCode(b) : '·')
  return (
    <>
      <Goal now={{ flips, parity: +seen.parity, sum: +seen.sum, crc: +seen.crc }} />
      <div className="nw-bytes">
        {bytes.map((b, i) => (
          <div key={i}>
            <b>{show(b)}</b>
            <div className="nw-bits">
              {range(8).map((k) => {
                const bit = 128 >> k,
                  on = !!(b & bit),
                  changed = !!((b ^ letters[i]) & bit)
                return (
                  <button
                    key={k}
                    className={changed ? 'bad' : on ? 'one' : undefined}
                    aria-label={`Letter ${i + 1}, bit ${k + 1}: ${+on}${changed ? ', changed' : ''}`}
                    onClick={() => put(bytes.map((x, j) => (j === i ? x ^ bit : x)))}
                  >
                    {+on}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <Row>
        <Do run={() => put([bytes[1], bytes[0], bytes[2], bytes[3]])}>
          <ArrowLeftRight /> Swap the first two letters
        </Do>
        <Reset run={() => put(letters)} off={!flips} />
      </Row>
      <div className="nw-verdicts">
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => (
          <div key={k} className={!flips ? '' : seen[k] ? 'yes' : 'no'}>
            <b>{names[k]}</b>
            <code>
              {w.checks[k](letters)} → {w.checks[k](bytes)}
            </code>
            <span>
              {!flips ? 'Nothing has changed yet' : seen[k] ? 'Notices the change' : 'Notices nothing'}
            </span>
          </div>
        ))}
      </div>
      <Say>
        {!flips ? (
          <>“PAY9” is on its way. Tap bits to damage it.</>
        ) : (
          <>
            {plural(flips, 'bit')} changed, and “{bytes.map(show).join('')}” arrives.{' '}
            {seen.sum && seen.crc && seen.parity
              ? 'All three notice.'
              : seen.crc
                ? seen.sum
                  ? 'Only the two stronger checks notice.'
                  : 'Only the CRC notices.'
                : 'Even the CRC is fooled, which takes a very special pattern.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— Repair without asking
// Where the seven bits stand in the three circles
const seats = [
  [200, 78],
  [154, 152],
  [246, 152],
  [200, 126],
  [118, 78],
  [282, 78],
  [200, 218],
] as const
const circles = [
  [160, 96, '#3f7de8'],
  [240, 96, '#e8a200'],
  [200, 168, '#1fa86c'],
] as const
export function HammingSim({ set: _ }: { set: Sims['hamming'] }) {
  const [data, write] = useState([1, 0, 1, 1]),
    [hit, damage] = useState<number[]>([])
  const sent = w.protect(data),
    got = sent.map((b, i) => (hit.includes(i) ? 1 - b : b)),
    { odd, guilty, fixed } = w.mend(got),
    right = fixed.slice(0, 4).join() === data.join()
  return (
    <>
      <Goal now={{ broken: hit.length, right: +right }} />
      <Stage h={272} live label="Seven bits in three overlapping circles.">
        {circles.map(([x, y, c], i) => (
          <circle
            key={i}
            className={'nw-circle' + (odd[i] ? ' bad' : '')}
            cx={x}
            cy={y}
            r="84"
            fill={c}
            stroke={c}
          />
        ))}
        {got.map((b, i) => (
          <Hit
            key={i}
            label={`${i < 4 ? 'Message bit' : 'Helper bit'} ${i < 4 ? i + 1 : i - 3}: ${b}${hit.includes(i) ? ', broken' : ''}`}
            on={hit.includes(i)}
            run={() => damage(hit.includes(i) ? hit.filter((k) => k !== i) : [...hit, i])}
            at={`translate(${seats[i][0]} ${seats[i][1]})`}
          >
            <circle
              className={'nw-bit' + (hit.includes(i) ? ' broken' : i < 4 ? '' : ' helper')}
              r="17"
            />
            {guilty === i && <circle className="nw-aim" r="23" />}
            <text className="nw-ink mono dark" y="5">
              {b}
            </text>
          </Hit>
        ))}
      </Stage>
      <Say>
        {!hit.length ? (
          <>In every circle, the number of ones is even. Tap a bit to break it.</>
        ) : guilty < 0 ? (
          <>
            <b>Every circle is even again,</b> so the receiver sees nothing wrong.{' '}
            {plural(hit.length, 'bit')} broke.
          </>
        ) : right ? (
          <>
            <b>
              {
                ['', 'One circle is', 'Two circles are', 'All three circles are'][
                  odd.filter(Boolean).length
                ]
              }{' '}
              odd.
            </b>{' '}
            Only one bit belongs to exactly {odd.filter(Boolean).length === 1 ? 'that one' : 'those'}, so
            the receiver flips it back.
          </>
        ) : (
          <>
            <b>The receiver repairs the wrong bit.</b> It counts on a single mistake, and there were{' '}
            {hit.length}.
          </>
        )}
      </Say>
      <Stats
        items={[
          ['Sent', <code key="s">{data.join('')}</code>],
          ['Arrived', <code key="a">{got.slice(0, 4).join('')}</code>],
          ['After the repair', <code key="r">{fixed.slice(0, 4).join('')}</code>],
        ]}
      />
      <Row>
        <Do
          run={() => {
            const n = (parseInt(data.join(''), 2) * 5 + 3) % 16
            write([...n.toString(2).padStart(4, '0')].map(Number))
            damage([])
          }}
        >
          <Dices /> Another message
        </Do>
        <Reset run={() => damage([])} off={!hit.length} name="Undo the damage" />
      </Row>
    </>
  )
}

// ——— How far can it go?
const kinds = (Object.keys(w.media) as w.Medium[]).map((k) => [k, w.media[k].name] as const)
const spots = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 40, 60, 80, 100, 120, 160]
export function BudgetSim({ set }: { set: Sims['budget'] }) {
  const [kind, pick] = useState<w.Medium>(set.kind ?? 'copper'),
    [step, go] = useState(1),
    [amps, add] = useState(0)
  const km = spots[step],
    fiber = kind === 'near' || kind === 'far',
    m = w.media[kind],
    { level, margin, left, loss } = w.budget(kind, km, 2, fiber ? amps : 0),
    [top, low] = [m.send + 4, m.need - 14],
    x = (k: number) => 40 + (k / km) * 330,
    y = (v: number) => 14 + ((top - Math.max(low, v)) / (top - low)) * 150
  const line = range(121).map((i) => `${x((km * i) / 120)} ${y(level((km * i) / 120))}`)
  const say = km < 1 ? km * 1000 + ' m' : km + ' km'
  return (
    <>
      <Goal now={{ margin, km, amps: fiber ? amps : 0, fiber: +fiber }} />
      <Stage
        h={206}
        label={`The signal gets weaker with distance. ${n0(margin)} decibels are left over.`}
      >
        <path className="nw-rule" d={`M40 ${y(m.need)}H374`} />
        <text className="nw-ink left soft" x="44" y={y(m.need) + 16}>
          the least a receiver needs
        </text>
        <path className={'nw-level' + (margin < 0 ? ' bad' : '')} d={'M' + line.join('L')} />
        <circle className={margin < 0 ? 'nw-dot wrong' : 'nw-dot'} cx={x(km)} cy={y(left)} r="7" />
        <path className="nw-grid" d="M40 10V172H376" fill="none" />
        <text className="nw-ink left" x="40" y="192">
          sender
        </text>
        <text className="nw-ink right" x="376" y="192">
          {say}
        </text>
      </Stage>
      <Say>
        {margin < 0 ? (
          <>
            <b>Too weak.</b> The receiver would need {n0(-margin)} dB more.
          </>
        ) : (
          <>
            <b>{margin.toFixed(1)} dB to spare.</b>{' '}
            {margin < 3
              ? 'A dirty plug or a new bend could be enough to break it.'
              : 'Dust and aging won’t hurt it right away.'}
          </>
        )}
      </Say>
      <Pick label="Medium" options={kinds} value={kind} set={pick} />
      <Slide label="Distance" value={step} max={spots.length - 1} set={go} show={say} />
      {fiber && <Slide label="Amplifiers on the way" value={amps} max={3} set={add} />}
      <Under>
        On this way, <b>{loss > 200 ? 'practically everything' : n0(loss) + ' dB'}</b> get lost.
        {loss <= 200 && loss >= 3 && (
          <>
            {' '}
            That leaves 1 part in{' '}
            {n0(10 ** (loss / 10)) === '0'
              ? 1
              : (+(10 ** (loss / 10)).toPrecision(2)).toLocaleString('en-US')}
            .
          </>
        )}
      </Under>
    </>
  )
}

// ——— A link across the valley
const choices = (Object.keys(w.bands) as w.Band[]).map((k) => [k, w.bands[k].name] as const)
export function ValleySim({ set: _ }: { set: Sims['valley'] }) {
  const [band, pick] = useState<w.Band>('sixty'),
    [dish, size] = useState(30),
    [mast, raise] = useState(6),
    [rain, pour] = useState(0)
  const { rate, cost, clear, need } = w.link(band, dish, mast, rain),
    air = band === 'five' || band === 'sixty',
    ground = 168,
    up = (m: number) => ground - m * 7
  const thick = band === 'five' ? 5.1 * 7 * 0.6 : 1.6 * 7 * 0.6
  return (
    <>
      <Goal now={{ rate, cost, rain }} />
      <Stage
        h={206}
        label={`A farm and a school, two kilometers apart. The link carries ${n0(rate)} megabits per second.`}
      >
        <rect className="nw-ground" x="0" y={ground} width="400" height="40" />
        {[172, 192, 214, 232].map((x, i) => (
          <g key={x} className="nw-tree">
            <path d={`M${x} ${up(8) + (i % 2) * 8}L${x + 15} ${ground}H${x - 15}Z`} />
          </g>
        ))}
        {air && (
          <>
            <ellipse className="nw-beam" cx="200" cy={up(mast)} rx="146" ry={thick} />
            {[54, 346].map((x) => (
              <path key={x} className="nw-mast" d={`M${x} ${ground}V${up(mast) - 6}`} />
            ))}
            {[54, 346].map((x) => (
              <circle key={x} className="nw-dish" cx={x} cy={up(mast)} r={4 + dish / 9} />
            ))}
          </>
        )}
        {band === 'fiber' && <path className="nw-level" d={`M30 ${ground + 22}H370`} />}
        {range(Math.round(rain / 2)).map((i) => (
          <path key={i} className="nw-rain" d={`M${(i * 83) % 400} ${(i * 47) % 150}l-4 13`} />
        ))}
        <Device at={[22, ground - 16]} kind="home" r={16} />
        <Device at={[378, ground - 16]} kind="office" r={16} />
        <text className="nw-ink dark" x="34" y={ground + 30}>
          Farm
        </text>
        <text className="nw-ink dark" x="366" y={ground + 30}>
          School
        </text>
      </Stage>
      <Say>
        {rate < 1 ? (
          <>
            <b>Nothing gets through.</b>{' '}
            {air && clear < 0.6 ? 'The trees stand in the beam.' : 'The rain swallows the signal.'}
          </>
        ) : (
          <>
            <b>{rate >= 1000 ? rate / 1000 + ' Gbit/s' : n0(rate) + ' Mbit/s'}</b> for ${n0(cost)}.{' '}
            {air && clear < 1
              ? `The beam is thicker than a line and brushes the trees. It’s free from ${need.toFixed(0)} meters on.`
              : band === 'fiber'
                ? 'Digging costs far more than the glass.'
                : band === 'mobile'
                  ? 'Cheap, and shared with everybody around the tower.'
                  : 'The way above the trees is free.'}
          </>
        )}
      </Say>
      <Pick label="Link" options={choices} value={band} set={pick} />
      {air && (
        <>
          <Slide
            label="Height of the masts"
            value={mast}
            min={4}
            max={18}
            set={raise}
            show={mast + ' m'}
          />
          <Slide
            label="Size of the dishes"
            value={dish}
            min={20}
            max={90}
            step={10}
            set={size}
            show={dish + ' cm'}
          />
        </>
      )}
      <Slide
        label="Rain"
        value={rain}
        max={100}
        step={5}
        set={pour}
        show={rain ? rain + ' mm an hour' : 'none'}
      />
    </>
  )
}
