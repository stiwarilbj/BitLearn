import { Fragment, useState } from 'react'
import { Wrench } from 'lucide-react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Key, Log, Matrix, Picks, type Hue } from './Rig'
import { Cards, Garden } from './Garden'
import type { Sims } from './model'
import * as m from './cutting'
import './native.css'

// ——— Built for bad days
export function BaddaySim({ set: _ }: { set: Sims['badday'] }) {
  const [on, put] = useState<m.Habit[]>([]),
    day = m.badDay(on)
  return (
    <>
      <Goal now={{ lost: day.lost, changes: on.length }} />
      <Picks label="The program …" items={m.habits} on={on} flip={(k) => put(flip(on, k))} />
      <Cards
        label="Four moments of one day, and the orders that were lost"
        wide={128}
        list={day.parts.map((p) => ({
          key: p.key,
          name: p.at,
          hue: p.lost > 20 ? 'bad' : p.lost ? 'warm' : 'good',
          big: p.lost ? p.lost + ' lost' : 'fine',
          children: (
            <>
              <p>{p.name}</p>
              <Crowd
                label={`${p.lost} of ${p.open} orders are lost`}
                wide={10}
                groups={[
                  ['bad', p.lost ? Math.max(1, (40 * p.lost) / p.open) : 0],
                  ['good', 40 - (p.lost ? Math.max(1, (40 * p.lost) / p.open) : 0)],
                ]}
              />
            </>
          ),
        }))}
      />
      <Stats
        items={[
          ['Lost that day', day.lost],
          ['Changes to the program', on.length],
        ]}
      />
      <Row>
        <Reset run={() => put([])} off={!on.length} />
      </Row>
      <Say>
        {on.includes('many') && !on.includes('outside') ? (
          <b>
            Three copies help against the crowd. But each of them has its own memory, so many baskets are
            suddenly empty.
          </b>
        ) : day.lost <= 10 ? (
          <b>
            The machine still dies, and the crowd still comes. It’s just not a story anybody tells
            anymore.
          </b>
        ) : !on.length ? (
          <>
            One program on one machine, with every open basket in its memory. It’s going to be a long
            day.
          </>
        ) : on.includes('many') ? (
          <>The rest gets lost while a fourth copy is still starting, or while an old one is cut off.</>
        ) : (
          <>That helps a little. One copy still can’t serve four times its usual crowd.</>
        )}
      </Say>
    </>
  )
}

// ——— The train waits for everyone
export function TrainSim({ set: _ }: { set: Sims['train'] }) {
  const [r, change] = useState<m.Rails>({ teams: 3, own: false, shared: 0 }),
    now = m.rails(r),
    set = (x: Partial<m.Rails>) => change({ ...r, ...x }),
    end = 42,
    w = 330,
    x = (d: number) => 58 + (Math.min(end, d) / end) * w,
    step = 34,
    h = 30 + r.teams * step
  return (
    <>
      <Goal now={{ wait: now.wait, teams: r.teams, shared: r.shared }} />
      <Pick
        label="New versions go out"
        options={[
          ['together', 'all together, every seventh day'],
          ['own', 'per team, whenever something is done'],
        ]}
        value={r.own ? 'own' : 'together'}
        set={(v) => set({ own: v === 'own' })}
      />
      <Slide label="Teams" value={r.teams} set={(teams) => set({ teams })} min={1} max={6} />
      {r.own && (
        <Slide
          label="Changes that need two teams"
          value={r.shared}
          set={(shared) => set({ shared })}
          max={60}
          step={10}
          show={r.shared + '%'}
        />
      )}
      <figure className="ct-rails">
        <svg
          viewBox={`0 0 400 ${h}`}
          role="img"
          aria-label={`${now.list.length} changes of ${plural(r.teams, 'team')}, each as a line from done to live`}
        >
          {Array.from({ length: r.teams }, (_, t) => (
            <g key={t}>
              <text x="2" y={22 + t * step}>
                Team {t + 1}
              </text>
              <path className="ct-rail" d={`M58 ${18 + t * step}H390`} />
            </g>
          ))}
          {!r.own &&
            [...new Set(now.list.map((c) => c.live))].map((d) => (
              <path key={d} className="ct-go" d={`M${x(d)} 4V${h - 22}`} />
            ))}
          {now.list.map((c, i) => {
            const y = 13 + c.team * step + (i % 3) * 5
            return (
              <g key={i} className={c.bad ? 'bad' : c.both ? 'both' : ''}>
                <path className="ct-wait" d={`M${x(c.done)} ${y}H${x(c.live)}`} />
                <circle cx={x(c.done)} cy={y} r="3.2" />
              </g>
            )
          })}
          {[0, 7, 14, 21, 28, 35, 42].map((d) => (
            <text key={d} className="ct-day" x={x(d)} y={h - 4}>
              {d ? 'week ' + d / 7 : 'start'}
            </text>
          ))}
        </svg>
        <Key
          items={[
            ['done and waiting', 'cool'],
            ['broken', 'bad'],
            ...(r.own && r.shared ? [['needs two teams', 'violet'] as const] : []),
          ]}
        />
      </figure>
      <Stats
        items={[
          ['A change waits', now.wait.toFixed(1) + ' days'],
          ['Releases', now.trains],
          [r.own ? 'Longest wait' : 'Most in one release', r.own ? now.most + ' days' : now.most],
        ]}
      />
      <Say>
        {!r.own && r.teams > 4 ? (
          <b>
            With six teams, there’s nearly always one wagon that’s broken. The whole train stays, and
            next week it’s even longer.
          </b>
        ) : !r.own ? (
          <>
            Each line is a finished change that waits for the next train. A broken one keeps everybody in
            the station.
          </>
        ) : r.shared > 20 ? (
          <b>
            Now the waiting has moved into meetings. Teams are only independent if few changes need two
            of them.
          </b>
        ) : (
          <b>What’s done goes out. If something breaks, only one team has a bad day.</b>
        )}
      </Say>
    </>
  )
}

// ——— What is a rose?
export function ThreerosesSim({ set: _ }: { set: Sims['threeroses'] }) {
  const [knows, put] = useState(m.knowsAll),
    now = m.roses(knows)
  const tap = (i: number, j: number) => {
    const [f, p] = [m.facts[i].key, m.places[j].key]
    put({ ...knows, [p]: flip(knows[p], f) })
  }
  return (
    <>
      <Goal now={{ shared: now.shared.length, missing: now.missing.length }} />
      <Matrix
        label="Which facts each place keeps about a rose"
        rows={m.facts.map((f) => f.name)}
        cols={m.places.map((p) => p.name)}
        cell={(i, j) => {
          const f = m.facts[i].key,
            on = knows[m.places[j].key].includes(f)
          return { on, hue: now.shared.some((s) => s.key === f) ? 'warm' : 'good' }
        }}
        tap={tap}
      />
      <Cards
        label="What each place shows"
        list={m.places.map((p, j) => {
          const gone = p.needs.filter((f) => !knows[p.key].includes(f))
          return {
            key: p.key,
            name: p.name,
            hue: gone.length ? 'bad' : (['cool', 'good', 'violet'] as const)[j],
            children: (
              <ul className="ct-slip">
                {p.needs.map((f) => (
                  <li key={f} className={gone.includes(f) ? 'gone' : ''}>
                    {gone.includes(f) ? 'missing!' : m.facts.find((x) => x.key === f)!.show}
                  </li>
                ))}
                <li className="job">{p.job}</li>
              </ul>
            ),
          }
        })}
      />
      <Stats
        items={[
          ['Facts with several owners', now.shared.length],
          ['People to ask before a change', now.talks],
        ]}
      />
      <Row>
        <Reset run={() => put(m.knowsAll())} off={now.talks === 14} />
      </Row>
      <Say>
        {now.missing.length ? (
          <b>That was one too many. The card can’t do its job without it.</b>
        ) : now.shared.length === 1 ? (
          <b>
            Three small roses instead of a big one. Only the number is the same everywhere, so that
            people know they’re talking about the same bunch.
          </b>
        ) : (
          <>
            Everybody knows everything. If the florist wants to measure stems in inches, the shop and the
            courier have to be asked. Take away what a place doesn’t need.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Cut where it’s thin
const teams: Hue[] = ['cool', 'warm', 'violet'],
  byShelf = Object.fromEntries(m.jobs.map((j, i) => [j.key, (i % 3) as m.Side])),
  sideNames = ['blue', 'yellow', 'violet']
export function ThinlineSim({ set: _ }: { set: Sims['thinline'] }) {
  const [at, put] = useState<Record<string, m.Side>>(byShelf),
    now = m.slice(at)
  return (
    <>
      <Goal now={{ crossing: now.crossing, parts: now.parts, biggest: now.biggest }} />
      <Garden
        label="Nine jobs. The thicker a line, the more often two of them were changed together"
        h={252}
        spots={m.jobs.map((j) => ({
          ...j,
          hue: teams[at[j.key]],
          label: `${j.name}, now ${sideNames[at[j.key]]}`,
          run: () => put({ ...at, [j.key]: ((at[j.key] + 1) % 3) as m.Side }),
        }))}
        vines={m.pulls.map(([a, b, n]) => ({
          from: a,
          to: b,
          thick: 1 + n * 0.62,
          plain: true,
          hue: at[a] === at[b] ? 'dim' : 'bad',
          say: at[a] === at[b] ? undefined : String(n),
        }))}
      />
      <Bars
        label="How many changes cross a border"
        rows={[
          {
            name: 'Cross a border',
            part: now.crossing / now.all,
            say: `${now.crossing} of ${now.all}`,
            hue: now.crossing <= 10 ? 'good' : now.crossing < 40 ? 'warm' : 'bad',
          },
        ]}
      />
      <Row>
        <Reset run={() => put(byShelf)} off={at === byShelf} />
      </Row>
      <Say>
        {now.parts < 3 ? (
          <>One color is missing. {plural(now.biggest, 'job')} in one program is a lot for one team.</>
        ) : now.crossing <= 10 && now.biggest <= 4 ? (
          <b>The lines had known it all along. Nine out of ten changes now stay inside one program.</b>
        ) : now.biggest > 4 ? (
          <>Few lines are cut, because nearly everything is in one program. Spread it a little more.</>
        ) : (
          <>
            Tap a job to give it another color. Red lines are changes that need two teams. Try to keep
            the thick ones inside.
          </>
        )}
      </Say>
    </>
  )
}

// ——— It used to be free
const ms = (n: number) =>
  (n < 1 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US')) + ' ms'
export function ChattycallsSim({ set: _ }: { set: Sims['chattycalls'] }) {
  const [c, change] = useState<{ items: number; where: m.Reach; how: m.Asking }>({
      items: 30,
      where: 'same',
      how: 'one',
    }),
    now = m.phone(c),
    set = (x: Partial<typeof c>) => change({ ...c, ...x }),
    end = Math.max(now.ms, 4),
    rows = now.bars.slice(0, 31),
    h = 16 + rows.length * 6
  return (
    <>
      <Goal
        now={{ ms: now.ms, items: c.items, away: +(c.where !== 'same'), city: +(c.where === 'city') }}
      />
      <Pick
        label="The prices are in"
        options={m.reach.map((r) => [r.key, r.name] as const)}
        value={c.where}
        set={(where) => set({ where })}
      />
      <Pick
        label="The page asks"
        options={[
          ['one', 'for one price after the other'],
          ['six', 'for six at a time'],
          ['list', 'for all of them in one question'],
        ]}
        value={c.how}
        set={(how) => set({ how })}
      />
      <Slide
        label="Bouquets on the page"
        value={c.items}
        set={(items) => set({ items })}
        min={1}
        max={30}
      />
      <svg
        className="ct-calls"
        viewBox={`0 0 400 ${h}`}
        role="img"
        aria-label={`${now.calls} questions, one below the other, and when each of them was answered`}
      >
        {rows.map((b, i) => (
          <rect
            key={i}
            className={i ? (b.n > 1 ? 'many' : '') : 'first'}
            x={4 + (b.from / end) * 390}
            y={8 + i * 6}
            width={Math.max(1.6, ((b.to - b.from) / end) * 390)}
            height={b.n > 1 ? 5 : 4}
            rx="1.6"
          />
        ))}
      </svg>
      <Stats
        items={[
          ['The page is ready after', ms(now.ms)],
          ['Questions', now.calls],
          ['On the road', Math.round((100 * now.wait) / now.ms) + '%'],
        ]}
      />
      <Say>
        {c.where === 'same' ? (
          <>
            Asking inside the same program costs next to nothing, so nobody counts how often it happens.
            Now move the prices somewhere else.
          </>
        ) : now.ms > 1000 ? (
          <b>
            {now.calls} trips around the world. The prices themselves took {ms(0.1 * c.items)} to look
            up.
          </b>
        ) : c.how === 'list' ? (
          <b>Two trips, whatever the page shows. That’s the kind of question that survives a border.</b>
        ) : c.how === 'six' ? (
          <>Six at a time makes it shorter. It’s still {plural(now.calls, 'trip')} that can go wrong.</>
        ) : (
          <>
            Nothing in the code has changed, only the place. Nearly all of the time is now spent on the
            road.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Walls before houses
export function WallsSim({ set: _ }: { set: Sims['walls'] }) {
  const [desks, put] = useState<number[]>([]),
    now = m.plan(desks),
    name = (k: string) => m.rooms.find((r) => r.key === k)!.name
  return (
    <>
      <Goal now={{ broken: now.broken, days: now.days, desks: desks.length }} />
      <Garden
        label="Five rooms in one program, and who reaches into whose drawers"
        h={264}
        zones={[{ x: 6, y: 2, w: 388, h: 260, name: 'One program' }]}
        spots={m.rooms.map((r) => ({
          ...r,
          y: r.y + 10,
          w: 92,
          sub: `changes ${r.moves} times`,
          hue: now.free.some((f) => f.key === r.key) ? 'good' : r.moves > 30 ? 'warm' : ('plain' as Hue),
        }))}
        vines={m.grabs.map(([from, to], i) => ({
          from,
          to,
          hue: desks.includes(i) ? 'good' : 'bad',
          dash: desks.includes(i),
          thick: desks.includes(i) ? 2.4 : 3.2,
          bend: from === 'stock' && to === 'route' ? 16 : from === 'route' && to === 'stock' ? 16 : 0,
        }))}
      />
      <div className="ct-doors" role="group" aria-label="Eight shortcuts">
        <span>From now on, ask at the desk:</span>
        {m.grabs.map(([a, b], i) => (
          <button key={i} aria-pressed={desks.includes(i)} onClick={() => put(flip(desks, i))}>
            {name(a)} → {name(b)}
          </button>
        ))}
      </div>
      <Stats
        items={[
          ['Work', plural(now.days, 'day')],
          ['Breaks somewhere else', now.broken + ' times a year'],
        ]}
      />
      <Say>
        {!desks.length ? (
          <>
            A red line reaches straight into another room’s tables. Whenever that room changes, somebody
            else may stop working. Which lines are worth the work?
          </>
        ) : now.broken <= 7 ? (
          <b>
            Not every wall matters. These rooms can now be rebuilt in peace, and could even move out one
            day.
          </b>
        ) : (
          <>
            {plural(desks.length, 'shortcut')} less. Look at the rooms that change often, and at who
            depends on them.
          </>
        )}
      </Say>
    </>
  )
}

// ——— A vine around the old tree
export function VineSim({ set: _ }: { set: Sims['vine'] }) {
  const [t, put] = useState(m.tree),
    now = m.trunk(t)
  return (
    <>
      <Goal now={{ old: now.old, moved: now.moved, hurt: t.hurt }} />
      <div className="ct-tree">
        <svg
          viewBox="0 0 120 210"
          role="img"
          aria-label={`${Math.round(now.old)}% still goes to the old program`}
        >
          <ellipse cx="60" cy="202" rx="46" ry="6" className="ground" />
          <g style={{ opacity: 0.25 + (0.75 * now.old) / 100 }}>
            <path className="wood" d="M46 202V84H74V202Z" />
            <circle className="crown" cx="60" cy="58" r="40" />
          </g>
          {m.paths.map((p, i) => {
            const y = 190 - i * 20,
              part = t.at[p.key]
            return part ? (
              <g key={p.key} className={m.ill(t, p.key) ? 'ill' : ''}>
                <path className="vine" d={`M42 ${y}Q60 ${y - 16} 78 ${y - 10}`} />
                {part === 100 && <circle className="bud" cx={i % 2 ? 84 : 38} cy={y - 8} r="8" />}
              </g>
            ) : null
          })}
          {now.moved === 6 && <circle className="bloom" cx="60" cy="54" r="30" />}
        </svg>
        <div role="group" aria-label="Six paths, and which program answers them">
          {m.paths.map((p) => {
            const at = t.at[p.key],
              ill = m.ill(t, p.key)
            return (
              <p key={p.key} className={ill ? 'ill' : ''}>
                <code>{p.key}</code>
                <span role="group" aria-label={p.key}>
                  {([0, 5, 100] as const).map((v) => (
                    <button
                      key={v}
                      aria-pressed={at === v}
                      aria-label={`${p.key}: ${v}% to the new program`}
                      onClick={() => at !== v && put(m.graft(t, p.key, v))}
                    >
                      {v}%
                    </button>
                  ))}
                </span>
                {ill && (
                  <button
                    className="fix"
                    onClick={() => put(m.mend(t, p.key))}
                    aria-label={'Repair ' + p.key.slice(1)}
                  >
                    <Wrench aria-hidden /> Repair
                  </button>
                )}
              </p>
            )
          })}
        </div>
      </div>
      <Stats
        items={[
          ['Old program', Math.round(now.old) + '%'],
          ['Steps', t.weeks],
          ['People who saw an error', t.hurt],
        ]}
      />
      {!!t.log.length && <Log label="What happened" items={t.log.map((say) => ({ say }))} />}
      <Row>
        <Reset run={() => put(m.tree())} off={!t.weeks} />
      </Row>
      <Say>
        {now.moved === 6 ? (
          <b>
            Nobody asks the old program anymore. You can switch it off, and there was never a night when
            everything had to work at once.
          </b>
        ) : t.weeks ? (
          <>
            Each path moves on its own, and can move back. A small share first shows the mistakes while
            they’re still cheap.
          </>
        ) : (
          <>
            Everything still goes to the old program. Choose a path, and send a part of it to the new
            one.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: cut the flower shop
const oneShop = Object.fromEntries(m.tasks.map((t) => [t.key, 0]))
export function CutshopSim({ set: _ }: { set: Sims['cutshop'] }) {
  const [at, put] = useState<Record<string, number>>(oneShop),
    now = m.flowerShop(at),
    names = ['A', 'B', 'C', 'D', 'E']
  return (
    <>
      <Goal now={{ wait: now.wait, ms: now.ms, care: now.care, waste: now.waste }} />
      <div className="ct-board" role="group" aria-label="Eleven jobs and the program each one lives in">
        {m.crews.map((c) => (
          <Fragment key={c.key}>
            <h4>{c.name}</h4>
            <div>
              {m.tasks
                .filter((t) => t.crew === c.key)
                .map((t) => (
                  <button
                    key={t.key}
                    className={c.hue}
                    aria-label={`${t.name}, in program ${names[at[t.key]]}`}
                    onClick={() => put({ ...at, [t.key]: (at[t.key] + 1) % 5 })}
                  >
                    {t.name}
                    <b>{names[at[t.key]]}</b>
                  </button>
                ))}
            </div>
          </Fragment>
        ))}
      </div>
      <div className="ct-parts" role="img" aria-label={`${now.count} programs and the jobs in them`}>
        {now.parts.map((p, i) => (
          <section key={i} className={p.length ? '' : 'none'}>
            <h4>{names[i]}</h4>
            {p.map((t) => (
              <i key={t.key} className={m.crews.find((c) => c.key === t.crew)!.hue}>
                {t.name}
              </i>
            ))}
          </section>
        ))}
      </div>
      <Bars
        label="What this cut costs"
        rows={[
          {
            name: 'Changes that wait',
            part: now.wait / 24,
            limit: 8 / 24,
            say: `${now.wait} a month`,
            hue: now.wait <= 8 ? 'good' : 'bad',
          },
          {
            name: 'One order takes',
            part: now.ms / 240,
            limit: 150 / 240,
            say: now.ms + ' ms',
            hue: now.ms <= 150 ? 'good' : 'bad',
          },
          {
            name: 'Care',
            part: now.care / 8,
            limit: 6 / 8,
            say: `${now.care} days a month`,
            hue: now.care <= 6 ? 'good' : 'bad',
          },
          {
            name: 'Memory for nothing',
            part: now.waste / 300,
            say: now.waste + ' GB',
            hue: now.waste < 100 ? 'good' : 'warm',
          },
        ]}
      />
      <Row>
        <Toggle on={now.count > 1} set={(on) => put(on ? bySplit : oneShop)}>
          Every team gets a program
        </Toggle>
        <Reset run={() => put(oneShop)} off={now.count === 1} />
      </Row>
      <Say>
        {now.count === 1 ? (
          <>
            Everything in one program is quick and easy to look after. But four teams keep getting in
            each other’s way.
          </>
        ) : now.wait <= 8 && now.ms <= 150 && now.care <= 6 ? (
          <b>
            Every limit is kept. It isn’t the only cut that works, and it doesn’t need as many programs
            as there are jobs.
          </b>
        ) : now.ms > 150 ? (
          <>
            Now an order makes {plural((now.ms - 70) / 8, 'trip')} through the network. Which jobs talk
            all the time?
          </>
        ) : (
          <>Closer. Look at the mark on each bar.</>
        )}
      </Say>
    </>
  )
}
const bySplit = Object.fromEntries(
  m.tasks.map((t) => [t.key, m.crews.findIndex((c) => c.key === t.crew)]),
)
