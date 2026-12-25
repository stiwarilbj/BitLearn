import { useState } from 'react'
import { Do, Goal, Pick, plural, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, Crowd, flip, Grid, Head, Log, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './worst'

const clock = (t: number) => {
  const h = Math.floor(t / 60) % 24
  return `${h % 12 || 12}:${String(Math.floor(t % 60)).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
const span = (min: number) =>
  min === Infinity
    ? 'forever'
    : min < 1
      ? `${Math.round(min * 60)} seconds`
      : min < 90
        ? plural(Math.round(min), 'minute')
        : plural(Math.round((min / 60) * 10) / 10, 'hour')

// ——— One building burns
export function ZonesSim({ set: _ }: { set: Sims['zones'] }) {
  const [count, build] = useState(2),
    [each, fill] = useState(6),
    [home, move] = useState<m.Home>('one'),
    [burnt, light] = useState(-1),
    at = burnt >= 0 && burnt < count ? burnt : null,
    now = m.zones({ count, each, home }, at),
    worst = m.worstFire({ count, each, home }),
    w = 372 / count
  return (
    <>
      <Goal
        now={{
          share: worst.share,
          wait: worst.wait === Infinity ? 999 : worst.wait,
          servers: worst.servers,
        }}
      />
      <Slide label="Buildings" value={count} set={build} min={1} max={4} show={String(count)} />
      <Slide label="Servers in each" value={each} set={fill} min={2} max={12} show={String(each)} />
      <Pick
        label="Where does the database live?"
        options={[
          ['one', 'In one building'],
          ['copy', 'With a copy in a second'],
          ['three', 'In three, and two must agree'],
        ]}
        value={home}
        set={move}
      />
      <Pick
        label="What’s burning?"
        options={[
          [-1, 'Nothing'] as const,
          ...range(count).map((i) => [i, 'Building ' + 'ABCD'[i]] as const),
        ]}
        value={at ?? -1}
        set={light}
      />
      <Stage h={150} label={`${count} buildings, ${at === null ? 'none' : 'one'} of them burning.`}>
        {range(count).map((b) => {
          const x = 14 + b * w,
            gone = at === b,
            wide = Math.min(118, w - 10)
          return (
            <g key={b}>
              <rect
                x={x}
                y={30}
                width={wide}
                height={98}
                fill={gone ? '#6b4a45' : '#fff'}
                stroke="#15171b"
                strokeWidth={2.6}
              />
              {range(each).map((i) => (
                <rect
                  key={i}
                  x={x + 7 + (i % 4) * ((wide - 12) / 4)}
                  y={38 + Math.floor(i / 4) * 16}
                  width={(wide - 12) / 4 - 4}
                  height={11}
                  rx={2}
                  fill={gone ? '#6b5555' : '#7fe3ae'}
                  stroke="#15171b"
                  strokeWidth={1.2}
                />
              ))}
              {b < now.homes && (
                <g transform={`translate(${x + wide / 2 - 16} 94)`}>
                  <path
                    d="M0 6V24a16 6 0 0 0 32 0V6"
                    fill={gone ? '#6b5555' : '#ffcf4a'}
                    stroke="#15171b"
                    strokeWidth={2}
                  />
                  <ellipse
                    cx={16}
                    cy={6}
                    rx={16}
                    ry={6}
                    fill={gone ? '#6b5555' : '#ffe08a'}
                    stroke="#15171b"
                    strokeWidth={2}
                  />
                </g>
              )}
              {gone && (
                <g
                  transform={`translate(${x + wide / 2 - 30} 0)`}
                  fill="#ff8f77"
                  stroke="#e5484d"
                  strokeWidth={2}
                >
                  <path d="M6 34C0 22 12 18 10 6c10 6 14 18 8 28z" />
                  <path d="M26 34c-8-12 6-18 4-32 12 8 18 22 10 32z" />
                  <path d="M46 34c-4-8 4-12 3-20 8 5 11 14 5 20z" />
                </g>
              )}
              <text className="rg-ink soft" x={x + wide / 2} y={146}>
                {'ABCD'[b]}
              </text>
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['Servers in all', String(now.servers)],
          ['Enough for', Math.round(now.share * 100) + '% of people'],
          ['Database back after', at === null ? '–' : now.wait === 0 ? 'it never left' : span(now.wait)],
        ]}
      />
      <Say>
        <b>
          {at === null
            ? worst.share < 1
              ? 'On a normal evening, all is well. Now let one of them burn.'
              : 'Looks a bit too large for an ordinary Friday. That’s the point.'
            : now.wait === Infinity
              ? 'The servers next door are running. But all the orders were in this building.'
              : now.share < 1
                ? 'The others are still standing, but they can’t carry everybody. Now they topple over, too.'
                : now.wait > 1
                  ? 'There’s a copy. But is the first one really gone, or just the line to it? Somebody has to decide that.'
                  : 'A building burns, and Ana buys a ticket. Two of three agreed within seconds.'}
        </b>
      </Say>
    </>
  )
}

// ——— How much may you lose?
export function LosingSim({ set: _ }: { set: Sims['losing'] }) {
  const [what, look] = useState<m.Good>('orders'),
    [plan, set] = useState<Record<m.Good, m.Plan>>({ orders: 'night', photos: 'night', stats: 'night' }),
    [at, fire] = useState(1100),
    now = m.lose(plan[what], at),
    good = m.goods.find((g) => g.key === what)!,
    all = m.goods.map((g) => ({ g, l: m.lose(plan[g.key], at) })),
    cost = m.bill(plan),
    x = (t: number) => 20 + (Math.max(0, t) / 1440) * 360,
    until = Math.min(1440, at + now.back)
  return (
    <>
      <Goal now={{ gap: all[0].l.most, back: all[0].l.back, cost }} />
      <Pick
        label="What’s it about?"
        options={m.goods.map((g) => [g.key, g.name] as const)}
        value={what}
        set={look}
      />
      <Pick
        label={`How do you protect ${what === 'orders' ? 'them' : what === 'photos' ? 'the pictures' : 'the statistics'}?`}
        options={m.plans.map((p) => [p.key, p.name] as const)}
        value={plan[what]}
        set={(p) => set({ ...plan, [what]: p })}
      />
      <Slide
        label="The fire breaks out at"
        value={at}
        set={fire}
        min={180}
        max={1300}
        step={10}
        show={clock(at)}
      />
      <Stage h={104} label={`Lost: ${span(now.last)}. Back after ${span(now.back)}.`}>
        <rect
          x={x(at - now.last)}
          y={30}
          width={Math.max(1.5, x(at) - x(at - now.last))}
          height={26}
          fill="#ff8f77"
        />
        <rect x={x(at)} y={30} width={Math.max(1.5, x(until) - x(at))} height={26} fill="#c3c9d3" />
        <path className="rg-axis" d="M20 62H380" />
        {plan[what] === 'hour' &&
          range(24).map(
            (h) => h * 60 <= at && <circle key={h} cx={x(h * 60)} cy={62} r={3.6} fill="#1f9d63" />,
          )}
        {plan[what] === 'night' && <circle cx={x(120)} cy={62} r={5} fill="#1f9d63" />}
        {(plan[what] === 'stream' || plan[what] === 'twin') && (
          <path d={`M${x(0)} 62H${x(at)}`} stroke="#1f9d63" strokeWidth={5} />
        )}
        <path d={`M${x(at)} 22V68`} stroke="#e5484d" strokeWidth={3} />
        <text className="rg-ink" x={x(at)} y={16}>
          fire
        </text>
        <text className="rg-ink soft start" x={20} y={84}>
          midnight
        </text>
        <text className="rg-ink soft end" x={380} y={84}>
          midnight
        </text>
        {now.last > 100 && (
          <text className="rg-ink dark" x={(x(at - now.last) + x(at)) / 2} y={48}>
            lost
          </text>
        )}
      </Stage>
      <Grid
        label="Three things, three plans"
        head={['What', 'Lost now', 'Back after', 'A month']}
        rows={all.map(({ g, l }) => ({
          key: g.key,
          cells: [g.name, l.last < 0.1 ? 'nothing' : span(l.last), span(l.back), '$' + n0(l.cost)],
          hue: g.key === 'orders' && l.most > 1 ? ('bad' as const) : ('good' as const),
        }))}
      />
      <Stats
        items={[
          ['Orders lost', n0((all[0].l.last / 60) * m.goods[0].perHour)],
          ['All together', `$${n0(cost)} a month`],
        ]}
      />
      <Say>
        <b>
          {what === 'orders'
            ? plan.orders === 'night'
              ? `${n0((all[0].l.last / 60) * 1800)} people have paid, and nobody knows for which seat.`
              : plan.orders === 'hour'
                ? 'Up to an hour is gone. On a Friday evening, that’s 1,800 orders.'
                : plan.orders === 'stream'
                  ? 'A few seconds are gone, and half an hour later, the shop’s open again.'
                  : 'Nothing’s gone. In return, you pay for a second shop, day and night.'
            : cost > 500 && plan[what] !== 'night'
              ? `Is that worth it for ${what === 'photos' ? 'pictures' : 'statistics'}? ${good.say}`
              : good.say}
        </b>
      </Say>
    </>
  )
}

// ——— The backup nobody tried
export function RestoringSim({ set: _ }: { set: Sims['restoring'] }) {
  const [fixed, set] = useState<m.Trap[]>([]),
    [ran, run] = useState<{ n: number; seen: m.Trap[]; out: ReturnType<typeof m.rehearse> | null }>({
      n: 0,
      seen: [],
      out: null,
    }),
    known = m.traps.filter((t) => ran.seen.includes(t.key)),
    go = () => {
      const out = m.rehearse(fixed)
      run({
        n: ran.n + 1,
        seen: [...new Set([...ran.seen, ...out.line.filter((x) => !x.ok).map((x) => x.key)])],
        out,
      })
    }
  return (
    <>
      <Goal now={{ works: +(ran.out?.works ?? false), hours: ran.out?.hours ?? 99 }} />
      <Head>“Last backup: tonight, 2 am. Status: OK.” Is that true?</Head>
      <Row>
        <Do main run={go}>
          Try to bring it back
        </Do>
      </Row>
      {ran.out && (
        <Log
          label="The rehearsal"
          items={ran.out.line.map((x) => ({ at: x.at, say: x.say, hue: x.ok ? 'good' : 'bad' }))}
        />
      )}
      {known.length > 0 && (
        <Picks
          label="What you’ve learned"
          items={known.map((t) => ({ key: t.key, name: t.fix }))}
          on={fixed}
          flip={(k) => set(flip(fixed, k))}
        />
      )}
      <Stats
        items={[
          ['Rehearsals', String(ran.n)],
          ['Traps found', `${known.length} of 5`],
          ['Shop is back after', !ran.out ? '?' : ran.out.works ? span(ran.out.hours * 60) : 'never'],
        ]}
      />
      <Say>
        <b>
          {!ran.out
            ? 'The light has been green for two years. Nobody has ever opened the file.'
            : ran.out.works
              ? ran.out.hours > 4
                ? 'It works! But the shop would be closed for nearly a whole day.'
                : `It took ${ran.n} rehearsals. Now you don’t have a backup. You have a way back.`
              : ran.n === 1
                ? 'Good thing it was only a rehearsal.'
                : 'One trap further. Each rehearsal shows you exactly the next one.'}
        </b>
      </Say>
    </>
  )
}

// ——— Break it on purpose
export function ChaosSim({ set: _ }: { set: Sims['chaos'] }) {
  const [plug, choose] = useState<m.Plug>('web'),
    [size, widen] = useState(2),
    [day, sun] = useState(false),
    [stop, button] = useState(false),
    [did, pull] = useState<{ key: m.Plug; hurt: number }[]>([]),
    o = { share: m.spans[size], day, stop },
    now = m.pull(plug, o),
    done = did.find((x) => x.key === plug),
    found = did.filter((x) => m.plugs.find((p) => p.key === x.key)!.weak).length,
    hurt = did.reduce((n, x) => n + x.hurt, 0)
  return (
    <>
      <Goal now={{ found, hurt, tried: did.length }} />
      <Pick
        label="Which plug do you pull?"
        options={m.plugs.map((p) => [p.key, p.name] as const)}
        value={plug}
        set={choose}
      />
      <Pick
        label="For how many people?"
        options={m.spans.map((s, i) => [i, s === 100 ? 'Everyone' : s + ' percent'] as const)}
        value={size}
        set={widen}
      />
      <Row>
        <Toggle on={day} set={sun}>
          At 2 in the afternoon, not at night
        </Toggle>
        <Toggle on={stop} set={button}>
          Stop on its own if things go wrong
        </Toggle>
      </Row>
      <Row>
        <Do main run={() => pull([...did, { key: plug, hurt: now.hurt }])} off={!!done}>
          Pull it
        </Do>
      </Row>
      {did.length > 0 && (
        <Log
          label="What you’ve found out"
          items={did.map((d) => {
            const p = m.plugs.find((x) => x.key === d.key)!
            return {
              at: p.name,
              say: p.weak ? `${p.weak} ${p.fix}.` : p.fix + '.',
              hue: d.hurt > 100 ? ('bad' as const) : ('good' as const),
            }
          })}
        />
      )}
      <Stats
        items={[
          ['Weak spots found', `${found} of 4`],
          ['People who felt it', n0(hurt)],
          [
            'If it goes wrong now',
            done ? '–' : `${n0((m.spans[size] / 100) * now.minutes * 200)} people at most`,
          ],
        ]}
      />
      <Say>
        <b>
          {!did.length
            ? 'Everything’s running. That doesn’t tell you what happens when something doesn’t.'
            : hurt > 100
              ? 'You’ve learned something. But so have a lot of customers.'
              : found === 4
                ? 'Four holes, found at two in the afternoon, with coffee. Each one would have cost you a Friday evening.'
                : done && !m.plugs.find((p) => p.key === plug)!.weak
                  ? 'You pulled the plug, and nothing happened. That’s the nicest result of all.'
                  : 'Small, by day, and with a stop button. That’s how it stays an experiment.'}
        </b>
      </Say>
    </>
  )
}

// ——— Who does what?
export function CommandSim({ set: _ }: { set: Sims['command'] }) {
  const [people, invite] = useState(12),
    [lead, one] = useState(false),
    [voice, speak] = useState(false),
    [notes, write] = useState(false),
    now = m.call({ people, lead, voice, notes }),
    at = range(people).map((i) => {
      const a = ((i - (lead ? 1 : 0)) / (lead ? people - 1 : people)) * 2 * Math.PI - Math.PI / 2
      return lead && i === 0
        ? { x: 200, y: 92 }
        : { x: 200 + Math.cos(a) * 128, y: 92 + Math.sin(a) * 74 }
    }),
    role = (i: number) =>
      lead && i === 0
        ? 'L'
        : voice && i === (lead ? 1 : 0)
          ? 'V'
          : notes && i === +lead + +voice
            ? 'N'
            : ''
  return (
    <>
      <Goal now={{ minutes: now.minutes, people }} />
      <Slide
        label="People in the call"
        value={people}
        set={invite}
        min={3}
        max={14}
        show={String(people)}
      />
      <Row>
        <Toggle on={lead} set={one}>
          One leads, and touches nothing
        </Toggle>
        <Toggle on={voice} set={speak}>
          One talks to everyone outside
        </Toggle>
        <Toggle on={notes} set={write}>
          One writes everything down
        </Toggle>
      </Row>
      <Stage h={188} label={`${people} people, ${now.lines} lines between them.`}>
        {lead
          ? at
              .slice(1)
              .map((p, i) => (
                <path key={i} d={`M200 92L${p.x} ${p.y}`} stroke="#1f9d63" strokeWidth={2} />
              ))
          : at.flatMap((p, i) =>
              at
                .slice(i + 1)
                .map((q, k) => (
                  <path
                    key={i + '-' + k}
                    d={`M${p.x} ${p.y}L${q.x} ${q.y}`}
                    stroke="#e5484d"
                    strokeWidth={1}
                    opacity={0.55}
                  />
                )),
            )}
        {at.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={13}
              fill={role(i) === 'L' ? '#ffcf4a' : role(i) ? '#cbb5ff' : '#9dc1ff'}
              stroke="#15171b"
              strokeWidth={2.2}
            />
            <text className="rg-ink" x={p.x} y={p.y + 4} style={{ fill: '#15171b' }}>
              {role(i)}
            </text>
          </g>
        ))}
      </Stage>
      <Stats
        items={[
          ['Lines between people', String(now.lines)],
          ['Hands that repair', String(now.hands)],
          ['Over after', plural(now.minutes, 'minute')],
        ]}
      />
      <Say>
        <b>
          {!lead
            ? people > 8
              ? 'Everyone’s talking to everyone. Three of them restart the same server.'
              : 'It’s quieter with fewer people. But who decides?'
            : !voice || !notes
              ? 'Now there’s one line per person. But the phone keeps ringing, and nobody remembers what was tried at 7:12.'
              : now.hands < 3
                ? 'The roles are filled. Now you’re short of people who repair something.'
                : 'One leads, one talks, one writes. The others can finally work.'}
        </b>
      </Say>
    </>
  )
}

// ——— Nobody’s fault
export function NofaultSim({ set: _ }: { set: Sims['nofault'] }) {
  const [on, set] = useState<m.Lesson[]>(['scold']),
    now = m.evenings(on)
  return (
    <>
      <Goal now={{ gone: now.gone, told: now.told, days: now.days }} />
      <Head>
        Late at night, Lou deletes a database. Lou meant the test one. The two windows looked the same.
      </Head>
      <Picks
        label="What do you change?"
        items={m.lessons.map((l) => ({
          key: l.key,
          name: l.name,
          say: l.say,
          cost: l.days ? plural(l.days, 'day') : 'free',
        }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Crowd
        label={`100 tired evenings, ${now.gone} of them end badly.`}
        groups={[
          ['bad', now.gone, 'it happens again'],
          ['good', 100 - now.gone, 'nothing happens'],
        ]}
      />
      <Stats
        items={[
          ['Of 100 tired evenings', now.gone + ' end badly'],
          ['Near misses you hear about', now.told + ' a year'],
          ['Work', plural(now.days, 'day')],
        ]}
      />
      <Say>
        <b>
          {on.includes('scold')
            ? on.length === 1
              ? 'Lou will be careful, for about a week. And nobody will ever tell you about a near miss again.'
              : 'The measures help. But because of the warning, you won’t hear about the next hole.'
            : !on.length
              ? 'Nothing changed. The next tired person is waiting around the corner.'
              : now.gone > 5
                ? 'Better. But it still depends on somebody remembering something at 11 pm.'
                : 'Even if someone’s tired, distracted and in a hurry, it works out. That’s what you can build.'}
        </b>
      </Say>
    </>
  )
}

// ——— The concert of the year
export function FinaleSim({ set: _ }: { set: Sims['finale'] }) {
  const [on, set] = useState<m.Item[]>([]),
    now = m.concert(on),
    has = (k: m.Item) => on.includes(k)
  return (
    <>
      <Goal now={{ fans: now.fans, down: now.down, twice: now.twice, days: now.days }} />
      <Head>Saturday, 10 am: 400,000 fans, 50,000 tickets. And at 10:35, building A catches fire.</Head>
      <Picks
        label="Fifteen days are left. What do you build?"
        items={m.kit.map((k) => ({ key: k.key, name: k.name, say: k.say, cost: plural(k.days, 'day') }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Plot
        label="How much of what it could sell does the shop sell, minute by minute?"
        rows={[
          {
            name: 'Selling',
            hue: now.sold > 90 ? 'good' : 'bad',
            fill: true,
            at: now.line.map((x) => x * 100),
          },
        ]}
        top={110}
        unit="%"
        marks={[
          { x: 10 / 60, say: 'tickets' },
          { x: 45 / 60, say: 'fire' },
        ]}
        from="9:50"
        to="10:50"
        h={150}
      />
      <Bars
        label="Who gets the tickets?"
        rows={[
          { name: 'Fans', part: now.fans / 100, say: now.fans + '%', hue: 'good' },
          {
            name: 'Robots',
            part: ((now.sold / 100) * now.robots) / 100,
            say: Math.round((now.sold * now.robots) / 100) + '%',
            hue: 'bad',
          },
          { name: 'Not sold', part: 1 - now.sold / 100, say: 100 - now.sold + '%', hue: 'dim' },
        ]}
      />
      <Stats
        items={[
          ['Doors closed', plural(now.down, 'minute')],
          ['Charged twice', n0(now.twice)],
          ['Days', `${now.days} of 15`],
        ]}
      />
      <Say>
        <b>
          {!has('room') && !has('servers')
            ? 'At 10:00 and one second, it’s over. Everyone wants in at once.'
            : now.robots > 40
              ? has('puzzle') && !has('limit')
                ? 'Robots have been solving picture puzzles for years. People with poor eyesight haven’t.'
                : 'The shop is standing. But most of the tickets will be on sale elsewhere tonight, for five times the price.'
              : now.down > 5
                ? has('zones')
                  ? 'The other two buildings could take over. But nobody has ever practiced it, and that takes nine minutes.'
                  : 'It all went so well. Until 10:35.'
                : now.twice
                  ? 'So close. During the fire, 130 payments were sent twice.'
                  : now.days > 15
                    ? 'It holds. But you’d have needed more time than you have.'
                    : 'A wave, an army and a fire. And in the evening, Ana stands in the second row and sings along.'}
        </b>
      </Say>
    </>
  )
}
