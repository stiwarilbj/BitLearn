import { useState } from 'react'
import { PlugZap } from 'lucide-react'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Head, Log, Matrix, Mono, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './threats'

const dollars = (n: number) => (n >= 1e9 ? 'more than there is' : '$' + n0(n))

// ——— What’s worth stealing?
export function BurglarSim({ set: _ }: { set: Sims['burglar'] }) {
  const [on, set] = useState<m.Lock[]>([]),
    [loot, worth] = useState(8000),
    now = m.burgle(on, loot)
  return (
    <>
      <Goal now={{ loot, comes: +now.comes, spent: now.spent }} />
      <Slide
        label="What the data is worth"
        value={loot}
        set={worth}
        min={1000}
        max={20000}
        step={500}
        show={'$' + n0(loot)}
      />
      <Bars
        label="What each way in costs the burglar"
        rows={m.ways.map((w, i) => ({
          name: w.name,
          part: Math.min(1, Math.log10(now.costs[i] / 8) / 4),
          say: dollars(now.costs[i]),
          hue: i === now.best ? (now.comes ? ('bad' as const) : ('warm' as const)) : ('dim' as const),
          limit: Math.log10(loot / 8) / 4,
        }))}
      />
      <Picks
        label="What do you do about it?"
        items={m.locks.map((l) => ({ key: l.key, name: l.name, cost: '$' + l.price }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Say>
        <b>
          {now.comes
            ? `The burglar takes the cheapest way: “${m.ways[now.best].name.toLowerCase()}”, for ${dollars(now.cheapest)}.`
            : `The cheapest way costs ${dollars(now.cheapest)}. That’s not worth it.`}
        </b>{' '}
        {on.includes('longer')
          ? 'Stronger encryption changed nothing. Nobody was going to come that way.'
          : now.comes
            ? 'The other bars don’t matter at all.'
            : `You’ve spent $${n0(now.spent)}.`}
      </Say>
    </>
  )
}

// ——— Every door you open
const next: Record<m.Open, m.Open> = { all: 'inside', inside: 'shut', shut: 'all' }
const said: Record<m.Open, string> = { all: 'open to all', inside: 'inside only', shut: 'closed' }
export function OpeningsSim({ set: _ }: { set: Sims['openings'] }) {
  const [state, set] = useState<m.Open[]>(m.doors.map(() => 'all')),
    now = m.walkRound(state)
  return (
    <>
      <Goal now={{ year: now.year, broken: now.broken.length }} />
      <Stage h={196} label={`${now.open} of 8 doors are open to the whole internet.`}>
        <rect className="rg-shape dim" x={6} y={6} width={388} height={184} rx={10} />
        {m.doors.map((d, i) => {
          const x = 20 + (i % 4) * 92,
            y = 14 + Math.floor(i / 4) * 88,
            s = state[i]
          return (
            <g key={d.name}>
              <rect
                x={x + 18}
                y={y + 4}
                width={46}
                height={58}
                rx={4}
                fill={s === 'shut' ? '#8a6b45' : '#15171b'}
                stroke="#15171b"
                strokeWidth={2.4}
              />
              {s === 'all' && (
                <path
                  className="rg-shape warm"
                  d={`M${x + 18} ${y + 4}l-15 8v58l15 -8z`}
                  strokeWidth={1.8}
                />
              )}
              {s === 'inside' &&
                range(4).map((k) => (
                  <path key={k} d={`M${x + 26 + k * 10} ${y + 5}v56`} stroke="#9fc3ff" strokeWidth={3} />
                ))}
              {s === 'shut' && (
                <circle cx={x + 56} cy={y + 34} r={3.4} fill="#ffcf4a" stroke="#15171b" />
              )}
              <text className="rg-ink dark" x={x + 41} y={y + 78} style={{ fontSize: 11.5 }}>
                {d.name
                  .replace('Old partner interface', 'Partner v1')
                  .replace('Partner interface', 'Partner v2')}
              </text>
            </g>
          )
        })}
      </Stage>
      <Head>Tap a door: open, inside only, closed</Head>
      <Row>
        {m.doors.map((d, i) => (
          <Do key={d.name} run={() => set(state.map((s, k) => (k === i ? next[s] : s)))}>
            {d.name}: {said[state[i]]}
          </Do>
        ))}
      </Row>
      <Log
        label="What you know about them"
        items={m.doors
          .filter((_, i) => state[i] === 'all')
          .map((d) => ({
            at: d.name,
            say: `${d.say} ${d.risk} in 100 such doors are broken into within a year.`,
            hue: d.needs === 'all' ? ('good' as const) : ('bad' as const),
          }))}
      />
      <Say>
        <b>Within a year, somebody gets in with a chance of {n0(now.year)}%.</b>{' '}
        {now.broken.length
          ? `But now somebody can’t work: ${now.broken.join(', ').toLowerCase()}.`
          : now.open > 2
            ? 'Which of them does anybody out there really need?'
            : 'And nobody misses anything.'}
      </Say>
    </>
  )
}

// ——— Where trust ends
const checks = [
  { key: 'price', name: 'Look up the price yourself', say: 'Ignore the one in the message.' },
  { key: 'amount', name: 'Allow only 1 to 8 tickets', say: 'Whole numbers, please.' },
  { key: 'code', name: 'Accept each code only once', say: 'And cross it out.' },
] as const
export function BorderSim({ set: _ }: { set: Sims['border'] }) {
  const [hand, write] = useState(false),
    [amount, take] = useState(2),
    [price, ask] = useState(m.price),
    [code, use] = useState(false),
    [on, set] = useState<m.Check[]>([])
  const q = { amount, price, code: code ? 'HALF' : '', used: true },
    now = m.order(q, on, hand),
    sent = { amount: hand ? amount : Math.max(1, Math.min(8, amount)), price: hand ? price : m.price }
  return (
    <>
      <Goal now={{ hand: +hand, amount, price, wrong: +now.wrong, code: +code }} />
      <Row>
        <Toggle on={hand} set={write}>
          Skip the form and write the message by hand
        </Toggle>
      </Row>
      <Slide label="Tickets" value={amount} set={take} min={hand ? -5 : 1} max={hand ? 20 : 8} />
      <Slide
        label="Price in the message"
        value={price}
        set={ask}
        min={1}
        max={40}
        show={'$' + (hand ? price : m.price)}
        off={!hand}
      />
      <Row>
        <Toggle on={code} set={use}>
          Use the code HALF, for the second time
        </Toggle>
      </Row>
      <Mono hue={hand ? 'bad' : undefined}>
        {'{ "show": "Hamlet", "tickets": '}
        <mark className={sent.amount < 1 || sent.amount > 8 ? 'bad' : ''}>{sent.amount}</mark>
        {', "price": '}
        <mark className={sent.price !== m.price ? 'bad' : ''}>{sent.price}</mark>
        {code ? ', "code": "HALF" }' : ' }'}
      </Mono>
      <Picks label="What does the server check?" items={checks} on={on} flip={(k) => set(flip(on, k))} />
      <Stats
        items={[
          ['The server says', now.ok ? 'accepted' : 'refused'],
          ['Charged', now.ok ? (now.total < 0 ? '−$' : '$') + Math.abs(now.total) : 'nothing'],
        ]}
      />
      <Say>
        <b>{now.say}</b>{' '}
        {now.wrong
          ? 'The form would never have sent this. But nobody has to use the form.'
          : hand
            ? 'The message can say what it likes. The server uses what it knows itself.'
            : ''}
      </Say>
    </>
  )
}

// ——— As little as possible
export function KeyringSim({ set: _ }: { set: Sims['keyring'] }) {
  const [keys, set] = useState(m.everything()),
    [days, look] = useState(30),
    [who, drop] = useState(4),
    now = m.lose(keys, who)
  return (
    <>
      <Goal now={{ mean: now.mean, blocked: now.blocked.length }} />
      <Matrix
        label="Who has a key to which room"
        rows={m.people}
        cols={m.rooms}
        cell={(i, j) => ({
          on: keys[i][j],
          hue: i === who ? 'bad' : 'cool',
          say:
            m.lastUse[i][j] === 999 ? 'never' : m.lastUse[i][j] === 0 ? 'today' : m.lastUse[i][j] + ' d',
        })}
        tap={(i, j) => set(keys.map((r, k) => (k === i ? r.map((x, l) => (l === j ? !x : x)) : r)))}
      />
      <Slide
        label="Used within the last"
        value={days}
        set={look}
        min={10}
        max={400}
        step={10}
        show={days + ' days'}
      />
      <Row>
        <Do run={() => set(m.sweep(days))} main>
          Take away all other keys
        </Do>
        <Reset run={() => set(m.everything())} />
      </Row>
      <Pick
        label="Who loses their keys?"
        options={m.people.map((p, i) => [i, p] as const)}
        value={who}
        set={drop}
      />
      <Stats
        items={[
          ['Rooms the thief can enter', `${now.lost} of 6`],
          ['On average', now.mean.toFixed(1)],
        ]}
      />
      <Say>
        <b>
          {m.people[who]} loses the keys, and {plural(now.lost, 'room')}{' '}
          {now.lost === 1 ? 'stands' : 'stand'} open.
        </b>{' '}
        {now.blocked.length
          ? `But somebody will stand in front of a locked door someday: ${now.blocked.join(', ')}.`
          : 'Nobody is missing a key that they need.'}{' '}
        The numbers show when each key was last used.
      </Say>
    </>
  )
}

// ——— Walls behind walls
export function MoatSim({ set: _ }: { set: Sims['moat'] }) {
  const [on, set] = useState<m.Wall[]>(['door']),
    [same, share] = useState(true),
    now = m.siege(on, same),
    x = (i: number) => 92 + i * (270 / Math.max(3, now.use.length)),
    h = 160 / m.rays
  return (
    <>
      <Goal now={{ through: now.through, walls: on.length }} />
      <Stage
        h={194}
        label={`${now.use.length} walls. Of 1,000 attempts, ${now.through.toFixed(1)} get through.`}
      >
        {now.ends.map((e, r) => {
          const open = e === now.use.length
          return (
            <path
              key={r}
              d={`M8 ${10 + r * h + h / 2}H${open ? 392 : x(e)}`}
              stroke={open ? '#e4572e' : '#8a93a3'}
              strokeWidth={open ? 2.6 : 1.3}
            />
          )
        })}
        {now.use.map((w, i) => (
          <g key={w.key}>
            {range(m.rays).map(
              (r) =>
                !m.hole(w.i, r, same) && (
                  <rect
                    key={r}
                    x={x(i)}
                    y={10 + r * h}
                    width={16}
                    height={h + 0.4}
                    fill={['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ffa593', '#cbb5ff'][w.i]}
                  />
                ),
            )}
            <rect
              x={x(i)}
              y={10}
              width={16}
              height={160}
              fill="none"
              stroke="#15171b"
              strokeWidth={1.8}
              rx={3}
            />
            <text className="rg-ink" x={x(i) + 8} y={188} style={{ fontSize: 11.5 }}>
              {w.name}
            </text>
          </g>
        ))}
      </Stage>
      <Picks
        label="Which walls do you build?"
        items={m.walls.map((w) => ({ key: w.key, name: w.name, cost: `stops ${n0(w.stops * 100)}%` }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Row>
        <Toggle on={same} set={share}>
          All of them hang on the same admin password
        </Toggle>
      </Row>
      <Say>
        <b>
          Of 1,000 attempts, {now.through < 10 ? now.through.toFixed(1) : n0(now.through)} get through.
        </b>{' '}
        {same && now.use.length > 1
          ? 'The holes are all in the same place. It’s one wall, painted several times.'
          : now.use.length > 1
            ? 'Each wall is full of holes. They’re just not in the same places.'
            : 'One wall, and every hole goes all the way.'}
      </Say>
    </>
  )
}

// ——— Which way does it fall?
export function FailsafeSim({ set: _ }: { set: Sims['failsafe'] }) {
  const [open, set] = useState<m.Thing[]>(['exit', 'vault', 'signin', 'words']),
    [limit, allow] = useState(600),
    [cut, pull] = useState(false)
  const now = m.unchecked(limit),
    danger = m.things.reduce((n, t) => n + (open.includes(t.key) ? t.open.danger : t.shut.danger), 0),
    curve = range(61).map((i) => m.unchecked(i * 10).cost)
  return (
    <>
      <Goal now={{ danger, cost: now.cost, cut: +cut }} />
      <Picks
        label="If the power goes out, which ones stay open?"
        items={m.things.map((t) => {
          const o = open.includes(t.key)
          return {
            key: t.key,
            name: t.name,
            say: cut ? (o ? t.open.say : t.shut.say) : o ? 'Falls open' : 'Falls shut',
            cost: cut ? ((o ? t.open : t.shut).danger ? 'bad' : 'fine') : '',
          }
        })}
        on={open}
        flip={(k) => set(flip(open, k))}
      />
      <Slide
        label="Orders without a fraud check"
        value={limit}
        set={allow}
        min={0}
        max={600}
        step={10}
        show={limit ? 'up to $' + limit : 'none'}
      />
      <Row>
        <Do run={() => pull(!cut)} main>
          <PlugZap />
          {cut ? 'Turn it on again' : 'Pull the plug for an hour'}
        </Do>
      </Row>
      <Plot
        label={`What the hour costs, depending on the limit. Now it is ${n0(now.cost)} dollars.`}
        rows={[{ name: 'Fraud and lost sales', hue: 'violet', at: curve }]}
        top={11000}
        now={limit / 600}
        unit="Dollars for one hour without the check"
        from="nobody gets through"
        to="$600"
        h={140}
      />
      <Stats
        items={[
          ['Fraud', '$' + n0(now.fraud)],
          ['Profit lost', '$' + n0(now.lost)],
          ['Together', '$' + n0(now.cost)],
        ]}
      />
      <Say>
        {!cut ? (
          'Decide first, then pull the plug. On the real day, nobody has time to think about it.'
        ) : danger ? (
          <b>That went badly in {danger === 1 ? 'one place' : danger + ' places'}. Look at the list.</b>
        ) : (
          <>
            <b>Everybody’s safe, and so is the money.</b> For the orders, neither open nor shut is best,
            but something in between.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Six ways to go wrong
export function StrideSim({ set: _ }: { set: Sims['stride'] }) {
  const [place, go] = useState(0),
    [seen, see] = useState<string[]>([])
  const ask = (k: number) => see(seen.includes(place + '-' + k) ? seen : [...seen, place + '-' + k]),
    at = (s: string) => {
      const [i, j] = s.split('-').map(Number)
      return m.found[i][j]
    },
    gaps = seen.filter((s) => at(s).startsWith('!')).length,
    last = seen.at(-1)
  const xy = [
    [54, 34],
    [158, 34],
    [262, 34],
    [262, 104],
    [158, 104],
  ]
  return (
    <>
      <Goal now={{ gaps, asked: seen.length }} />
      <Stage h={138} label="The drawing: sign-in, program, database, mail and an admin page">
        <path
          className="rg-axis"
          transform="translate(42 0)"
          d="M98 34H114M202 34H218M190 54L232 84M158 54V84"
        />
        {xy.map(([x, y], i) => (
          <g key={i} transform="translate(42 0)">
            <rect
              className={'rg-shape ' + (i === place ? 'warm' : 'cool')}
              x={x - 44}
              y={y - 20}
              width={88}
              height={40}
              rx={9}
            />
            <text className="rg-ink dark" x={x} y={y + 5}>
              {m.places[i]}
            </text>
            {range(6).map((k) => {
              const s = i + '-' + k
              return (
                seen.includes(s) && (
                  <circle
                    key={k}
                    cx={x - 30 + k * 12}
                    cy={y + 28}
                    r={4}
                    fill={at(s).startsWith('!') ? '#e4572e' : '#1fa86c'}
                  />
                )
              )
            })}
          </g>
        ))}
      </Stage>
      <Pick label="Look at" options={m.places.map((p, i) => [i, p] as const)} value={place} set={go} />
      <Head>Ask one of the six questions</Head>
      <Row>
        {m.questions.map((q, k) => (
          <Do key={q.key} run={() => ask(k)} off={seen.includes(place + '-' + k)}>
            {q.name}
          </Do>
        ))}
        <Reset run={() => see([])} off={!seen.length} />
      </Row>
      <Log
        label="What you’ve found"
        items={seen
          .slice(-4)
          .reverse()
          .map((s) => {
            const [i, k] = s.split('-').map(Number),
              x = at(s)
            return {
              at: `${m.places[i]}, ${m.questions[k].name.toLowerCase()}`,
              say: x.replace('!', ''),
              hue: x.startsWith('!') ? ('bad' as const) : ('good' as const),
            }
          })}
      />
      <Say>
        <b>
          {plural(seen.length, 'question')}, {plural(gaps, 'gap')}.
        </b>{' '}
        {last
          ? m.questions[+last.split('-')[1]].ask
          : 'Thirty questions are possible, and there are seven gaps.'}
      </Say>
    </>
  )
}

// ——— The app for the dentist
export function DentistSim({ set: _ }: { set: Sims['dentist'] }) {
  const [on, set] = useState<m.Measure[]>([]),
    now = m.practice(on)
  return (
    <>
      <Goal now={{ left: now.sum, price: now.price }} />
      <Bars
        label="What each danger costs in an average year"
        rows={m.dangers.map((d, i) => ({
          name: d.name,
          part: now.left[i] / 12000,
          say: '$' + n0(now.left[i]),
          hue:
            now.left[i] > 3000
              ? ('bad' as const)
              : now.left[i] > 1500
                ? ('warm' as const)
                : ('good' as const),
        }))}
      />
      <Picks
        label="What does the practice do?"
        items={m.measures.map((x) => ({
          key: x.key,
          name: x.name,
          say: x.say,
          cost: x.price ? '$' + n0(x.price) : 'free',
        }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Stats
        items={[
          ['Damage left, per year', '$' + n0(now.sum)],
          ['Spent per year', '$' + n0(now.price)],
        ]}
      />
      <Say>
        <b>
          {now.price > 2000
            ? 'That’s a lot of money for seven people.'
            : now.sum > 15000
              ? 'Look for what’s free first.'
              : now.sum > 5000
                ? 'Most of it is gone, and it hardly cost anything.'
                : 'A small practice, and better protected than many a large company.'}
        </b>{' '}
        The numbers are estimates. What counts is which bar is the longest.
      </Say>
    </>
  )
}
