import { useState } from 'react'
import { Count, Do, Goal, Hit, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Grid, Head, Picks, Plot } from './Rig'
import { Times } from './Frame'
import { curve, place, World } from './Nets'
import { clock, dollars, Houses, Units } from './Yard'
import { reseed } from './goal'
import type { Sims } from './model'
import * as m from './zones'

const names = ['A', 'B', 'C', 'D']
const pc = (n: number) => Math.round(n * 100) + '%'
// ——— Three houses, one city
export function ThreehousesSim({ set: _ }: { set: Sims['threehouses'] }) {
  const [count, build] = useState(2),
    [per, fill] = useState(5),
    [dark, dim] = useState<readonly number[]>([]),
    now = m.houses(count, per, dark)
  return (
    <>
      <Goal now={{ machines: now.machines, dark: dark.length, lit: now.lit, refused: now.refused }} />
      <Pick
        label="Houses in this city"
        options={[2, 3, 4].map((n) => [n, plural(n, 'house')] as const)}
        value={count}
        set={(n) => {
          build(n)
          dim([])
        }}
      />
      <Count label="Machines in each house" value={per} set={fill} max={9} />
      <Houses
        label="The houses, with their machines. Turn off a light and see where the visitors go."
        list={Array.from({ length: count }, (_x, i) => {
          const off = dark.includes(i)
          return {
            name: 'House ' + names[i],
            dark: off,
            hue: now.full > 1 ? ('bad' as const) : ('good' as const),
            flip: () => dim(flip(dark, i)),
            inside: (
              <>
                <p>{plural(per, 'machine')}</p>
                <p>
                  <b>{off ? 'dark' : now.full > 1 ? 'overrun' : pc(now.full) + ' busy'}</b>
                </p>
              </>
            ),
          }
        })}
      />
      <Crowd
        label={`Of 900 visitors a second, ${now.refused} are turned away.`}
        groups={[
          ['good', (900 - now.refused) / 20, 'Served'],
          ['bad', now.refused / 20, 'Turned away'],
        ]}
        wide={15}
      />
      <Stats
        items={[
          ['Machines', now.machines],
          ['Needed on a quiet day', now.bare],
          ['A month', dollars(now.month)],
        ]}
      />
      <Say>
        {!now.lit ? (
          <b>The whole city is dark. No number of machines helps here.</b>
        ) : now.refused ? (
          <b>
            {now.lit * per} machines are left, and {now.bare} are needed. {now.refused} visitors a second
            are turned away.
          </b>
        ) : dark.length ? (
          <b>The other {plural(now.lit, 'house')} took over, and nobody was turned away.</b>
        ) : (
          <>Everything’s lit. Turn off a light, and see if the others can carry it.</>
        )}
      </Say>
    </>
  )
}

// ——— Close, cheap or clean?
const tint = (ms: number) => (ms <= 40 ? '#1fa86c' : ms <= 110 ? '#e8a200' : '#e4572e')
export function WhichcitySim({ set: _ }: { set: Sims['whichcity'] }) {
  const [crowd, meet] = useState<m.Crowd>('vienna'),
    [at, move] = useState(0),
    now = m.settle(crowd, at)
  return (
    <>
      <Goal
        now={{
          vienna: +(crowd === 'vienna'),
          ms: now.ms,
          price: now.price,
          grams: now.grams,
          eu: +now.eu,
        }}
      />
      <Pick
        label="Where are your customers?"
        options={(Object.keys(m.crowds) as m.Crowd[]).map((c) => [c, m.crowds[c].name] as const)}
        value={crowd}
        set={meet}
      />
      <World label="Eight cities with data centers. Press one to move there." live>
        {now.ways.map((w) => (
          <path
            key={w.city}
            className="nt-sea"
            style={{ stroke: tint(w.ms) }}
            d={curve(place(w.city), place(now.city), 0.16)}
          />
        ))}
        {now.ways.map((w) => {
          const [x, y] = place(w.city)
          return <circle key={w.city} className="nt-city" cx={x} cy={y} r="9" fill={tint(w.ms)} />
        })}
        {m.places.map((p, i) => {
          const [x, y] = place(p.city)
          return (
            <Hit
              key={p.city}
              label={'Move to ' + p.city}
              on={i === at}
              run={() => move(i)}
              at={`translate(${x} ${y})`}
            >
              <circle r="17" fill="transparent" />
              <rect
                className="nt-city"
                x={i === at ? -13 : -9}
                y={i === at ? -13 : -9}
                width={i === at ? 26 : 18}
                height={i === at ? 26 : 18}
                rx="6"
                fill={i === at ? '#ffcf4a' : '#9fc3ff'}
              />
            </Hit>
          )
        })}
      </World>
      <Pick
        label="Your machines are in"
        options={m.places.map((p, i) => [i, p.city] as const)}
        value={at}
        set={move}
      />
      <Bars
        label={'What ' + now.city + ' has to offer'}
        rows={[
          {
            name: 'Way there and back',
            part: now.ms / 250,
            say: Math.round(now.ms) + ' ms',
            hue: now.ms <= 40 ? 'good' : now.ms <= 110 ? 'warm' : 'bad',
          },
          {
            name: 'Price',
            part: now.price / 160,
            say: now.price + '%',
            hue: now.price <= 105 ? 'good' : now.price <= 120 ? 'warm' : 'bad',
          },
          {
            name: 'CO₂ per kWh',
            part: now.grams / 700,
            say: now.grams + ' g',
            hue: now.grams <= 100 ? 'good' : now.grams <= 350 ? 'warm' : 'bad',
          },
        ]}
      />
      <Say>
        <b>
          {now.city}
          {now.eu ? ' is in the European Union.' : ' is outside the European Union.'}
        </b>{' '}
        {now.ways.length > 2
          ? 'With customers everywhere, no single city is close to all of them.'
          : now.ms <= 40
            ? 'From here, the way is so short that nobody notices it.'
            : 'Every click makes this trip, and a page often needs several.'}
      </Say>
    </>
  )
}

// ——— How far does it reach?
export function ScopesSim({ set: _ }: { set: Sims['scopes'] }) {
  const [wide, stretch] = useState<readonly number[]>([]),
    [dark, dim] = useState<m.Dark>(''),
    now = m.reach(wide, dark)
  return (
    <>
      <Goal now={{ dark: +(dark === 'A'), open: +now.open, month: now.month }} />
      <Picks
        label="What should reach beyond house A?"
        items={m.goods.map((g, i) => ({
          key: String(i),
          name: g.name,
          say: g.how,
          cost: `$${g.one} → $${g.all}`,
        }))}
        on={wide.map(String)}
        flip={(k) => stretch(flip(wide, +k))}
      />
      <Pick
        label="What goes dark?"
        options={[
          ['', 'nothing'],
          ['A', 'house A'],
          ['B', 'house B'],
          ['city', 'the whole city'],
        ]}
        value={dark}
        set={dim}
      />
      <Grid
        label="Where each part still runs"
        head={['', 'House A', 'House B', 'House C']}
        rows={now.rows.map((r) => ({
          key: r.name,
          hue: r.down ? (r.need ? 'bad' : 'warm') : 'good',
          cells: [r.name, ...r.houses.map((h) => (h ? '●' : '–'))],
        }))}
      />
      <Stats
        items={[
          ['The shop is', now.open ? 'open' : 'closed'],
          ['A month', dollars(now.month)],
        ]}
      />
      <Say>
        {dark === 'city' ? (
          <b>All three houses belong to the same city. For this, you need a second city.</b>
        ) : dark === 'A' && !now.open ? (
          <>
            <b>
              Closed. Still only in house A:{' '}
              {now.rows
                .filter((r) => r.need && r.down)
                .map((r) => r.name)
                .join(', ')}
              .
            </b>{' '}
            A chain holds as long as its weakest link.
          </>
        ) : dark === 'A' ? (
          <b>House A is dark, and people are still ordering.</b>
        ) : dark === 'B' && now.open ? (
          <b>You were lucky, everything important was somewhere else. Try house A.</b>
        ) : (
          'All lit. Which of these parts live in only one house?'
        )}
      </Say>
    </>
  )
}

// ——— A second kitchen
export function StandbySim({ set: _ }: { set: Sims['standby'] }) {
  const [kind, take] = useState(0),
    [every, copy] = useState(24),
    [trained, train] = useState(false),
    now = m.standby(kind, every, trained)
  return (
    <>
      <Goal now={{ down: now.down, lost: now.lost, month: now.month }} />
      <Pick
        label="What’s waiting in the second city?"
        options={m.kitchens.map((k, i) => [i, k.name] as const)}
        value={kind}
        set={take}
      />
      {!kind && (
        <Slide
          label="A backup every"
          value={every}
          set={copy}
          min={1}
          max={24}
          show={plural(every, 'hour')}
        />
      )}
      <Toggle on={trained} set={train}>
        The move has been practiced this year
      </Toggle>
      <Times
        label={`After ${now.down} minutes, the shop is open again.`}
        end={200}
        unit="min"
        rows={now.parts.map((p) => ({
          name: p.name,
          spans: [
            {
              from: p.from,
              to: p.to,
              look: p.name === 'Decide' ? ('violet' as const) : ('warm' as const),
            },
          ],
        }))}
        marks={[{ at: now.down, say: 'min until it’s open again' }]}
      />
      <Stats
        items={[
          ['Closed for', clock(now.down)],
          ['Orders lost from the last', now.lost < 1 ? 'few seconds' : clock(now.lost)],
          ['A month', dollars(now.month)],
        ]}
      />
      <Say>
        {!trained ? (
          <b>For 45 minutes, people discuss whether it’s bad enough and who may decide.</b>
        ) : kind === 0 ? (
          <b>
            Cheap, and slow. First the machines have to be built, and then the data has to be loaded.
          </b>
        ) : kind === 1 ? (
          <b>The data is there already. Only the machines are missing.</b>
        ) : kind === 2 ? (
          <b>A few machines are running already. They only have to become more.</b>
        ) : (
          <b>Quickest of all. You pay for two shops, every day, for years.</b>
        )}
      </Say>
    </>
  )
}

// ——— The sign on the door
export function SwitchoverSim({ set: _ }: { set: Sims['switchover'] }) {
  const [ttl, keep] = useState(3600),
    [every, check] = useState(30),
    [misses, bear] = useState(1),
    [at, wait] = useState(120),
    now = m.signpost(ttl, every, misses, at),
    line = Array.from({ length: 61 }, (_x, i) => 100 * m.signpost(ttl, every, misses, i * 10).moved)
  return (
    <>
      <Goal now={{ most: now.most, alarms: now.alarms }} />
      <Pick
        label="The old address may be remembered for"
        options={[
          [30, '30 s'],
          [60, '1 min'],
          [300, '5 min'],
          [3600, '1 hour'],
        ]}
        value={ttl}
        set={keep}
      />
      <Pick
        label="Somebody checks the shop every"
        options={[
          [10, '10 s'],
          [30, '30 s'],
          [60, '1 min'],
        ]}
        value={every}
        set={check}
      />
      <Count label="Failed checks it takes" value={misses} set={bear} max={5} />
      <Slide
        label="Time since the city went dark"
        value={at}
        set={wait}
        max={600}
        step={10}
        show={at + ' s'}
      />
      <Crowd
        label={`${Math.round(now.moved * 100)} of 100 visitors have found the new city.`}
        groups={[
          ['good', now.moved * 100, 'In the new city'],
          ['bad', 100 - Math.round(now.moved * 100), 'At the dark door'],
        ]}
      />
      <Plot
        label="Visitors in the new city during the first 10 minutes"
        rows={[{ name: 'In the new city', at: line, hue: 'good', fill: true }]}
        top={100}
        now={at / 600}
        unit="% of visitors"
        from="0"
        to="10 min"
        h={130}
      />
      <Stats
        items={[
          ['Noticed after', now.notice + ' s'],
          ['95 of 100 arrive within', clock(Math.round(now.most / 6) / 10)],
          [
            'False alarms a month',
            now.alarms < 1 ? 'less than 1' : Math.round(now.alarms).toLocaleString('en-US'),
          ],
        ]}
      />
      <Say>
        {now.alarms >= 1 ? (
          <b>One lost packet is enough to send everybody to another city, for nothing.</b>
        ) : now.most > 300 ? (
          <b>
            The sign is turned quickly. People just don’t look at it, because they still know the old
            one.
          </b>
        ) : (
          <b>Quick, and calm. Three in a hundred have a device that never forgets. They come late.</b>
        )}
      </Say>
    </>
  )
}

// ——— Data that stays at home
export function StayhomeSim({ set: _ }: { set: Sims['stayhome'] }) {
  const [at, move] = useState<number[]>([0, 0, 2, 2, 2]),
    [masked, mask] = useState<readonly number[]>([]),
    now = m.flow(at, masked)
  return (
    <>
      <Goal now={{ leaks: now.leaks, broken: now.broken, apart: now.apart }} />
      <Head>Press a stop to move it to another city</Head>
      <Units
        label="Where the data of an order goes"
        wide={150}
        items={now.rows.map((r, i) => {
          const may = m.stops[i].may as readonly number[]
          return {
            key: r.name,
            say: r.name,
            sub: r.at,
            hue: r.leaks || r.broken ? 'bad' : r.at === 'Washington' ? 'violet' : 'good',
            run: may.length > 1 ? () => move(at.map((x, j) => (j === i ? (x + 1) % 3 : x))) : undefined,
            label: `${r.name}, now in ${r.at}. Move it.`,
          }
        })}
      />
      <Picks
        label="Replace the name by a number before it goes to"
        items={m.stops.map((s, i) => ({ key: String(i), name: s.name, say: s.why }))}
        on={masked.map(String)}
        flip={(k) => mask(flip(masked, +k))}
      />
      <Grid
        label="What each stop gets to see"
        head={['', 'City', 'What arrives there']}
        rows={now.rows.map((r) => ({
          key: r.name,
          hue: r.leaks || r.broken ? 'bad' : 'good',
          cells: [r.name, r.at, r.sees],
        }))}
      />
      <Say>
        {now.leaks ? (
          <b>
            Eva’s name and city leave Europe at {plural(now.leaks, 'stop')}. Nobody decided that. It just
            happened along the way.
          </b>
        ) : now.broken ? (
          <b>Without the name, that stop can’t do its work anymore.</b>
        ) : !now.apart ? (
          <b>The backup lies next to the original. If the city goes dark, both are gone.</b>
        ) : (
          <b>The names stay in Europe, and everybody can still do their work.</b>
        )}
      </Say>
    </>
  )
}

// ——— Small talk costs money
export function ChattySim({ set: _ }: { set: Sims['chatty'] }) {
  const [t, say] = useState<m.Talk>({ count: 3, home: false, zip: false, copies: false }),
    now = m.chat(t),
    change = (x: Partial<m.Talk>) => say({ ...t, ...x }),
    tb = (n: number) => (n < 10 ? n.toFixed(1) : Math.round(n)) + ' TB'
  return (
    <>
      <Goal now={{ cost: now.cost, houses: t.count }} />
      <Pick
        label="Spread over"
        options={[1, 2, 3].map((n) => [n, plural(n, 'house')] as const)}
        value={t.count}
        set={(count) => change({ count })}
      />
      <Houses
        label="The shop and the cart in each house"
        list={Array.from({ length: t.count }, (_x, i) => ({
          name: 'House ' + names[i],
          hue: 'good' as const,
          inside: (
            <>
              <p>Page, cart</p>
              <p>{i ? (t.copies ? 'copy of the data' : '–') : 'database'}</p>
            </>
          ),
        }))}
      />
      <Toggle on={t.home} set={(home) => change({ home })}>
        The page asks the cart in its own house first
      </Toggle>
      <Toggle on={t.zip} set={(zip) => change({ zip })}>
        Answers are packed before they’re sent
      </Toggle>
      <Toggle on={t.copies} set={(copies) => change({ copies })}>
        A copy of the data in each house, $45 each
      </Toggle>
      <Bars
        label="What crosses the street in a month"
        rows={[
          { name: 'Page and cart', part: now.cart / 50, say: tb(now.cart), hue: 'warm' },
          { name: 'Page and data', part: now.data / 50, say: tb(now.data), hue: 'violet' },
          { name: 'Keeping copies fresh', part: now.sync / 50, say: tb(now.sync), hue: 'cool' },
        ]}
      />
      <Stats
        items={[
          ['Across the street', tb(now.tb)],
          ['A month', dollars(now.cost)],
        ]}
      />
      <Say>
        {t.count === 1 ? (
          <b>Nothing to pay, and nothing left if this house goes dark.</b>
        ) : now.cost > 1000 ? (
          <b>Two out of three calls go to another house, although somebody at home could answer.</b>
        ) : now.cost > 100 ? (
          <b>Better. What else crosses the street, and does it have to be so big?</b>
        ) : (
          <b>The houses still help each other out. They just don’t chat all day anymore.</b>
        )}
      </Say>
    </>
  )
}

// ——— The city goes quiet
export function QuietcitySim({ set: _ }: { set: Sims['quietcity'] }) {
  const [seed, again] = useState(7),
    [after, choose] = useState(0),
    list = m.outages(seed),
    now = m.rule(list, after),
    [at, wait] = useState(0),
    [gone, go] = useState(false),
    // The next one, which nobody knows yet
    [next, draw] = useState(11),
    long = m.outages(next, 3)[2],
    over = at >= long
  return (
    <>
      <Goal now={{ mean: now.mean, outages: list.length }} />
      <Slide
        label="Wait this long, then move"
        value={after}
        set={choose}
        max={240}
        step={5}
        show={clock(after)}
      />
      <Bars
        label="Twenty outages, and how the rule would have done"
        rows={[
          { name: 'Always wait', part: now.wait / 16000, say: dollars(now.wait), hue: 'dim' },
          { name: 'Always move at once', part: now.leave / 16000, say: dollars(now.leave), hue: 'dim' },
          { name: 'Your rule', part: now.mean / 16000, say: dollars(now.mean), hue: 'warm' },
          {
            name: 'If you knew the future',
            part: now.prophet / 16000,
            say: dollars(now.prophet),
            hue: 'good',
          },
        ]}
      />
      <Units
        label="How long each of the twenty outages lasted"
        wide={56}
        items={now.rows.map((r, i) => ({
          key: i,
          say: r.long,
          sub: r.go ? 'moved' : 'waited',
          hue: r.go ? 'violet' : r.long > 45 ? 'warm' : 'good',
        }))}
      />
      <Row>
        <Do run={() => again(reseed(seed))}>Twenty others</Do>
      </Row>
      <Head>Now live. Nobody knows how long this one will last.</Head>
      <Row>
        <Do main run={() => wait(at + 5)} off={over || gone}>
          Wait 5 more minutes
        </Do>
        <Do run={() => go(true)} off={over || gone}>
          Move now
        </Do>
        <Reset
          name="Next outage"
          run={() => {
            draw(reseed(next))
            wait(0)
            go(false)
          }}
          off={!at && !gone}
        />
      </Row>
      <Stats
        items={[
          ['Dark for', clock(Math.min(at, long))],
          ['It has cost', dollars(Math.min(at, long) * m.minute + (gone ? m.moving : 0))],
        ]}
      />
      <Say>
        {gone ? (
          <b>
            You’ve moved. The lights came back after {clock(long)}.{' '}
            {(long - at) * m.minute > m.moving
              ? 'Moving was the cheaper way.'
              : 'Waiting would have been cheaper.'}
          </b>
        ) : over ? (
          <b>
            The lights are on again after {clock(long)}.{' '}
            {long * m.minute < m.moving
              ? 'Good that you waited.'
              : 'Moving at once would have been cheaper.'}
          </b>
        ) : at ? (
          'Still dark. The provider writes: “We’re looking into it.”'
        ) : (
          <>
            A dark minute costs {dollars(m.minute)}, and a move costs {dollars(m.moving)}.
          </>
        )}
      </Say>
    </>
  )
}
