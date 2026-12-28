import { useState } from 'react'
import { Power, Server } from 'lucide-react'
import { Goal, Hit, paint, Pick, plural, Reset, Say, Slide, Stage, Stats, Toggle } from './kit'
import { curve, place, World } from './Nets'
import { Bars, flip, Picks, Plot } from './Rig'
import { hour, n0 } from './Plans.tsx'
import { between } from './plans'
import * as m from './sketches'
import type { Sims } from './model'
import './night.css'

export function RemembersSim({ set: _ }: { set: Sims['remembers'] }) {
  const [where, put] = useState<m.Where>('inside'),
    [on, power] = useState([true, true, true, true]),
    [stores, hold] = useState([true, true]),
    [all, move] = useState(m.seated),
    fresh = () => (power([true, true, true, true]), hold([true, true]), move(m.seated())),
    dead = where === 'shared' && !stores.some(Boolean),
    lost = all.filter((g) => g.list === 'lost').length,
    off = on.filter((x) => !x).length + (where === 'shared' ? stores.filter((x) => !x).length : 0)
  const press = (i: number) => {
    const next = on.map((x, k) => (k === i ? false : x))
    power(next)
    move(m.leave(all, next, where))
  }
  return (
    <>
      <Goal now={{ off, lost: dead ? 12 : lost }} />
      <Pick<m.Where>
        label="Where’s the list of favorite stars?"
        options={[
          ['inside', 'In the server’s memory'],
          ['shared', 'In a shared store'],
          ['visitor', 'In the visitor’s browser'],
        ]}
        value={where}
        set={(w) => (put(w), fresh())}
      />
      <div className="nw-servers" role="group" aria-label="Four servers and their visitors">
        {on.map((x, i) => (
          <section key={i} data-off={!x || undefined}>
            <b>
              <Server /> Server {i + 1}
            </b>
            <p>
              {all
                .filter((g) => x && g.server === i)
                .map((g) => (
                  <span key={g.name} data-list={dead ? 'waits' : g.list}>
                    {g.name}
                  </span>
                ))}
            </p>
            <button
              onClick={() => press(i)}
              disabled={!x || on.filter(Boolean).length === 1}
              aria-label={`Switch off server ${i + 1}`}
            >
              <Power /> {x ? 'Switch off' : 'Off'}
            </button>
          </section>
        ))}
      </div>
      {where === 'shared' && (
        <div className="nw-servers two" role="group" aria-label="Two stores with the same lists">
          {stores.map((x, i) => (
            <section key={i} data-off={!x || undefined}>
              <b>Store {i + 1}</b>
              <small>all 12 lists</small>
              <button
                onClick={() => hold(stores.map((y, k) => (k === i ? !y : y)))}
                aria-label={`Switch ${x ? 'off' : 'on'} store ${i + 1}`}
              >
                <Power /> {x ? 'Switch off' : 'Switch on'}
              </button>
            </section>
          ))}
        </div>
      )}
      <Say>
        {dead
          ? 'Every server runs, and nobody can do anything. The store is the part that mustn’t fail.'
          : lost
            ? `${plural(lost, 'visitor')} had to start over. The new server has never seen them.`
            : !off
              ? 'Everything runs. Switch something off.'
              : where === 'visitor'
                ? 'Nobody lost anything. But you can’t take back what’s in somebody’s browser, and it has to stay small.'
                : 'The visitors have moved, and nobody has noticed.'}
      </Say>
      <Reset run={fresh} off={!off} />
    </>
  )
}

export function WhosaysSim({ set }: { set: Sims['whosays'] }) {
  const [shape, choose] = useState<m.Boss>('one'),
    [cut, snip] = useState(false),
    [dark, dim] = useState(!!set.dark),
    all = m.change(shape, cut, dark),
    able = all.filter((s) => s.wait !== null),
    slowest = Math.max(...able.map((s) => s.wait!), 0)
  return (
    <>
      <Goal now={{ able: able.length, slowest, clash: +(shape === 'each'), cut: +cut, dark: +dark }} />
      <Pick<m.Boss>
        label="Who may accept a change?"
        options={[
          ['one', 'Only Palma'],
          ['each', 'Everyone for themselves'],
          ['none', 'Any three together'],
        ]}
        value={shape}
        set={choose}
      />
      <World label="Which sites can change the catalog">
        {all
          .filter((s) => s.wait && s.wait > 1)
          .flatMap((s) =>
            m
              .change(shape, cut, dark)
              .filter((o) => o.site !== s.site && s.why.includes(o.site))
              .map((o) => (
                <path
                  key={s.site + o.site}
                  className="nw-way"
                  d={curve(place(s.site), place(o.site), 0.14)}
                />
              )),
          )}
        {all.map((s) => {
          const [x, y] = place(s.site)
          return (
            <g key={s.site} transform={`translate(${x} ${y})`}>
              <circle className="nw-site" data-ok={s.wait !== null} r="10" />
              <text className="nw-name" y={s.site === 'Palma' ? -16 : 26}>
                {s.site}
              </text>
            </g>
          )
        })}
      </World>
      <Toggle on={cut} set={snip}>
        The line to Cape is cut
      </Toggle>
      <Toggle on={dark} set={dim}>
        Palma has no power
      </Toggle>
      <Bars
        label="How long a change takes"
        rows={all.map((s) => ({
          name: s.site,
          part: s.wait === null ? 0 : s.wait / 190,
          say: s.wait === null ? 'can’t' : n0(s.wait) + ' ms',
          hue: s.wait === null ? 'bad' : s.wait < 100 ? 'good' : 'warm',
        }))}
      />
      <Say>
        {shape === 'each'
          ? 'Everyone’s quick, and everyone can go on. But two sites can change the same entry at once, and somebody has to sort that out later.'
          : able.length === 5
            ? shape === 'one'
              ? 'There’s one order for all changes, and it’s Palma’s. Far away, that means waiting.'
              : 'Nobody’s special. Every change asks the two nearest others.'
            : !able.length
              ? 'Nobody can change anything until there’s a new boss.'
              : `${all
                  .filter((s) => s.wait === null)
                  .map((s) => `${s.site} ${s.why}`)
                  .join(', and ')}. The others go on.`}
      </Say>
    </>
  )
}

export function DiskshareSim({ set: _ }: { set: Sims['diskshare'] }) {
  const [shape, choose] = useState<'own' | 'pool'>('own'),
    [night, staff] = useState(24),
    [day, rest] = useState(24),
    [cache, warm] = useState(30),
    d = m.shared(shape, night, day, cache),
    busy = Array.from({ length: 25 }, (_, h) => (h < 14 ? m.need.day : m.need.night)),
    have = Array.from({ length: 25 }, (_, h) =>
      h < 14 ? day : shape === 'own' && h < 14 + d.late ? day : night,
    )
  return (
    <>
      <Goal now={{ hours: d.hours, late: d.late, slow: d.slow, short: d.short }} />
      <Pick<'own' | 'pool'>
        label="Where are the 120 TB?"
        options={[
          ['own', 'On the servers’ own disks'],
          ['pool', 'In a shared storage'],
        ]}
        value={shape}
        set={choose}
      />
      <Slide label="Servers by day" value={day} set={rest} min={2} max={32} step={2} />
      <Slide label="Servers at night" value={night} set={staff} min={2} max={32} step={2} />
      {shape === 'pool' && (
        <Slide
          label="Found in the server’s cache"
          value={cache}
          set={warm}
          min={0}
          max={95}
          step={5}
          show={cache + '%'}
        />
      )}
      <Plot
        label="Servers that can work, and servers that are needed"
        rows={[
          { name: 'ready', at: have, hue: 'cool', fill: true },
          { name: 'needed', at: busy, hue: 'bad', dash: true },
        ]}
        top={34}
        from="06:00"
        to="06:00"
        marks={[{ x: 14 / 24, say: '20:00' }]}
      />
      <Stats
        items={[
          ['Server hours per day', n0(d.hours)],
          ['Files on the move', d.moves ? n0(d.moves) + ' TB' : 'none'],
          ['Ready at', d.late > 10 ? 'never' : hour(20 + d.late)],
          ['One read', d.slow + ' ms'],
        ]}
      />
      <Say>
        {d.short
          ? 'That isn’t enough. The dashed line has to stay inside the blue area.'
          : d.late
            ? `The new servers are empty, and ${n0(d.moves)} TB have to move first. By then, half of the night is over.`
            : shape === 'own' && day === night
              ? 'It works, and by day, most of the servers are bored.'
              : 'New servers can start right away, because there’s nothing to move. They only have to warm up their caches.'}
      </Say>
    </>
  )
}

const long = (min: number) => (min < 60 ? min + ' min' : +(min / 60).toFixed(1) + ' h')
export function BrainawaySim({ set }: { set: Sims['brainaway'] }) {
  const [away, leave] = useState(set.away ?? 30),
    [keep, hold] = useState(0),
    [skip, see] = useState(false),
    b = m.headless({ away, keep, skip })
  return (
    <>
      <Goal now={{ served: b.mean, away, stale: keep }} />
      <Slide
        label="The brain is away for"
        value={away}
        set={leave}
        min={0}
        max={300}
        step={30}
        show={long(away)}
      />
      <Slide
        label="A plan is valid for"
        value={keep}
        set={hold}
        min={0}
        max={360}
        step={30}
        show={keep ? long(keep) : 'one request'}
      />
      <Toggle on={skip} set={see}>
        The hands skip a server that doesn’t answer
      </Toggle>
      <Plot
        label="Requests that get an answer"
        rows={[{ name: 'answered', at: b.served, hue: b.mean > 99 ? 'good' : 'bad' }]}
        top={110}
        zones={away ? [{ from: b.from / m.span, to: b.to / m.span, hue: 'violet' }] : []}
        marks={[{ x: b.dies / m.span, say: 'server 7 dies' }]}
        from="20:00"
        to="04:00"
      />
      <Stats
        items={[
          ['Answered', b.mean.toFixed(1) + '%'],
          ['A withdrawn key still works for', keep ? 'up to ' + long(keep) : 'no time'],
        ]}
      />
      <Say>
        {b.served.includes(0)
          ? keep
            ? 'The plan ran out while the brain was still away. After that, the hands don’t dare to do anything.'
            : 'The hands ask before every single step. If the brain is away, everything stops.'
          : b.served.includes(90)
            ? 'The hands go on with the old plan. It still contains server 7, though, so every tenth request fails.'
            : 'The brain can be away, and nobody notices.'}
      </Say>
    </>
  )
}

export function CellularSim({ set: _ }: { set: Sims['cellular'] }) {
  const [k, cut] = useState(0),
    [mixed, shuffle] = useState(false),
    [bad, name] = useState(16),
    n = m.cellsOf[k],
    c = m.cells(n, mixed, bad)
  return (
    <>
      <Goal now={{ down: c.down, cells: n, mixed: +mixed }} />
      <Slide
        label="Number of cells"
        value={k}
        set={cut}
        max={5}
        show={mixed ? 'mixed' : String(n)}
        off={mixed}
      />
      <Toggle on={mixed} set={shuffle}>
        Everyone gets their own pair of servers
      </Toggle>
      <div className="nw-cells" role="img" aria-label={`${c.dead.size} of 12 servers are down`}>
        {Array.from({ length: m.racks }, (_, i) => (
          <i
            key={i}
            data-dead={c.dead.has(i) || undefined}
            style={{
              background: c.dead.has(i) ? undefined : paint(mixed ? 0 : Math.floor(i / (m.racks / n))),
            }}
          >
            <Server />
          </i>
        ))}
      </div>
      <Stage
        w={400}
        h={180}
        columns={12}
        label="48 users. Tap one to give them the poisoned request."
        live
      >
        {c.state.map((s, i) => (
          <Hit
            key={i}
            cell={i}
            label={`User ${i + 1}, ${s}`}
            on={i === bad}
            run={() => name(i)}
            at={`translate(${(i % 12) * 32 + 24} ${Math.floor(i / 12) * 42 + 24})`}
          >
            <circle r="13" className="nw-user" data-s={i === bad ? 'bad' : s} />
            {i === bad && <text className="nw-skull">!</text>}
          </Hit>
        ))}
      </Stage>
      <Stats
        items={[
          ['Servers down', c.dead.size + ' of 12'],
          ['Users without service', c.down + ' of 48'],
          ['Only slower', c.state.filter((s) => s === 'slow').length],
        ]}
      />
      <Say>
        {mixed
          ? `The poisoned request kills two servers. ${c.down < 2 ? 'Nobody else has exactly the same two, so everybody else still has one that works.' : `Only ${c.down - 1} other ${c.down > 2 ? 'users have' : 'user has'} exactly the same two.`}`
          : n === 1
            ? 'The request fails, is tried again on the next server, and kills that one, too. In the end, all twelve are down.'
            : `The poisoned request can only wander through its own cell. ${plural(c.down, 'user')} of 48 feel it.`}
      </Say>
    </>
  )
}

export function StartorderSim({ set: _ }: { set: Sims['startorder'] }) {
  const [soft, bend] = useState(() => m.holds.map(() => false)),
    b = m.boot(soft),
    spot = (name: string) => m.parts.find((p) => p.name === name)!,
    round = (name: string) => b.rounds.findIndex((r) => r.includes(name))
  return (
    <>
      <Goal now={{ up: b.up.length, soft: soft.filter(Boolean).length }} />
      <Stage w={400} h={290} label="Eight services. Tap an arrow to make it dashed." live>
        <defs>
          <marker
            id="nw-tip"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 0L8 4L0 8Z" fill="#8a8f98" />
          </marker>
        </defs>
        {m.holds.map(([a, c], i) => {
          const p = spot(a),
            q = spot(c),
            [dx, dy] = [q.x - p.x, q.y - p.y],
            cut = Math.min(36 / Math.abs(dx || 1e-9), 16 / Math.abs(dy || 1e-9)) + 0.02,
            [x1, y1, x2, y2] = [
              p.x + dx * cut,
              p.y + 14 + dy * cut,
              q.x - dx * (cut + 0.03),
              q.y + 14 - dy * (cut + 0.03),
            ]
          return (
            <Hit
              key={i}
              label={`${a} needs ${c}`}
              on={soft[i]}
              run={() => bend(soft.map((x, k) => (k === i ? !x : x)))}
            >
              <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="transparent" strokeWidth="24" />
              <path
                className="nw-need"
                data-soft={soft[i] || undefined}
                d={`M${x1} ${y1}L${x2} ${y2}`}
                markerEnd="url(#nw-tip)"
              />
            </Hit>
          )
        })}
        {m.parts.map((p) => {
          const r = round(p.name)
          return (
            <g
              key={p.name}
              transform={`translate(${p.x} ${p.y + 14})`}
              className="nw-part"
              data-up={r >= 0 || undefined}
            >
              <rect x="-36" y="-15" width="72" height="30" rx="9" />
              <text y="5">{p.name}</text>
              {r >= 0 && (
                <g transform="translate(34 -14)">
                  <circle r="9" />
                  <text y="4" className="n">
                    {r + 1}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </Stage>
      <Say>
        The power was out, and everything starts from zero.{' '}
        {b.up.length === 8
          ? `All eight are running after ${plural(b.rounds.length, 'step')}. The numbers show the order.`
          : `${b.up.length ? b.up.join(', ') + ' ' + (b.up.length > 1 ? 'run' : 'runs') : 'Nothing runs'}. The others wait for each other, and they’ll wait forever.`}
      </Say>
      <Reset run={() => bend(m.holds.map(() => false))} off={!soft.some(Boolean)} />
      <p className="nw-fine">
        A solid arrow means “I can’t start without it”. A dashed one means “I start with what I last
        knew”.
      </p>
    </>
  )
}

export function WallsketchSim({ set: _ }: { set: Sims['wallsketch'] }) {
  const [shape, choose] = useState<m.Shape>('boss'),
    [on, happen] = useState<m.Trouble[]>([]),
    [slowly, wait] = useState(false),
    w = m.wall(shape, on, slowly),
    ok = w.filter((s) => s.ok).length
  return (
    <>
      <Goal now={{ working: ok, troubles: on.length }} />
      <Pick<m.Shape>
        label="The sketch"
        options={[
          ['boss', 'One boss, one deputy'],
          ['cells', 'A cell per mountain'],
          ['votes', 'Three of five agree'],
        ]}
        value={shape}
        set={choose}
      />
      <Picks<m.Trouble>
        label="What happens tonight"
        items={m.troubles.map(([key, name]) => ({ key, name }))}
        on={on}
        flip={(k) => happen(flip(on, k))}
      />
      <Toggle on={slowly} set={wait}>
        New versions go to one site first
      </Toggle>
      <ul className="nw-five" aria-label="Can the telescopes work?">
        {w.map((s) => (
          <li key={s.site} data-ok={s.ok}>
            <b>{s.site}</b>
            <span>{s.say}</span>
          </li>
        ))}
      </ul>
      <Say>
        {ok === 5
          ? 'All five telescopes know what to look at.'
          : ok
            ? `${ok} of 5 know what to look at.`
            : 'All five telescopes stand still, and the sky is clear.'}
      </Say>
    </>
  )
}
export const far = between
