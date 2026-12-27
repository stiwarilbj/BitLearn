import { useMemo, useState } from 'react'
import { Undo2 } from 'lucide-react'
import { Do, Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars, Key, short } from './Rig'
import { Part, Side, Source } from './Reef'
import { Beads, Facts, Movers } from './Cast'
import { Shifts, Theater } from '../read/Strings'
import type { Sims } from './model'
import { dice } from './goal'
import * as m from './weave'

const many = (n: number) => n.toLocaleString('en-US')
const two = ['Ivo', 'Mara']

// ——— Two hands, one puppet
export function WeaveSim({ set: _ }: { set: Sims['weave'] }) {
  const [way, go] = useState<number[]>([]),
    [seen, collect] = useState<string[]>([])
  const made = two.map((_, i) => way.filter((x) => x === i).length),
    over = way.length === 4,
    key = way.join('')
  const move = (i: number) => {
    const next = [...way, i]
    go(next)
    if (next.length === 4 && !seen.includes(next.join(''))) collect([...seen, next.join('')])
  }
  return (
    <>
      <Goal now={{ seen: seen.length }} />
      <Theater
        label={`The fox ${['isn’t there yet', 'is on stage', 'shouts Boo!'][made[0]]}, the king ${['isn’t there yet', 'sits', 'lies on the floor'][made[1]]}.`}
        roles={[
          { who: 'fox', hand: 'Ivo', gone: !made[0], say: made[0] === 2 ? 'Boo!' : undefined },
          { who: 'king', hand: 'Mara', gone: !made[1], lies: made[1] === 2 },
        ]}
      />
      <Movers
        go={move}
        list={m.script.map((s, i) => ({
          name: s.name,
          next: s.moves[made[i]] ?? 'Done for tonight',
          off: made[i] === 2,
        }))}
      />
      <Row>
        <Beads names={two} way={way} total={4} />
        <Reset run={() => go([])} off={!way.length} name="Next show" />
      </Row>
      <ul className="ct-posters" aria-label="Shows you’ve seen">
        {range(6).map((i) =>
          seen[i] ? (
            <li key={i} className={seen[i] === key ? 'now' : ''}>
              <Beads names={two} way={[...seen[i]].map(Number)} />
              <span>{m.thought([...seen[i]].map(Number))}</span>
            </li>
          ) : (
            <li key={i} className="none">
              not seen yet
            </li>
          ),
        )}
      </ul>
      <Say>
        {seen.length === 6 ? (
          <b>
            Six shows from the same two scripts, and only two of them make sense. Nobody made a mistake.
            Nobody said who goes first, either.
          </b>
        ) : over ? (
          <>The audience: {m.thought(way)} Start the next show and try another order.</>
        ) : (
          <>Ivo and Mara each follow their own script from top to bottom. You decide who’s next.</>
        )}
      </Say>
    </>
  )
}

// ——— One visitor too few
export function DoorcountSim({ set: _ }: { set: Sims['doorcount'] }) {
  const [each, change] = useState(3),
    [past, go] = useState<m.Hall[]>([m.hall(3)])
  const h = past.at(-1)!,
    lost = h.inside - h.wall,
    ends = useMemo(() => m.evenings(each), [each])
  return (
    <>
      <Goal now={{ inside: h.inside, wall: h.wall }} />
      <Facts
        list={[
          { name: 'On the wall', say: h.wall, hue: 'hot' },
          { name: 'Really inside', say: h.inside, hue: lost ? 'bad' : 'good' },
          ...h.doors.map((d, i) => ({
            name: two[i] + ' has in mind',
            who: two[i],
            say: d.head === null ? '–' : `${d.head}, so I’ll write ${d.head + 1}`,
          })),
        ]}
      />
      <Movers
        go={(i) => go([...past, m.count(h, i)])}
        list={h.doors.map((d, i) => ({
          name: two[i],
          next: !d.left
            ? 'Nobody else is coming'
            : d.head === null
              ? 'Read the wall'
              : `Write ${d.head + 1}`,
          note: d.left ? `${plural(d.left, 'visitor')} at this door` : undefined,
          off: !d.left,
        }))}
      />
      <Row>
        <Do run={() => go(past.slice(0, -1))} off={past.length < 2}>
          <Undo2 /> One move back
        </Do>
        <Reset run={() => go([m.hall(each)])} off={past.length < 2} />
      </Row>
      <Slide
        label="Visitors at each door"
        value={each}
        min={1}
        max={4}
        set={(n) => {
          change(n)
          go([m.hall(n)])
        }}
      />
      <Say>
        {h.doors.some((d) => d.left) ? (
          lost > 0 ? (
            <>
              <b>{plural(lost, 'visitor')} already missing.</b> Whoever writes an old thought on the wall
              wipes out everything that happened since.
            </>
          ) : (
            <>Every visitor takes two moves: read the number, then write the next one.</>
          )
        ) : (
          <>
            {lost ? <b>{plural(lost, 'visitor')} got lost, and nobody miscounted.</b> : <>All there.</>}{' '}
            With {each} at each door, the wall can end up with anything from {ends[0]} to {ends.at(-1)}.
          </>
        )}
      </Say>
    </>
  )
}

// ——— How many shows are there?
export function HowshowsSim({ set: _ }: { set: Sims['howshows'] }) {
  const [ivo, setIvo] = useState(4),
    [mara, setMara] = useState(4),
    [pim, setPim] = useState(0),
    [chunk, tie] = useState(1),
    [at, look] = useState<[number, number] | null>(null)
  const [a, b, c] = [ivo, mara, pim].map((n) => m.pieces(n, chunk)),
    total = m.shuffles(a, b, c),
    spot = at && at[0] <= a && at[1] <= b ? at : [a, b],
    here = m.shuffles(spot[0], spot[1]),
    size = Math.min(46, 372 / (a + 1)),
    tall = Math.min(30, 270 / (b + 1)),
    left = 200 - ((a + 1) * size) / 2
  return (
    <>
      <Goal now={{ ivo, mara, shows: Number(total) }} />
      <Side wide={300}>
        <Slide label="Ivo’s moves" value={ivo} set={setIvo} min={1} max={10} />
        <Slide label="Mara’s moves" value={mara} set={setMara} min={1} max={10} />
        <Slide label="Pim’s moves" value={pim} set={setPim} max={10} />
        <Slide
          label="Moves tied together"
          value={chunk}
          set={tie}
          min={1}
          max={5}
          show={chunk === 1 ? 'none' : `${chunk} at once`}
        />
      </Side>
      <Stage
        h={(b + 1) * tall + 24}
        label="How many ways lead to each point. To the right: Ivo’s moves. Up: Mara’s moves."
        columns={a + 1}
      >
        {range(b + 1).map((r) => {
          const y = b - r
          return range(a + 1).map((x) => {
            const n = m.shuffles(x, y),
              on = x === spot[0] && y === spot[1]
            return (
              <Hit
                key={x + '-' + y}
                label={`${x} moves by Ivo, ${y} by Mara: ${n} ways`}
                run={() => look([x, y])}
                on={on}
                cell={r * (a + 1) + x}
              >
                <rect
                  x={left + x * size}
                  y={4 + r * tall}
                  width={size - 2}
                  height={tall - 2}
                  rx={5}
                  fill={on ? '#ffcf4a' : 'var(--shade)'}
                  stroke={on ? '#15171b' : 'var(--line)'}
                  strokeWidth={1.6}
                />
                <text
                  x={left + x * size + (size - 2) / 2}
                  y={4 + r * tall + tall / 2 + 3}
                  textAnchor="middle"
                  fontSize={Math.min(12, size / 2.7)}
                  fontWeight={600}
                  style={on ? { fill: '#15171b' } : undefined}
                >
                  {n < 10000n ? String(n) : short(Number(n))}
                </text>
              </Hit>
            )
          })
        })}
      </Stage>
      <Stats
        items={[
          ['Different shows', total.toLocaleString('en-US')],
          ['One rehearsal a minute', m.howLong(total, 60)],
          ['A computer, a million a second', m.howLong(total, 1e-6)],
        ]}
      />
      <Say>
        {spot[0] === a && spot[1] === b ? (
          pim ? (
            <>The map only has room for Ivo and Mara. Pim multiplies everything once more.</>
          ) : chunk > 1 ? (
            <>
              {chunk} moves that nobody can get in between count as <b>one</b>. That’s what the next unit
              is about.
            </>
          ) : (
            <>
              Every number is the sum of the one to its left and the one below. Tap one to see how many
              ways lead there.
            </>
          )
        ) : (
          <>
            {spot[0]} by Ivo and {spot[1]} by Mara: <b>{here.toLocaleString('en-US')}</b>
            {spot[0] && spot[1] ? (
              <>
                {' '}
                = {many(Number(m.shuffles(spot[0] - 1, spot[1])))} +{' '}
                {many(Number(m.shuffles(spot[0], spot[1] - 1)))}. The last move was made by one of them.
              </>
            ) : (
              <>. With only one person, there’s only one way.</>
            )}
          </>
        )}
      </Say>
    </>
  )
}

// ——— It worked a thousand times
const chance = (x: number) =>
  x > 0.9995 ? 'over 99.9%' : x < 0.0005 ? 'under 0.1%' : (x * 100).toFixed(x > 0.1 ? 0 : 1) + '%'
export function LuckystreakSim({ set: _ }: { set: Sims['luckystreak'] }) {
  const [gap, widen] = useState(4),
    [season, sell] = useState(6),
    [seed, again] = useState(1)
  const p = m.unlucky(m.gaps[gap]),
    shows = 10 ** season,
    calm = m.allGood(p, 1000),
    storm = 1 - m.allGood(p, shows)
  const dots = useMemo(() => {
    const roll = dice(seed * 7919)
    return range(1000).map(() => roll() < p)
  }, [p, seed])
  const bad = dots.filter(Boolean).length
  return (
    <>
      <Goal now={{ calm: calm * 100, storm: storm * 100, season: shows }} />
      <Slide
        label="Gap between reading and writing"
        value={gap}
        set={widen}
        max={5}
        show={m.gaps[gap] + ' ms'}
      />
      <Part name="1,000 rehearsals">
        <div
          className="ct-dots"
          role="img"
          aria-label={bad ? `${bad} of 1,000 rehearsals went wrong` : 'All 1,000 rehearsals went well'}
        >
          {dots.map((d, i) => (
            <i key={i} className={d ? 'bad' : undefined} />
          ))}
        </div>
      </Part>
      <Row>
        <Do run={() => again((n) => n + 1)}>Rehearse another 1,000</Do>
      </Row>
      <Slide label="Shows in a season" value={season} set={sell} min={3} max={8} show={many(shows)} />
      <Bars
        label="Rehearsals and the season"
        rows={[
          {
            name: 'All rehearsals go well',
            part: calm,
            say: chance(calm),
            hue: 'good',
          },
          { name: 'The season has a bad show', part: storm, say: chance(storm), hue: 'bad' },
        ]}
      />
      <Say>
        {calm > 0.9 && storm > 0.99 ? (
          <>
            <b>The rehearsals look perfect, and the bad night is as good as certain.</b> Around{' '}
            {many(Math.round(p * shows))} of {many(shows)} shows will lose a visitor.
          </>
        ) : bad ? (
          <>
            {plural(bad, 'rehearsal')} went wrong. You’d notice that before anyone buys a ticket, which
            is lucky.
          </>
        ) : (
          <>Not one red dot. Does that mean it’s safe?</>
        )}
      </Say>
    </>
  )
}

// ——— Check, then grab
const scenes = {
  seat: ['The last seat', 'look', 'sit down', 'Two people on one chair'],
  ticket: ['The last ticket', 'look', 'sell it', 'One ticket, sold twice'],
  coupon: ['A coupon', 'is it used?', 'cross it out', 'The coupon counts twice'],
} as const
export function GapfinderSim({ set: _ }: { set: Sims['gapfinder'] }) {
  const [scene, play] = useState<keyof typeof scenes>('seat'),
    [gap, widen] = useState(2),
    [start, move] = useState(7),
    [one, join] = useState(false),
    [crashes, note] = useState<string[]>([])
  const [, look, grab, bad] = scenes[scene],
    ivo = m.visit(3, one ? 0 : gap),
    mara = m.visit(start, one ? 0 : gap),
    double = !one && m.bothGet(ivo, mara),
    apart = one && start === 3 ? 0.4 : 0,
    here = `${start} ${gap}`
  const was = crashes.includes(here)
  if (double && !was) note([...crashes, here])
  const bars = (v: m.Pair, shift = 0) =>
    one
      ? [{ from: v.look + shift, to: v.look + shift + 0.4, kind: 'hot' as const }]
      : [
          { from: v.look, to: v.look + 0.15, kind: 'done' as const },
          { from: v.look + 0.15, to: v.grab, kind: 'wait' as const, say: 'thinks' },
          { from: v.grab, to: v.grab + 0.15, kind: double ? ('bad' as const) : ('hot' as const) },
        ]
  return (
    <>
      <Goal now={{ crash: +was, one: +one, double: +double }} />
      <Pick
        label="What’s it about?"
        options={(Object.keys(scenes) as (keyof typeof scenes)[]).map((k) => [k, scenes[k][0]] as const)}
        value={scene}
        set={play}
      />
      <Shifts
        label={`Ivo looks at second 3, Mara at second ${start}.`}
        rows={[
          { name: 'Ivo', bars: bars(ivo) },
          { name: 'Mara', bars: bars(mara, apart) },
        ]}
        end={12}
        unit="s"
      />
      <Slide label="Mara comes at" value={start} set={move} max={9} step={0.5} show={start + ' s'} />
      <Slide
        label={`From “${look}” to “${grab}”`}
        value={gap}
        set={widen}
        min={0.5}
        max={4}
        step={0.5}
        show={gap + ' s'}
      />
      <Row>
        <Toggle on={one} set={join}>
          Both in one single move
        </Toggle>
      </Row>
      <Part name="If Mara comes at a random moment">
        <Bars
          label="When Mara comes at a random moment"
          rows={[
            {
              name: 'Goes wrong',
              part: one ? 0 : m.risk(3, gap),
              say: Math.round(one ? 0 : m.risk(3, gap) * 100) + '%',
              hue: 'bad',
            },
          ]}
        />
      </Part>
      <Say>
        {double ? (
          <>
            <b>{bad}.</b> When Mara looked, everything was still fine. A moment later, it isn’t, and Mara
            never finds out.
          </>
        ) : one ? (
          <>
            {was ? 'The same moment, and this time it works. ' : ''}Whoever is second gets “sorry”.
            There’s no gap left to slip into.
          </>
        ) : (
          <>Lucky. One of them was done before the other one looked. Move Mara a bit closer to Ivo.</>
        )}
      </Say>
    </>
  )
}

// ——— What belongs to whom?
export function WhosharesSim({ set: _ }: { set: Sims['whoshares'] }) {
  const [r, put] = useState<m.Rooms>({ count: true, person: true, total: true })
  const now = useMemo(() => m.rooms(r), [r]),
    code = m.doors(r),
    shared = +r.count + +r.person + +r.total
  return (
    <>
      <Goal now={{ right: now.right, orders: Number(now.orders), shared }} />
      <Row>
        <Toggle on={r.count} set={(count) => put({ ...r, count })}>
          One <code>count</code> for both
        </Toggle>
        <Toggle on={r.person} set={(person) => put({ ...r, person })}>
          One <code>person</code> for both
        </Toggle>
        <Toggle on={r.total} set={(total) => put({ ...r, total })}>
          Both write into <code>total</code>
        </Toggle>
      </Row>
      <Source lang="python" name="The door program" code={code} was={code} set={() => {}} />
      <Bars
        label="Ivo and Mara both run this, with two visitors each"
        rows={[
          {
            name: 'Counts 4',
            part: now.right / 100,
            say: (now.right > 99.9 || now.right === 0 ? now.right : now.right.toFixed(0)) + '%',
            hue: now.right === 100 ? 'good' : 'warm',
          },
        ]}
      />
      <Stats
        items={[
          ['Possible orders', now.orders.toLocaleString('en-US')],
          ['Possible results', now.ends.join(', ')],
        ]}
      />
      <Say>
        {!shared ? (
          <b>
            Nothing is shared while they count. Each of them hands back a number, and one person adds the
            two up. Hardly any orders are left, and all of them are right.
          </b>
        ) : now.right === 100 ? (
          <>
            Always right, but it takes a proof to believe it. A thing that isn’t shared doesn’t need one.
          </>
        ) : (
          <>
            The same program, and it counts {listOr(now.ends)}. Every shared name is a place where the
            other one can get in between.
          </>
        )}
      </Say>
    </>
  )
}
const listOr = (all: string[]) =>
  all.length < 2 ? all[0] : all.slice(0, -1).join(', ') + ' or ' + all.at(-1)

// ——— Every possible show
export function AllshowsSim({ set: _ }: { set: Sims['allshows'] }) {
  const [play, choose] = useState<m.Play>('doors'),
    [safe, lock] = useState(false),
    [at, tap] = useState(-1),
    [found, note] = useState(false)
  const map = useMemo(() => m.worlds(play, safe), [play, safe]),
    code = m.text(play, safe)
  const spots = useMemo(() => {
    // Spots after the same number of moves by each of the two share a place. They stand next to each other.
    const groups = new Map<string, number[]>()
    map.spots.forEach((s, i) => {
      const k = s.at.join()
      groups.set(k, [...(groups.get(k) ?? []), i])
    })
    const [w, h] = [0, 1].map((k) => Math.max(...map.spots.map((s) => s.at[k])))
    const deep = w + h,
      step = Math.min(38, 300 / Math.max(deep, 1))
    return {
      h: deep * step + 58,
      at: map.spots.map((s, i) => {
        const g = groups.get(s.at.join())!,
          k = g.indexOf(i) - (g.length - 1) / 2
        return [
          200 + ((s.at[1] - s.at[0]) * 300) / (w + h + 1) + k * (g.length > 3 ? 20 : 26) + (h - w) * 0,
          20 + (s.at[0] + s.at[1]) * step,
        ]
      }),
    }
  }, [map])
  const way = at >= 0 && at < map.spots.length ? m.wayTo(map, at) : [],
    bad = map.spots.filter((s) => s.end === 'bad').length,
    end = map.spots.filter((s) => s.end)
  const pick = (i: number) => {
    tap(i === at ? -1 : i)
    if (map.spots[i].end === 'bad') note(true)
  }
  return (
    <>
      <Goal now={{ bad, found: +found, spots: map.spots.length }} />
      <Pick
        label="Program"
        options={(Object.keys(m.plays) as m.Play[]).map((k) => [k, m.plays[k].name] as const)}
        value={play}
        set={(k) => {
          choose(k)
          tap(-1)
          note(false)
          lock(false)
        }}
      />
      <Source lang="python" name={m.plays[play].name} code={code} was={code} set={() => {}} />
      <Row>
        <Toggle
          on={safe}
          set={(on) => {
            lock(on)
            tap(-1)
          }}
        >
          Only with the crown on your head
        </Toggle>
      </Row>
      <figure>
        <Stage
          h={spots.h}
          label={`All ${map.spots.length} situations of this program. Tap one to see how to get there.`}
          columns={map.spots.length}
        >
          <g className="ct-map">
            {map.ways.map((w, i) => {
              const [a, b] = [spots.at[w.from], spots.at[w.to]],
                k = way.indexOf(w.to),
                on = k > 0 && way[k - 1] === w.from
              return (
                <path
                  key={i}
                  className={'way' + (on ? ' on' : way.length > 1 ? ' off' : '')}
                  d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}
                  stroke={w.by ? '#12a66a' : '#3f7de8'}
                />
              )
            })}
            {map.spots.map((s, i) => (
              <Hit
                key={i}
                cell={i}
                on={i === at}
                run={() => pick(i)}
                label={
                  (s.end ? `Ending ${s.text}, ${s.end === 'good' ? 'right' : 'wrong'}` : 'Situation') +
                  ` after ${s.at[0]} moves by Ivo and ${s.at[1]} by Mara`
                }
              >
                <g className={['spot', s.end ?? '', i === at ? 'on' : ''].join(' ')}>
                  <circle cx={spots.at[i][0]} cy={spots.at[i][1]} r={s.end ? 11 : 6.5} />
                  {s.end && (
                    <text
                      x={spots.at[i][0]}
                      y={spots.at[i][1] + 26}
                      textAnchor="middle"
                      fontSize={12}
                      fill="var(--ink)"
                    >
                      {s.text.slice(0, 14)}
                    </text>
                  )}
                </g>
              </Hit>
            ))}
          </g>
        </Stage>
        <Key
          items={[
            ['Ivo moves', 'cool'],
            ['Mara moves', 'good'],
          ]}
        />
      </figure>
      {way.length > 1 && <Beads names={map.names} way={way.slice(1).map((i) => map.spots[i].by)} />}
      <Stats
        items={[
          ['Situations', map.spots.length],
          ['Good endings', end.length - bad],
          ['Bad endings', bad],
        ]}
      />
      <Say>
        {at >= 0 && map.spots[at]?.end === 'bad' ? (
          <>
            <b>This is one way to get there.</b> Follow the letters: somebody was interrupted at the
            worst possible moment.
          </>
        ) : safe ? (
          <>
            {map.spots.length} situations, and none of them ends badly. That isn’t luck: these are{' '}
            <b>all</b> there are.
          </>
        ) : (
          <>Every circle is one situation, and every line is one move. Tap a red one at the bottom.</>
        )}
      </Say>
    </>
  )
}
