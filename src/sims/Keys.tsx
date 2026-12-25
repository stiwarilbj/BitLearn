import { useState } from 'react'
import { ArrowDown, ArrowUp, Repeat } from 'lucide-react'
import { Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Matrix, Picks } from './Rig'
import type { Sims } from './model'
import * as m from './keys'

// ——— Scramble it properly
const Mosaic = ({ shades, x, name }: { shades: number[]; x: number; name: string }) => (
  <g transform={`translate(${x} 4)`}>
    {shades.map((s, i) => (
      <rect
        key={i}
        x={(i % 16) * 11}
        y={Math.floor(i / 16) * 11}
        width={11.4}
        height={11.4}
        fill={`rgb(${s} ${Math.round(s * 0.9 + 18)} ${Math.min(255, s + 28)})`}
      />
    ))}
    <rect width={176} height={132} fill="none" stroke="#15171b" strokeWidth={2.4} rx={3} />
    <text className="rg-ink" x={88} y={150}>
      {name}
    </text>
  </g>
)
export function PenguinSim({ set: _ }: { set: Sims['penguin'] }) {
  const [pic, take] = useState<m.Picture>('key'),
    [how, choose] = useState<m.Scramble>('same'),
    [two, both] = useState(false),
    [start, from] = useState(1),
    one = m.scramble(pic, how, 1),
    other = m.scramble(pic === 'key' ? 'star' : 'key', how, start),
    seen = how === 'same' || (two && start === 1),
    left = two ? m.subtract(one, other) : one
  return (
    <>
      <Goal now={{ two: +two, seen: +seen }} />
      <Pick
        label="The picture"
        options={[
          ['key', 'Key'],
          ['star', 'Star'],
        ]}
        value={pic}
        set={take}
      />
      <Pick
        label="How is it scrambled?"
        options={[
          ['same', 'Each block for itself'],
          ['count', 'With a counter'],
        ]}
        value={how}
        set={choose}
      />
      <Stage
        h={162}
        label={
          seen
            ? 'You can still recognize the picture after scrambling.'
            : 'After scrambling, there’s nothing but noise.'
        }
      >
        <Mosaic x={12} shades={m.bits(pic).map((b) => (b ? 40 : 235))} name="Your picture" />
        <Mosaic x={212} shades={left} name={two ? 'Both, subtracted' : 'What a thief sees'} />
      </Stage>
      <Row>
        <Toggle on={two} set={both}>
          Send a second picture with the same key
        </Toggle>
      </Row>
      <Slide
        label="The second one starts counting at"
        value={start}
        set={from}
        min={1}
        max={9}
        off={!two || how === 'same'}
      />
      <Say>
        <b>
          {how === 'same'
            ? 'The same block always turns into the same shade. Nothing can be read, and you still know what it is.'
            : seen
              ? 'Both started counting at 1. If you subtract one from the other, the noise cancels out, and both pictures appear.'
              : two
                ? 'Different starts, different noise. Nothing cancels out.'
                : 'Each block gets a noise of its own. Now send a second picture.'}
        </b>
      </Say>
    </>
  )
}

// ——— A seal, not a box
export function SealedSim({ set: _ }: { set: Sims['sealed'] }) {
  const [boxed, box] = useState(true),
    [sealed, seal] = useState(false),
    [numbered, number] = useState(false),
    [digit, change] = useState(0),
    [twice, again] = useState(false),
    now = m.send({
      boxed,
      sealed,
      numbered,
      twice,
      edit: digit ? { at: 4, from: '0', to: String(digit) } : null,
    })
  const letters = (text: string, y: number, hot: boolean) =>
    [...text].map((c, i) => (
      <g key={i} transform={`translate(${12 + i * 25} ${y})`}>
        <rect
          width={24}
          height={27}
          rx={4}
          fill={hot && digit && i === 4 ? '#ffa593' : '#fff'}
          stroke="#15171b"
          strokeWidth={1.5}
        />
        <text
          className="rg-ink dark"
          x={12}
          y={18.5}
          style={{ fontFamily: 'ui-monospace, monospace', fontSize: 14 }}
        >
          {c}
        </text>
      </g>
    ))
  return (
    <>
      <Goal now={{ edited: +(digit > 0), twice: +twice, paid: now.paid, boxed: +boxed }} />
      <Row>
        <Toggle on={boxed} set={box}>
          Scramble it
        </Toggle>
        <Toggle on={sealed} set={seal}>
          Seal it
        </Toggle>
        <Toggle on={numbered} set={number}>
          Put a number inside
        </Toggle>
      </Row>
      <Stage h={180} label={`On the way: ${now.sent}. The bank reads: ${now.read}.`}>
        <text className="rg-ink soft start" x={12} y={14}>
          You write
        </text>
        {letters(m.plain, 20, false)}
        <text className="rg-ink soft start" x={12} y={66}>
          On the way{digit ? ', with one letter changed' : ''}
        </text>
        {letters(now.sent, 72, true)}
        <text className="rg-ink soft start" x={12} y={118}>
          The bank reads
        </text>
        {letters(now.read, 124, true)}
        {now.broken && <path d="M12 137.5H386" stroke="#e2532f" strokeWidth={5} />}
      </Stage>
      <Slide label="Kim changes the first digit into" value={digit} set={change} min={0} max={9} />
      <Row>
        <Toggle on={twice} set={again}>
          <Repeat size={15} aria-hidden="true" /> Kim sends it a second time
        </Toggle>
      </Row>
      <Stats
        items={[
          ['You wanted to pay', '$40'],
          ['The bank pays', '$' + n0(now.paid)],
        ]}
      />
      <Say>
        <b>
          {now.broken
            ? 'The seal doesn’t fit. The bank throws the message away, and pays nothing.'
            : now.again
              ? 'The bank has already seen this number. The second message goes into the trash.'
              : digit
                ? boxed
                  ? 'Kim never read the message. Knowing where the amount is was enough.'
                  : 'Everybody could read it, and everybody could change it.'
                : twice
                  ? 'Nothing was changed, and the seal is genuine. It’s just the same order, twice.'
                  : boxed
                    ? 'Nobody can read it on the way. Now be Kim, and change the first digit.'
                    : 'An open postcard.'}
        </b>
      </Say>
    </>
  )
}

// ——— Where do the keys live?
export function VaultSim({ set: _ }: { set: Sims['vault'] }) {
  const [home, choose] = useState<m.Home>('beside'),
    [each, wrap] = useState(false),
    [tb, grow] = useState(40),
    now = m.vault(home, each, tb)
  return (
    <>
      <Goal now={{ open: now.open, hours: now.hours, tb }} />
      <Pick
        label="Where is the key?"
        options={[
          ['beside', 'Next to the data'],
          ['settings', 'In the shop’s settings'],
          ['service', 'In a vault that never hands it out'],
        ]}
        value={home}
        set={choose}
      />
      <Pick
        label="What does it lock?"
        options={[
          ['all', 'All data'],
          ['small', 'A million small keys, one per customer'],
        ]}
        value={each ? 'small' : 'all'}
        set={(v) => wrap(v === 'small')}
      />
      <Slide label="Data" value={tb} set={grow} min={1} max={100} show={tb + ' TB'} />
      <Stage
        h={118}
        label={`The key is ${home === 'beside' ? 'next to the data' : home === 'settings' ? 'in the settings of the shop' : 'in a vault'}.`}
      >
        {(
          [
            ['Vault', 8, 'violet'],
            ['Shop', 146, 'cool'],
            ['Database', 284, 'warm'],
          ] as const
        ).map(([n, x, hue]) => (
          <g key={n}>
            <rect
              className={'rg-shape ' + (n === 'Vault' && home !== 'service' ? 'dim' : hue)}
              x={x}
              y={8}
              width={108}
              height={98}
              rx={12}
            />
            <text className="rg-ink dark" x={x + 54} y={28}>
              {n}
            </text>
          </g>
        ))}
        <g transform={`translate(${home === 'service' ? 62 : home === 'settings' ? 200 : 338} 56)`}>
          <circle r={9} cx={-10} fill="#ffcf4a" stroke="#15171b" strokeWidth={2.4} />
          <circle r={2.6} cx={-12} fill="#15171b" />
          <path d="M-1 0H18M12 0v7M18 0v6" stroke="#15171b" strokeWidth={3.4} strokeLinecap="round" />
        </g>
        {each &&
          range(8).map((i) => (
            <g key={i} transform={`translate(${298 + (i % 4) * 24} ${80 + Math.floor(i / 4) * 13})`}>
              <circle r={3.4} fill="#7fe5b4" stroke="#15171b" strokeWidth={1.3} />
              <path d="M4 0h8" stroke="#15171b" strokeWidth={1.8} />
            </g>
          ))}
      </Stage>
      <Bars
        label="If this is stolen, how much can be read?"
        rows={m.thefts.map((t, i) => ({
          name: t,
          part: now.reads[i],
          say: now.reads[i] >= 1 ? 'everything' : now.reads[i] ? 'what’s open right now' : 'nothing',
          hue:
            now.reads[i] >= 1 ? ('bad' as const) : now.reads[i] ? ('warm' as const) : ('good' as const),
        }))}
      />
      <Stats
        items={[
          [
            'Changing the key takes',
            now.hours < 1 ? Math.round(now.hours * 60) + ' minutes' : now.hours.toFixed(0) + ' hours',
          ],
        ]}
      />
      <Say>
        <b>
          {home === 'beside'
            ? 'Whoever takes the box also takes the key that’s taped to it.'
            : home === 'settings'
              ? 'The database alone is worthless now. The server still holds everything.'
              : 'The vault opens small keys when asked, and writes down each time. The big one never leaves it.'}
        </b>{' '}
        {each
          ? 'For a new big key, only the small ones have to be locked again.'
          : 'For a new key, everything has to be scrambled again.'}
      </Say>
    </>
  )
}

// ——— A password in the code
export function LeakedSim({ set: _ }: { set: Sims['leaked'] }) {
  const [on, set] = useState<m.Fix[]>([]),
    [minutes, wait] = useState(0),
    now = m.exposed(on, minutes),
    cut = on.includes('rewrite')
  return (
    <>
      <Goal now={{ works: +now.works, robot: +now.robot, minutes }} />
      <Slide
        label="Public for"
        value={minutes}
        set={wait}
        min={0}
        max={30}
        show={plural(minutes, 'minute')}
      />
      <Stage h={104} label="Six versions of the project. The key came in with the second one.">
        <path className="rg-axis" d="M34 40H372" />
        {[...m.saves, ...(on.includes('delete') ? ['Delete the key'] : [])].map((s, i) => {
          const has = i > 0 && i < 6 && !cut
          return (
            <g key={s} transform={`translate(${34 + i * 56} 40)`}>
              <circle className={'rg-shape ' + (has ? 'bad' : 'good')} r={12} />
              {has && (
                <path
                  d="M-6 0a2.6 2.6 0 1 0 .1 .1M-3 0H6M3 0v3.4"
                  stroke="#15171b"
                  strokeWidth={1.8}
                  fill="none"
                />
              )}
              <text className="rg-ink" y={i % 2 ? 34 : -20} style={{ fontSize: 10.5 }}>
                {s}
              </text>
            </g>
          )
        })}
      </Stage>
      <Picks label="What do you do?" items={m.fixes} on={on} flip={(k) => set(flip(on, k))} />
      <Grid
        label="Where can the key still be found?"
        head={['Place', '']}
        rows={now.places.map((p) => ({
          key: p.name,
          cells: [p.name, p.there ? 'yes' : 'no'],
          hue: p.there ? (now.works ? ('bad' as const) : ('dim' as const)) : ('good' as const),
        }))}
      />
      <Say>
        <b>
          {now.works
            ? now.robot
              ? 'A robot has it. Whatever you do with your files, it doesn’t reach the robot.'
              : 'It’s been public for a moment. Can you be sure that nobody saw it?'
            : 'The key is still written in four places, and it opens nothing.'}
        </b>{' '}
        {!now.works && !on.includes('rewrite') ? 'Tidying up can wait until tomorrow.' : ''}
      </Say>
    </>
  )
}

// ——— Parts from strangers
export function SupplySim({ set: _ }: { set: Sims['supply'] }) {
  const [mine, own] = useState(m.features.map(() => false)),
    [pin, fix] = useState(false),
    now = m.parts(mine),
    dots = Math.min(160, now.people)
  return (
    <>
      <Goal now={{ people: now.people, days: now.days, risky: now.risky, pin: +pin }} />
      <Matrix
        label="Take a finished part, or write it yourself?"
        rows={m.features.map((f) => f.name)}
        cols={['Yourself', 'Lines', 'People']}
        cell={(i, j) => {
          const f = m.features[i]
          return j === 0
            ? { on: mine[i], hue: f.tricky ? 'bad' : 'good', say: mine[i] ? 'yes' : 'no' }
            : {
                on: false,
                hue: 'dim',
                say: j === 1 ? n0(mine[i] ? f.own : f.lines) : mine[i] ? 'you' : n0(f.people),
              }
        }}
        tap={(i) => own(mine.map((x, k) => (k === i ? !x : x)))}
      />
      <Row>
        <Toggle on={pin} set={fix}>
          New versions only when you say so
        </Toggle>
      </Row>
      <Stage h={92} label={`${now.people} strangers can change your program`}>
        {range(dots).map((i) => (
          <circle
            key={i}
            cx={14 + (i % 40) * 9.6}
            cy={10 + Math.floor(i / 40) * 12}
            r={3.8}
            fill="#cbb5ff"
            stroke="#15171b"
            strokeWidth={1.1}
          />
        ))}
        <text className="rg-ink" x={200} y={78}>
          {n0(now.people)} strangers whose code runs in your shop
        </text>
      </Stage>
      <Stats
        items={[
          ['Lines from others', n0(now.lines)],
          ['Lines of yours', n0(2000 + now.write)],
          ['You write for', plural(now.days, 'day')],
        ]}
      />
      <Say>
        <b>
          {now.risky
            ? 'Encryption or a database driver of your own? People have spent years on finding the mistakes in those.'
            : now.people > 60
              ? 'If just one of them has a bad day, it’s your bad day, too.'
              : 'You’ve thrown out what you could have written in an afternoon, or didn’t need.'}
        </b>{' '}
        {pin
          ? 'And nothing changes overnight any more.'
          : 'And any of them can change your program tonight, while you’re asleep.'}
      </Say>
    </>
  )
}

// ——— Who built this?
export function FactorySim({ set: _ }: { set: Sims['factory'] }) {
  const [who, send] = useState(0),
    [on, set] = useState<m.Guard[]>([]),
    all = m.intruders.filter((_, i) => m.caught(i, on)).length,
    by = m.caught(who, on),
    at = m.intruders[who].at,
    stop = by === 'review' ? 0 : by === 'twice' ? 1 : by === 'sign' ? 3 : by ? 3 : 4,
    x = (i: number) => 52 + i * 98
  return (
    <>
      <Goal now={{ caught: all, used: on.length }} />
      <Pick
        label="Who’s coming today?"
        options={m.intruders.map((k, i) => [i, k.name] as const)}
        value={who}
        set={send}
      />
      <Stage
        h={104}
        label={
          by ? `Caught by: ${m.guards.find((g) => g.key === by)!.name}` : 'It arrives on your server.'
        }
      >
        <path className="rg-axis" d="M52 46H346" />
        {m.stations.map((s, i) => {
          const bad = i >= at && (i < stop || (i === stop && !by))
          return (
            <g key={s}>
              <rect
                className={'rg-shape ' + (bad ? 'bad' : i === stop && by ? 'good' : 'cool')}
                x={x(i) - 38}
                y={26}
                width={76}
                height={40}
                rx={9}
              />
              <text className="rg-ink dark" x={x(i)} y={51}>
                {s}
              </text>
            </g>
          )
        })}
        <text className="rg-ink" x={x(at)} y={84}>
          gets in here
        </text>
        {by && (
          <text className="rg-ink" x={x(stop)} y={stop === at ? 98 : 84}>
            caught here
          </text>
        )}
      </Stage>
      <Picks label="What does the factory do?" items={m.guards} on={on} flip={(k) => set(flip(on, k))} />
      <Say>
        <b>
          {by
            ? `Caught: ${m.guards.find((g) => g.key === by)!.name.toLowerCase()}.`
            : who === 2
              ? 'Your server takes whatever is in the store. This one looks fine.'
              : who === 0
                ? 'The code goes in under a familiar name, and nobody reads it.'
                : 'The code is clean. The finished file isn’t, and nobody compares the two.'}
        </b>{' '}
        {on.includes('virus') && !by
          ? 'The virus scanner knows nothing about it, because it was made just for you.'
          : `${all} of 4 are caught.`}
      </Say>
    </>
  )
}

// ——— Patch day
const sorts: { key: m.Sort; name: string; say: string }[] = [
  { key: 'score', name: 'How bad does it sound?', say: 'The official score, from 0 to 10.' },
  { key: 'used', name: 'Is anyone using it for attacks already?', say: 'There are public lists.' },
  { key: 'open', name: 'Can it be reached from the internet?', say: 'Or only from inside.' },
  { key: 'data', name: 'Is there important data behind it?', say: 'Orders, names, payments.' },
]
export function PatchdaySim({ set: _ }: { set: Sims['patchday'] }) {
  const [by, sort] = useState<m.Sort[]>(['score']),
    [room, make] = useState(10),
    now = m.today(by, room),
    first = new Set(now.list.map((w) => w.id))
  return (
    <>
      <Goal now={{ missed: m.attacked - now.hits, room }} />
      <Picks
        label="What goes to the top of the list?"
        items={sorts}
        on={by}
        flip={(k) => sort(flip(by, k))}
      />
      <Slide
        label="Time for"
        value={room}
        set={make}
        min={5}
        max={100}
        step={5}
        show={room + ' of 400'}
      />
      <Stage h={126} label={`${now.hits} of the ${m.attacked} dangerous ones are repaired today.`}>
        {m.warnings.map((w) => {
          const x = 10 + (w.id % 40) * 9.6,
            y = 8 + Math.floor(w.id / 40) * 11.6
          return (
            <rect
              key={w.id}
              x={x - 3.6}
              y={y - 3.6}
              width={7.4}
              height={7.4}
              rx={2}
              fill={w.hit ? '#e2532f' : first.has(w.id) ? '#7fe5b4' : '#c9ced8'}
              stroke={first.has(w.id) ? '#15171b' : 'none'}
              strokeWidth={1.8}
            />
          )
        })}
      </Stage>
      <p className="rg-keys">
        <mark className="command">attackers will come this way</mark>{' '}
        <mark className="data">repaired today, for nothing</mark> <mark className="note">later</mark>
      </p>
      <Say>
        <b>
          {now.hits} of the {m.attacked} that really matter are repaired today.
        </b>{' '}
        {by.includes('score') && by.length === 1
          ? 'The highest scores sound terrible. Most of them can’t be reached at all.'
          : now.hits === m.attacked
            ? 'Two honest questions, and the list got short.'
            : by.length > 2
              ? 'If everything’s important, nothing is.'
              : ''}
      </Say>
    </>
  )
}

// ——— A key on the internet
export function LeaknightSim({ set: _ }: { set: Sims['leaknight'] }) {
  const [order, set] = useState<m.Act[]>(['clean', 'tell', 'thief', 'revoke', 'fresh', 'log']),
    now = m.night(order)
  const move = (i: number, d: number) => {
    const next = [...order]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    set(next)
  }
  return (
    <>
      <Goal now={{ bill: now.bill, down: now.down, data: now.data }} />
      <Head>It’s 14:02. In which order?</Head>
      <ol className="rg-order">
        {order.map((k, i) => {
          const a = m.acts.find((x) => x.key === k)!
          return (
            <li key={k}>
              <span>
                <b>{a.name}</b>
                <small>
                  {a.say} {plural(a.takes, 'minute')}, done at {m.clock(now.rows[i].at)}.
                </small>
              </span>
              <button
                type="button"
                aria-label={`Earlier: ${a.name}`}
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                type="button"
                aria-label={`Later: ${a.name}`}
                disabled={i === order.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
            </li>
          )
        })}
      </ol>
      <Stats
        items={[
          ['The thief has your key for', plural(now.data, 'minute')],
          ['Your shop is down for', plural(now.down, 'minute')],
          ['The bill', '$' + n0(now.bill)],
        ]}
      />
      <Say>
        <b>
          {now.back
            ? 'You tidied up while the thief still had the key. Five minutes later, everything was there again.'
            : now.down
              ? 'The key is canceled, and your own shop doesn’t have a new one yet.'
              : now.data > 20
                ? 'You were busy with other things while the key still worked.'
                : 'First out with the thief, without locking yourself out. The rest can take its time.'}
        </b>
      </Say>
      <Row>
        <Reset run={() => set(['clean', 'tell', 'thief', 'revoke', 'fresh', 'log'])} />
      </Row>
    </>
  )
}
