import { useMemo, useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Grid, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './swarm'
import type { Sims } from './model'
import './night.css'

const crowds = [50, 200, 500, 1000]
export function RumorroundSim({ set: _ }: { set: Sims['rumorround'] }) {
  const [c, size] = useState(1),
    [friends, more] = useState(2),
    [lost, lose] = useState(0),
    [seed, again] = useState(1),
    [r, go] = useState(() => m.rumor(crowds[1])),
    start = (n = c) => {
      again(seed + 1)
      go(m.rumor(crowds[n]))
    },
    step = (x: m.Rumor) => m.tell(x, { friends, lost: lost / 100, seed }),
    knows = r.knows.filter(Boolean).length,
    all = knows === r.knows.length
  return (
    <>
      <Goal now={{ servers: r.knows.length, all: +all, rounds: r.round, lost }} />
      <Slide
        label="Servers"
        value={c}
        set={(v) => {
          size(v)
          start(v)
        }}
        min={0}
        max={3}
        show={n0(crowds[c])}
      />
      <Slide
        label="Each one tells"
        value={friends}
        set={(v) => {
          more(v)
          start()
        }}
        min={1}
        max={6}
        show={`${friends} at a time`}
      />
      <Slide
        label="Messages lost"
        value={lost}
        set={(v) => {
          lose(v)
          start()
        }}
        min={0}
        max={60}
        step={10}
        show={`${lost}%`}
      />
      <div
        className="nw-dots"
        data-many={c > 1 || undefined}
        role="img"
        aria-label={`${knows} of ${r.knows.length} know it`}
      >
        {r.knows.map((k, i) => (
          <i key={i} data-off={!k || undefined} />
        ))}
      </div>
      <Row>
        <Do main off={all} run={() => go(step(r))}>
          Next round
        </Do>
        <Do
          off={all}
          run={() => {
            let x = r
            for (let i = 0; i < 60 && x.knows.some((k) => !k); i++) x = step(x)
            go(x)
          }}
        >
          Until all know it
        </Do>
        <Reset run={() => start()} />
      </Row>
      <Stats
        items={[
          ['Round', r.round],
          ['Know it', `${n0(knows)} of ${n0(r.knows.length)}`],
          ['Messages', `${n0(r.sent)}, so ${(r.sent / r.knows.length).toFixed(1)} each`],
        ]}
      />
      <Say>
        {all
          ? `Everyone knows it after ${plural(r.round, 'round')}. And nobody had a list with all the names.`
          : r.round === 0
            ? 'One server has news. It doesn’t know who else has heard about it, and it doesn’t have to.'
            : knows > r.knows.length * 0.8
              ? 'Now most calls reach someone who already knows it. The last few take the longest.'
              : `${n0(r.best.at(-2) ?? 1)} became ${n0(knows)}. It spreads like a rumor in a schoolyard.`}
      </Say>
    </>
  )
}

const herds = [10, 100, 1000, 5000]
export function WatcherroundSim({ set: _ }: { set: Sims['watcherround'] }) {
  const [c, size] = useState(2),
    [way, take] = useState<'all' | 'one'>('all'),
    [helpers, ask] = useState(0),
    [patience, wait] = useState(0),
    w = m.watching({ servers: herds[c], all: way === 'all', helpers, lost: 0.05, patience }),
    day = w.perDay
  return (
    <>
      <Goal now={{ servers: herds[c], sends: w.sends, alarms: w.perDay, notice: w.notice }} />
      <Slide label="Servers" value={c} set={size} min={0} max={3} show={n0(herds[c])} />
      <Pick
        label="Every second, each server"
        options={[
          ['all', 'calls all the others'],
          ['one', 'asks one, chosen by chance'],
        ]}
        value={way}
        set={take}
      />
      <Slide
        label="No answer? Let others ask, too"
        value={helpers}
        set={ask}
        min={0}
        max={5}
        off={way === 'all'}
        show={plural(helpers, 'helper')}
      />
      <Slide
        label="Then only suspect it, for"
        value={patience}
        set={wait}
        min={0}
        max={10}
        off={way === 'all'}
        show={`${patience} s`}
      />
      <Grid
        label="What it costs, if 5% of the messages get lost"
        head={['', '']}
        rows={[
          {
            key: 'sends',
            hue: w.sends > 50 ? 'bad' : 'good',
            cells: [
              'Messages per second, from each one',
              w.sends > 20 ? n0(w.sends) : w.sends.toFixed(1),
            ],
          },
          {
            key: 'net',
            hue: 'dim',
            cells: ['On the whole network', `${n0(w.sends * herds[c])} per second`],
          },
          {
            key: 'wrong',
            hue: day > 1 ? 'bad' : 'good',
            cells: [
              'Healthy ones declared dead',
              day > 1
                ? `${n0(day)} a day`
                : day > 0.01
                  ? `one in ${n0(1 / day)} days`
                  : 'practically never',
            ],
          },
          {
            key: 'time',
            hue: w.notice > 12 ? 'warm' : 'good',
            cells: ['Until everyone knows of a real death', `${w.notice.toFixed(1)} s`],
          },
        ]}
      />
      <Say>
        {way === 'all'
          ? c > 1
            ? 'Everybody calls everybody. The network’s full of “still here”, and nobody has time to work.'
            : 'With ten servers, that’s fine. Now make the group larger.'
          : !helpers && !patience
            ? 'Two messages each, no matter how large the group is. But one lost message, and a healthy server is dead.'
            : patience < 3
              ? 'The helpers find out if it was only the line between the two. That already gets rid of most of the mistakes.'
              : day <= 1
                ? 'A suspect hears about it and calls out, “I’m alive!” Almost all mistakes repair themselves.'
                : 'Better. A little more patience, or one more helper.'}
      </Say>
    </>
  )
}

export function DoubtlineSim({ set: _ }: { set: Sims['doubtline'] }) {
  const [way, take] = useState<'fixed' | 'doubt'>('fixed'),
    [limit, put] = useState(1200),
    [doubt, need] = useState(3),
    d = m.doubting({ suspicion: way === 'doubt', limit, doubt }),
    say = (n: number) =>
      n >= 1 ? `${n0(n)} a day` : n > 0.001 ? `one in ${n0(1 / n)} days` : 'practically never'
  return (
    <>
      <Goal now={{ wrong: Math.max(...d.map((x) => x.wrong)), room: d[0].at - 1000 }} />
      <Pick
        label="It’s dead"
        options={[
          ['fixed', 'after a fixed time'],
          ['doubt', 'when the doubt is large enough'],
        ]}
        value={way}
        set={take}
      />
      {way === 'fixed' ? (
        <Slide
          label="Dead after"
          value={limit}
          set={put}
          min={1000}
          max={3500}
          step={100}
          show={`${n0(limit)} ms`}
        />
      ) : (
        <Slide label="Doubt needed" value={doubt} set={need} min={1} max={12} />
      )}
      <Plot
        label="How the doubt grows while nothing’s heard"
        rows={[
          { name: 'same room', at: d[0].curve, hue: 'cool' },
          { name: 'over the ocean', at: d[1].curve, hue: 'warm' },
        ]}
        top={16}
        unit=""
        from="0.5 s"
        to="3.5 s"
        marks={d.map((x, i) => ({
          x: Math.min(1, (x.at - 500) / 3000),
          say: way === 'fixed' ? (i ? '' : 'dead') : i ? 'ocean' : 'room',
        }))}
      />
      <Grid
        label="Both servers call once a second"
        head={['', 'Dead after', 'Wrong']}
        rows={d.map((x) => ({
          key: x.name,
          hue: x.wrong > 1 ? 'bad' : 'good',
          cells: [x.name, `${n0(x.at)} ms`, say(x.wrong)],
        }))}
      />
      <Say>
        {way === 'fixed'
          ? d[1].wrong > 1
            ? 'It’s fine for the one in the same room. The one over the ocean is declared dead all the time, although it’s only late.'
            : 'No false alarms anymore. But for the one next door, you’re waiting far too long.'
          : d[0].wrong > 1
            ? 'The doubt adapts to each line by itself. It’s only that you’re too easily convinced.'
            : 'One number for both. The quiet line is caught quickly, and the bumpy one gets its time.'}
      </Say>
    </>
  )
}

export function HashtreeSim({ set: _ }: { set: Sims['hashtree'] }) {
  const [rows, put] = useState<number[]>([5]),
    [size, grow] = useState(4),
    t = m.tree(rows),
    flip = (i: number) => put(rows.includes(i) ? rows.filter((r) => r !== i) : [...rows, i])
  return (
    <>
      <Goal now={{ changed: rows.length, sent: t.sent }} />
      <div className="nw-tree" role="group" aria-label="A tree of fingerprints over 16 rows">
        {t.levels.map((row, d) => (
          <div key={d} style={{ gridTemplateColumns: `repeat(${row.length}, 1fr)` }}>
            {row.map((bad, i) =>
              d < 4 ? (
                <i key={i} data-how={!t.asked[d][i] ? 'skip' : bad ? 'bad' : 'same'}>
                  {bad ? '≠' : '='}
                </i>
              ) : (
                <button
                  key={i}
                  type="button"
                  aria-pressed={bad}
                  aria-label={`Row ${i + 1}${bad ? ', different' : ''}`}
                  onClick={() => flip(i)}
                  data-how={!t.asked[d][i] ? 'skip' : bad ? 'bad' : 'same'}
                >
                  {i + 1}
                </button>
              ),
            )}
          </div>
        ))}
      </div>
      <Row>
        <Reset run={() => put([])} name="All the same" />
      </Row>
      <Slide
        label="And with this many rows"
        value={size}
        set={grow}
        min={4}
        max={30}
        step={2}
        show={n0(2 ** size)}
      />
      <Stats
        items={[
          ['Rows that are different', rows.length],
          ['Fingerprints sent', `${t.sent} of 31`],
          [`One mistake in ${n0(2 ** size)} rows`, `${2 * size + 1} fingerprints`],
        ]}
      />
      <Say>
        {!rows.length
          ? 'The two fingerprints at the top are the same. So everything below them is, too, and it took one comparison.'
          : rows.length === 1
            ? 'Only where it’s different do you go down one step. All the gray ones never have to be looked at.'
            : t.sent > 13
              ? 'The mistakes are spread out, so many branches have to be searched. Put them closer together.'
              : 'Neighbors share the same branch. Several mistakes, but hardly more to compare.'}
      </Say>
    </>
  )
}

const rings = [16, 32, 64, 128, 256, 512, 1024]
export function PhoneringSim({ set: _ }: { set: Sims['phonering'] }) {
  const [c, size] = useState(1),
    [how, take] = useState<m.Book>('next'),
    [far, call] = useState(80),
    n = rings[c],
    to = Math.max(1, Math.round((far / 100) * (n - 1))),
    way = m.route(n, to, how),
    all = useMemo(() => m.calls(n, how), [n, how]),
    at = (i: number, r = 88) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2
      return [110 + r * Math.cos(a), 110 + r * Math.sin(a)]
    },
    book = m.numbers(n, how)
  return (
    <>
      <Goal now={{ servers: n, book: book.length, worst: all.worst }} />
      <Slide label="Servers in the circle" value={c} set={size} min={0} max={6} show={n0(n)} />
      <Pick<m.Book>
        label="Each one knows the number of"
        options={[
          ['next', 'the next one'],
          ['jump', 'the next, and one far away'],
          ['double', 'those 1, 2, 4, 8 … places on'],
          ['all', 'all the others'],
        ]}
        value={how}
        set={take}
      />
      <Slide
        label="Call the one that’s this far away"
        value={far}
        set={call}
        min={1}
        max={100}
        show={`${n0(to)} places`}
      />
      <svg
        className="nw-circle"
        viewBox="0 0 220 220"
        role="img"
        aria-label={`The call takes ${way.length - 1} steps`}
      >
        <circle cx={110} cy={110} r={88} fill="none" stroke="var(--line)" strokeWidth={2} />
        {n <= 128 &&
          Array.from({ length: n }, (_, i) => {
            const [x, y] = at(i)
            return <circle key={i} cx={x} cy={y} r={n > 40 ? 2.2 : 4} fill="var(--dim)" />
          })}
        {how !== 'all' &&
          book.map((b) => {
            const [x, y] = at(b),
              [u, v] = at(0)
            return (
              <line
                key={b}
                x1={u}
                y1={v}
                x2={x}
                y2={y}
                stroke="var(--line)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            )
          })}
        {way.slice(0, 200).map((a, i) => {
          if (!i) return null
          const [x, y] = at(way[i - 1]),
            [u, v] = at(a)
          return <line key={i} x1={x} y1={y} x2={u} y2={v} stroke="#5b8def" strokeWidth={2.6} />
        })}
        {way.length < 30 &&
          way.slice(1, -1).map((a) => {
            const [x, y] = at(a)
            return (
              <circle key={a} cx={x} cy={y} r={5} fill="#8ee3ee" stroke="#15171b" strokeWidth={1.5} />
            )
          })}
        {[0, to].map((a, i) => {
          const [x, y] = at(a)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={8}
              fill={i ? '#ffd24a' : '#c7b2fa'}
              stroke="#15171b"
              strokeWidth={2}
            />
          )
        })}
      </svg>
      <Stats
        items={[
          ['This call', plural(way.length - 1, 'step')],
          ['The longest one', plural(all.worst, 'step')],
          ['Numbers in each book', n0(book.length)],
        ]}
      />
      <Say>
        {how === 'next'
          ? 'A tiny phone book. But the call goes all the way around, from neighbor to neighbor.'
          : how === 'all'
            ? 'One step. But everybody has to know everybody, and whenever somebody comes or goes, all the books are wrong.'
            : how === 'jump'
              ? 'One long jump, repeated, and then small steps. Much better, for a single extra number.'
              : `Each jump takes at least half of the way that’s left. ${plural(book.length, 'number')} in the book, and never more than ${plural(all.worst, 'step')}.`}
      </Say>
    </>
  )
}

const towns = ['Rome', 'Oslo', 'Cairo'],
  hues = { in: 'var(--soft)', way: '#ffd24a', future: '#ff7a63', later: 'var(--line)' }
export function CoinphotoSim({ set: _ }: { set: Sims['coinphoto'] }) {
  const [at, set] = useState([100, 30, 130]),
    [way, count] = useState(false),
    [pass, tell] = useState(false),
    p = m.photo(at, way, pass),
    x = (t: number) => 56 + (t / 180) * 330,
    y = (i: number) => 28 + i * 52
  return (
    <>
      <Goal now={{ way: way && p.onWay ? 1 : 0, apart: p.apart, off: Math.abs(p.total - 300) }} />
      {towns.map((t, i) => (
        <Slide
          key={t}
          label={`Photo in ${t} at`}
          value={at[i]}
          set={(v) => set(at.map((a, j) => (i === j ? v : a)))}
          min={0}
          max={170}
          step={10}
          show={`${p.at[i]} ms`}
        />
      ))}
      <Toggle on={pass} set={tell}>
        Whoever takes a photo tells the others right away
      </Toggle>
      <Toggle on={way} set={count}>
        Also count what was on its way
      </Toggle>
      <svg
        className="nw-cut"
        viewBox="0 0 400 160"
        role="img"
        aria-label="Three towns, five transfers, and the line of the photos"
      >
        {towns.map((t, i) => (
          <g key={t}>
            <line x1={56} x2={392} y1={y(i)} y2={y(i)} stroke="var(--line)" strokeWidth={2} />
            <text x={4} y={y(i) + 5} fontSize={14} fontWeight={700} fill="var(--ink)">
              {t}
            </text>
          </g>
        ))}
        {m.coins.map((c, i) => (
          <g key={i}>
            <line
              x1={x(c.at)}
              y1={y(c.from)}
              x2={x(c.there)}
              y2={y(c.to)}
              stroke={hues[p.kinds[i]]}
              strokeWidth={p.kinds[i] === 'way' || p.kinds[i] === 'future' ? 4 : 2.5}
            />
            <circle cx={x(c.there)} cy={y(c.to)} r={4.5} fill={hues[p.kinds[i]]} />
          </g>
        ))}
        <polyline
          points={p.at.map((t, i) => `${x(t)},${y(i)}`).join(' ')}
          fill="none"
          stroke="#a78bfa"
          strokeWidth={3}
          strokeDasharray="6 4"
        />
        {p.at.map((t, i) => (
          <rect
            key={i}
            x={x(t) - 8}
            y={y(i) - 8}
            width={16}
            height={16}
            rx={4}
            fill="#c7b2fa"
            stroke="#15171b"
            strokeWidth={2}
          />
        ))}
      </svg>
      <Stats
        items={[
          ['In the three photos', p.has.join(' + ')],
          ['On the way', way ? p.onWay : 'not counted'],
          ['Together', `${p.total} of 300`],
        ]}
      />
      <Say>
        {p.future
          ? 'Red: this money’s in one photo as “received”, and in the other, it hasn’t been sent yet. It’s been counted twice.'
          : p.total < 300
            ? 'Yellow: this money had left the one town and not arrived in the other. It’s in no photo at all.'
            : !p.onWay
              ? 'Nothing was on its way right now. That’s luck, and you can’t rely on it.'
              : 'The photos were taken at different times, and still they fit together: no arrow comes out of the future.'}
      </Say>
    </>
  )
}

const groups = [10, 20, 50, 100, 200]
export function HalfsharesSim({ set: _ }: { set: Sims['halfshares'] }) {
  const [c, size] = useState(1),
    [lost, lose] = useState(0),
    [seed, again] = useState(1),
    [s, go] = useState(() => m.shares(groups[1])),
    n = groups[c],
    g = m.guess(s),
    start = (v = c) => {
      again(seed + 1)
      go(m.shares(groups[v]))
    },
    top = Math.max(2 / n, Math.max(...s.has))
  return (
    <>
      <Goal now={{ servers: n, good: g.good, rounds: s.round }} />
      <Slide
        label="Servers, but nobody knows how many"
        value={c}
        set={(v) => {
          size(v)
          start(v)
        }}
        min={0}
        max={4}
        show={String(n)}
      />
      <Slide
        label="Answers that get lost"
        value={lost}
        set={(v) => {
          lose(v)
          start()
        }}
        min={0}
        max={20}
        step={5}
        show={`${lost}%`}
      />
      <div className="nw-shares" role="img" aria-label="How much each server holds">
        {s.has.map((h, i) => (
          <i key={i} style={{ height: `${Math.max(2, (h / top) * 100)}%` }} />
        ))}
      </div>
      <Row>
        <Do main run={() => go(m.halve(s, lost / 100, seed))}>
          Everyone shares with someone
        </Do>
        <Reset run={() => start()} />
      </Row>
      <Stats
        items={[
          ['Round', s.round],
          ['All shares together', g.sum.toFixed(2)],
          ['Know the right number', `${Math.round(g.good)}%`],
          ['The first one thinks', Number.isFinite(g.each[0]) ? `${n0(g.each[0])} servers` : '?'],
        ]}
      />
      <Say>
        {!s.round
          ? 'The first one has a whole cake, and all the others have nothing. Now each round, everyone shares equally with somebody else.'
          : g.sum < 0.98
            ? 'Some of the cake has disappeared with the lost answers. So everybody’s share is too small, and they think there are more of them.'
            : g.sum > 1.02
              ? 'A lost answer has made more cake out of nothing. So everybody thinks there are fewer of them.'
              : g.good > 94
                ? `Everybody has the same piece, 1/${n}. Turn it over, and you know how many you are.`
                : 'The cake is still the same size, it’s only spread more evenly.'}
      </Say>
    </>
  )
}

export function SensorwoodsSim({ set: _ }: { set: Sims['sensorwoods'] }) {
  const [reach, far] = useState(11),
    [wake, sleep] = useState(2),
    [dead, burn] = useState(20),
    [once, only] = useState(false),
    f = useMemo(() => m.forest({ reach: reach / 10, wake, dead, once }), [reach, wake, dead, once])
  return (
    <>
      <Goal now={{ dead, time: f.time, days: f.days }} />
      <Slide label="Radio reaches" value={reach} set={far} min={10} max={30} show={`${reach * 10} m`} />
      <Slide
        label="Each one wakes up every"
        value={wake}
        set={sleep}
        min={1}
        max={10}
        show={`${wake} s`}
      />
      <Slide
        label="Broken sensors"
        value={dead}
        set={burn}
        min={0}
        max={40}
        step={10}
        show={`${dead}%`}
      />
      <Toggle on={once} set={only}>
        Pass each message on only once
      </Toggle>
      <svg
        className="nw-woods"
        viewBox={`0 0 ${m.woods.wide} ${m.woods.high}`}
        role="img"
        aria-label={`${f.reached} of ${f.living} sensors have heard of the fire`}
      >
        {m.woods.trees.map((t, i) => (
          <circle
            key={i}
            cx={t.x}
            cy={t.y}
            r={i === f.start ? 0.36 : 0.2}
            fill={
              !f.alive[i]
                ? 'var(--line)'
                : i === f.start
                  ? '#ff7a63'
                  : f.hops[i] < Infinity
                    ? `hsl(${150 - f.hops[i] * 5} 60% ${68 - f.hops[i] * 1.6}%)`
                    : 'var(--dim)'
            }
          />
        ))}
        <circle
          cx={m.woods.trees[f.start].x}
          cy={m.woods.trees[f.start].y}
          r={reach / 10}
          fill="none"
          stroke="#ff7a63"
          strokeWidth={0.06}
          strokeDasharray="0.2 0.15"
        />
        <rect
          x={m.woods.wide - 0.75}
          y={0.1}
          width={0.65}
          height={0.65}
          rx={0.12}
          fill="#ffd24a"
          stroke="#15171b"
          strokeWidth={0.07}
        />
      </svg>
      <Stats
        items={[
          ['Have heard of it', `${f.reached} of ${f.living}`],
          ['The tower knows after', f.time === Infinity ? 'never' : `${Math.round(f.time)} s`],
          ['Batteries last', `${n0(f.days)} days`],
        ]}
      />
      <Say>
        {f.time === Infinity
          ? 'The red one shouts, but there’s a gap in the forest, and nobody on the other side hears it.'
          : f.days < 365
            ? once
              ? 'The message gets through. But the batteries won’t last until next summer.'
              : 'It gets through, because everyone repeats everything, again and again. That’s what the batteries pay for.'
            : f.time > 30
              ? 'It gets through and lasts for a long time. But fire’s quick, and they’re asleep for too long.'
              : 'It holds for more than a year, and the tower knows it within half a minute. With no server in the forest.'}
      </Say>
    </>
  )
}
