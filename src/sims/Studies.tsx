import { useRef, useState } from 'react'
import { ArrowLeft, Play, Shuffle } from 'lucide-react'
import { Chart } from './chart'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { dice } from './goal'
import type { Sims } from './model'
import {
  blur,
  crowd,
  deal,
  designs,
  doubts,
  gain,
  gap,
  known,
  letters,
  library,
  lost,
  mean,
  methods,
  ordered,
  persons,
  power,
  sets,
  study,
  trial,
  truth,
  unfair,
  type Coarse,
  type Cure,
  type Plan,
  type SetName,
} from './studies'
import './hci.css'

export function ConfoundSim({ set }: { set: Sims['confound'] }) {
  const [fixes, fix] = useState<Cure[]>(set.fixes ?? ['as', 'as', 'as', 'as', 'as'])
  const { old, fresh, gap } = trial(fixes),
    x = (s: number) => 24 + ((s - 6) / 26) * 352
  const row = (v: number[], y: number, fill: string) => (
    <>
      {v.map((s, i) => (
        <circle
          key={i}
          className="sim-dot still"
          cx={x(s)}
          cy={y + ((i * 7) % 5) * 6 - 12}
          r="4.6"
          fill={fill}
        />
      ))}
      <path className="hc-mean" d={`M${x(mean(v))} ${y - 24}v48`} />
    </>
  )
  return (
    <>
      <Goal now={{ gap: Math.abs(gap), left: fixes.filter((f) => f === 'as').length }} />
      <Stage
        h={172}
        label={`Old design ${mean(old).toFixed(1)} seconds, new design ${mean(fresh).toFixed(1)} seconds`}
      >
        <text className="small" x="8" y="14">
          Old design
        </text>
        {row(old, 44, '#9fc3ff')}
        <text className="small" x="8" y="86">
          New design
        </text>
        {row(fresh, 114, '#ffcf4a')}
        <path className="sim-axis" d="M16 146H388" />
        {[10, 15, 20, 25, 30].map((s) => (
          <text key={s} className="small hc-soft" x={x(s)} y="162" textAnchor="middle">
            {s} s
          </text>
        ))}
      </Stage>
      <Say>
        {Math.abs(gap) <= 1 ? (
          <>The two are equally fast, and now the study says so.</>
        ) : (
          <>
            “The new design is <b>{Math.abs(gap).toFixed(1)} seconds</b> {gap < 0 ? 'faster' : 'slower'}
            !” In truth, both are equally fast.
          </>
        )}
      </Say>
      {unfair.map((u, i) => (
        <div key={u.name} className="hc-cause">
          <p>
            <b>{u.name}.</b>{' '}
            {fixes[i] === 'as'
              ? u.now
              : fixes[i] === 'same'
                ? 'Exactly alike for both designs.'
                : 'A coin decides, for each person.'}
          </p>
          <Pick
            label={u.name}
            options={[
              ['as', 'As it is'],
              ['same', 'Same for both'],
              ['coin', 'Let a coin decide'],
            ]}
            value={fixes[i]}
            set={(f) => fix(fixes.map((v, k) => (k === i ? f : v)))}
          />
        </div>
      ))}
    </>
  )
}

const inks = ['#ffcf4a', '#7fe5b4', '#9fc3ff', '#ff8d75']
export function OrdersSim({ set }: { set: Sims['orders'] }) {
  const [plan, choose] = useState<Plan>(set.plan ?? 'same'),
    [learn, slide] = useState(set.learn ?? 10)
  const { rows, seen, best, off } = ordered(plan, learn),
    y = (s: number) => 120 - (s / 32) * 104
  return (
    <>
      <Goal now={{ learn, off, right: +(best === 1) }} />
      <Pick
        label="Who gets which design first?"
        options={[
          ['same', 'Everybody A, B, C, D'],
          ['random', 'Everybody shuffled'],
          ['square', 'A Latin square'],
        ]}
        value={plan}
        set={choose}
      />
      <Slide
        label="People get faster each time by"
        value={learn}
        max={20}
        step={5}
        show={learn + '%'}
        set={slide}
      />
      <div className="hc-two">
        <Stage
          w={240}
          h={214}
          label={
            'The order for twelve people: ' +
            rows.map((r) => r.map((d) => designs[d]).join('')).join(', ')
          }
        >
          {['1st', '2nd', '3rd', '4th'].map((n, i) => (
            <text key={n} className="small hc-soft" x={62 + i * 46} y="12" textAnchor="middle">
              {n}
            </text>
          ))}
          {rows.map((r, p) => (
            <g key={p} transform={`translate(0 ${18 + p * 16.2})`}>
              <text className="small hc-soft" x="26" y="12" textAnchor="end">
                {p + 1}
              </text>
              {r.map((d, i) => (
                <g key={i}>
                  <rect x={40 + i * 46} width="43" height="14.4" rx="3" fill={inks[d]} />
                  <text className="small on" x={61.5 + i * 46} y="11.5" textAnchor="middle">
                    {designs[d]}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </Stage>
        <Stage
          w={240}
          h={214}
          label={seen.map((s, i) => `${designs[i]}: ${s.toFixed(1)} seconds`).join(', ')}
        >
          <text className="small" x="120" y="12" textAnchor="middle">
            What the study says
          </text>
          <g transform="translate(0 44)">
            {seen.map((s, i) => (
              <g key={i}>
                <rect
                  className="sim-dot"
                  x={24 + i * 51}
                  y={y(s)}
                  width="38"
                  height={120 - y(s)}
                  rx="4"
                  fill={inks[i]}
                />
                <text className="small" x={43 + i * 51} y={y(s) - 6} textAnchor="middle">
                  {s.toFixed(1)} s
                </text>
                <text
                  className={i === best ? '' : 'hc-soft'}
                  x={43 + i * 51}
                  y="140"
                  textAnchor="middle"
                  style={{ fontSize: 14 }}
                >
                  {designs[i]}
                  {i === best ? ' ★' : ''}
                </text>
              </g>
            ))}
          </g>
        </Stage>
      </div>
      <Say>
        {best === 1 ? (
          off < 0.5 ? (
            <>B wins, and it really is the fastest. Practice helps all four equally.</>
          ) : (
            <>B wins. The other three are really equal, but it doesn’t look like it.</>
          )
        ) : (
          <>
            {designs[best]} wins, although B is really {truth[0] - truth[1]} seconds faster than all
            others. {designs[best]} just came last more often.
          </>
        )}
      </Say>
    </>
  )
}

export function DanceSim({ set }: { set: Sims['dance'] }) {
  const [n, size] = useState(set.n ?? 16),
    [runs, more] = useState(0)
  const all = range(runs).map((i) => study(n, i + 1)),
    seen = all.slice(-20),
    hits = all.filter((s) => s.found).length,
    chance = power(n)
  const x = (s: number) => 200 + Math.max(-9.5, Math.min(12.2, s) - 1.3) * 17
  return (
    <>
      <Goal now={{ n, power: chance, runs }} />
      <Slide
        label="People in each group"
        value={n}
        min={4}
        max={120}
        step={4}
        set={(v) => {
          size(v)
          more(0)
        }}
      />
      <Stage h={236} label={runs ? `${hits} of ${runs} studies found the difference` : 'No study yet'}>
        <path
          className="hc-grid"
          d={`M${x(0)} 16V212`}
          style={{ strokeWidth: 2, stroke: 'var(--ink)' }}
        />
        <path className="hc-mark" d={`M${x(gain)} 16V212`} />
        <text className="small" x={x(0) - 5} y="12" textAnchor="end">
          no difference
        </text>
        <text className="small" x={x(gain) + 5} y="12">
          the truth: 3 seconds
        </text>
        {seen.map((s, i) => (
          <g key={runs - seen.length + i} transform={`translate(0 ${24 + i * 9.6})`}>
            <path
              d={`M${x(s.low)} 0H${x(s.high)}`}
              stroke={s.found ? '#23a56f' : '#9aa4b2'}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx={x(s.at)} r="3.6" className="hc-hub" />
          </g>
        ))}
        {[-6, -3, 3, 6, 9].map((s) => (
          <text key={s} className="small hc-soft" x={x(s)} y="230" textAnchor="middle">
            {s > 0 ? '+' + s : '−' + -s} s
          </text>
        ))}
      </Stage>
      <p className="sim-note">
        Each line is a whole study. Green ones don’t touch “no difference”, so they found it.
      </p>
      <Row>
        <Do main run={() => more(runs + 1)}>
          <Play />
          Run a study
        </Do>
        <Do run={() => more(runs + 20)}>Run 20 more</Do>
        <Reset run={() => more(0)} off={!runs} />
      </Row>
      <Stats
        items={[
          ['Studies', runs],
          ['Found it', runs ? `${hits} of ${runs}` : '–'],
          ['In the long run', Math.round(chance * 100) + '%'],
        ]}
      />
    </>
  )
}

export function ShuffleSim({ set }: { set: Sims['shuffle'] }) {
  const [name, pick] = useState<SetName>(set.data ?? 'small'),
    [bins, fill] = useState<Record<number, number>>({}),
    [n, count] = useState(0),
    [hits, hit] = useState(0),
    [last, show] = useState<ReturnType<typeof deal>>(),
    [done, finish] = useState<SetName[]>([]),
    roll = useRef(dice(4))
  const s = sets[name],
    all = [...s.old, ...s.fresh],
    real = gap(s.old, s.fresh)
  const run = (times: number) => {
    const next = { ...bins }
    let more = 0,
      d
    for (let i = 0; i < times; i++) {
      d = deal(all, s.old.length, roll.current)
      // One of the bars starts exactly at the real result, so the colors tell the truth.
      const slot = Math.floor(d.gap - real + 1e-9)
      next[slot] = (next[slot] ?? 0) + 1
      if (d.gap >= real - 1e-9) more++
    }
    fill(next)
    show(d)
    count(n + times)
    hit(hits + more)
    if (n + times >= 1000 && !done.includes(name)) finish([...done, name])
  }
  const reset = (to: SetName = name) => {
    pick(to)
    fill({})
    count(0)
    hit(0)
    show(undefined)
  }
  const wide = name === 'odd' ? 11 : 8,
    high = Math.max(1, ...Object.values(bins)),
    x = (g: number) => 200 + (g / wide) * 176
  const inOld = last ? new Set(last.old.map((l) => l[2])) : new Set(range(s.old.length))
  return (
    <>
      <Goal now={{ sets: done.length, shuffles: n }} />
      <Pick
        label="The data"
        options={(Object.keys(sets) as SetName[]).map((k) => [k, sets[k].name] as const)}
        value={name}
        set={reset}
      />
      <div className="hc-deal">
        {['Old design', 'New design'].map((t, side) => (
          <div key={t}>
            <span>{t}</span>
            <p>
              {all.map((v, i) =>
                inOld.has(i) === !side ? (
                  <i key={i} className={i < s.old.length ? 'old' : 'new'}>
                    {v}
                  </i>
                ) : null,
              )}
            </p>
          </div>
        ))}
      </div>
      <p className="sim-note">
        Seconds for one task. Blue numbers really came from the old design, and yellow ones from the new
        design.
      </p>
      <Stage h={186} label={`${n} shuffles. The real difference is ${real.toFixed(1)} seconds.`}>
        {Object.entries(bins).map(([g, c]) => {
          const h = (c / high) * 126,
            w = 176 / wide
          return (
            <rect
              key={g}
              x={x(real + +g) + 1}
              y={150 - h}
              width={w - 2}
              height={h}
              fill={+g >= 0 ? '#ffb08a' : '#9fc3ff'}
            />
          )
        })}
        <path className="sim-axis" d="M16 150H388" />
        <path className="hc-mark" d={`M${x(real)} 18V156`} />
        <text
          className="small halo"
          x={x(real) + (name === 'odd' ? -6 : 6)}
          y="16"
          textAnchor={name === 'odd' ? 'end' : 'start'}
        >
          real: {real.toFixed(1)} s
        </text>
        {[-6, -3, 0, 3, 6].map((g) => (
          <text key={g} className="small hc-soft" x={x(g)} y="164" textAnchor="middle">
            {g > 0 ? '+' + g : g < 0 ? '−' + -g : 0}
          </text>
        ))}
        <text className="small" x="200" y="181" textAnchor="middle">
          difference after shuffling, in seconds
        </text>
      </Stage>
      <Row>
        <Do main run={() => run(1)}>
          <Shuffle />
          Shuffle once
        </Do>
        <Do run={() => run(100)}>100 times</Do>
        <Do run={() => run(1000)}>1,000 times</Do>
        <Reset run={() => reset()} off={!n} />
      </Row>
      <Say>
        {n < 100 ? (
          last ? (
            <>This time, luck alone made a difference of {last.gap.toFixed(1)} seconds.</>
          ) : (
            <>If the design doesn’t matter, the labels don’t either. So mix them up and look again.</>
          )
        ) : (
          <>
            Luck alone makes a difference this large in <b>{((hits / n) * 100).toFixed(1)}%</b> of all
            shuffles.{' '}
            {hits / n < 0.05
              ? 'That’s rare. The design probably matters.'
              : 'That’s nothing special. It could easily be luck.'}
          </>
        )}
      </Say>
    </>
  )
}

export function FootprintsSim({ set }: { set: Sims['footprints'] }) {
  const [fixed, change] = useState(set.fixed ?? false),
    [log, write] = useState<{ page: string; ms: number; back?: boolean }[]>([{ page: 'home', ms: 0 }]),
    [path, walk] = useState(['home']),
    [reached, reach] = useState<string[]>([]),
    since = useRef(0)
  const site = library(fixed),
    at = path[path.length - 1],
    here = site[at],
    found = at === 'renew'
  const go = (page: string, back = false) => {
    const now = performance.now(),
      ms = since.current ? now - since.current : 0
    since.current = now
    write([...log, { page, ms, back }])
    walk(back ? path.slice(0, -1) : [...path, page])
    const which = fixed ? 'new' : 'old'
    if (page === 'renew' && !reached.includes(which)) reach([...reached, which])
  }
  const restart = (f = fixed) => {
    change(f)
    write([{ page: 'home', ms: 0 }])
    walk(['home'])
    since.current = 0
  }
  const pause = log.reduce((a, b) => (b.ms > a.ms ? b : a)),
    before = log[log.indexOf(pause) - 1]
  return (
    <>
      <Goal now={{ sites: reached.length, steps: log.length - 1 }} />
      <Pick
        label="The library’s website"
        options={[
          ['old', 'As it is'],
          ['new', 'With people’s own words'],
        ]}
        value={fixed ? 'new' : 'old'}
        set={(v) => restart(v === 'new')}
      />
      <p className="hc-find">
        {found ? 'You found it.' : 'You want to keep your book for longer. Where’s that?'}
      </p>
      <div className="hc-visit">
        <div className="hc-site" role="group" aria-label="The website">
          <header>
            <button disabled={path.length < 2} onClick={() => go(path[path.length - 2], true)}>
              <ArrowLeft /> Back
            </button>
          </header>
          <h4>{here.title}</h4>
          {here.text && <p>{here.text}</p>}
          {here.to?.map((t) => (
            <button key={t} onClick={() => go(t)}>
              {site[t].title}
            </button>
          ))}
        </div>
        <ol className="hc-log" aria-label="The log">
          {log.map((l, i) => (
            <li key={i} className={l.back ? 'back' : ''}>
              <span>{i ? (l.ms / 1000).toFixed(1) + ' s' : 'start'}</span>
              {l.back ? '↩ ' : ''}
              {site[l.page].title}
            </li>
          ))}
        </ol>
      </div>
      <Stats
        items={[
          ['Clicks', log.length - 1],
          ['Steps back', log.filter((l) => l.back).length],
          [
            'Lostness',
            found
              ? lost(
                  log.map((l) => l.page),
                  fixed,
                ).toFixed(2)
              : '–',
          ],
        ]}
      />
      <Say>
        {found ? (
          <>
            {before && pause.ms > 0 ? (
              <>
                Your longest pause was {(pause.ms / 1000).toFixed(1)} seconds, on “
                {site[before.page].title}”. The log doesn’t say why. Only you know.
              </>
            ) : (
              <>One click, and there was nothing to think about.</>
            )}
          </>
        ) : (
          <>
            The site writes down every click, with the time before it. A lostness above 0.5 usually means
            trouble.
          </>
        )}
      </Say>
      <Row>
        <Reset run={() => restart()} off={log.length < 2} />
      </Row>
    </>
  )
}

const rounds = 8,
  cells = 28
type Way = 'fast' | 'careful'
export function CarefulSim({ set }: { set: Sims['careful'] }) {
  const [way, begin] = useState<Way>(),
    [at, step] = useState(0),
    [wrong, miss] = useState(0),
    [rate, rating] = useState<Way>(),
    [done, finish] = useState<Partial<Record<Way, { secs: number; wrong: number; effort: number }>>>({}),
    since = useRef(0),
    took = useRef(0)
  const roll = dice(at * 13 + (way === 'fast' ? 5 : 9)),
    spot = Math.floor(roll() * cells),
    [usual, odd] = letters[at % letters.length]
  const start = (w: Way) => {
    begin(w)
    step(0)
    miss(0)
    since.current = performance.now()
  }
  const tap = (i: number) => {
    if (i !== spot) miss(wrong + 1)
    if (at < rounds - 1) return step(at + 1)
    took.current = (performance.now() - since.current) / 1000 / rounds
    rating(way)
    begin(undefined)
  }
  const both = done.fast && done.careful
  const shown = (['fast', 'careful'] as const).filter((w) => done[w])
  return (
    <>
      <Goal now={{ fast: +!!done.fast, careful: +!!done.careful }} />
      {way ? (
        <>
          <p className="hc-find">
            {way === 'fast' ? 'Quick! Find the odd one out.' : 'Take your time. Find the odd one out.'}{' '}
            {at + 1} of {rounds}
          </p>
          <div className="hc-odd">
            {range(cells).map((i) => (
              <button key={at + '-' + i} onClick={() => tap(i)}>
                {i === spot ? odd : usual}
              </button>
            ))}
          </div>
        </>
      ) : rate ? (
        <Pick
          label="How hard was that?"
          options={[1, 2, 3, 4, 5].map(
            (v) => [v, v === 1 ? '1, easy' : v === 5 ? '5, hard' : String(v)] as const,
          )}
          value={0}
          set={(effort) => {
            finish({ ...done, [rate]: { secs: took.current, wrong, effort } })
            rating(undefined)
          }}
        />
      ) : (
        <>
          <p className="hc-find">Two rounds of the same game, with two different instructions.</p>
          <Row>
            <Do main={!done.fast} run={() => start('fast')}>
              As fast as you can
            </Do>
            <Do main={!!done.fast} run={() => start('careful')}>
              Without a single mistake
            </Do>
          </Row>
        </>
      )}
      {!!shown.length && (
        <div className="hc-table3" role="table" aria-label="Your results">
          <div role="row">
            {['', 'Seconds each', 'Mistakes', 'Effort'].map((h, i) => (
              <span key={i} role="columnheader">
                {h}
              </span>
            ))}
          </div>
          {shown.map((w) => (
            <div role="row" key={w}>
              <span role="cell">{w === 'fast' ? 'As fast as you can' : 'Without mistakes'}</span>
              <span role="cell">{done[w]!.secs.toFixed(1)}</span>
              <span role="cell">
                {done[w]!.wrong} of {rounds}
              </span>
              <span role="cell">{done[w]!.effort} of 5</span>
            </div>
          ))}
        </div>
      )}
      {both && (
        <Say>
          Same person, same game, two different results. Whoever reports only the seconds could prove
          either one.
        </Say>
      )}
      <Chart
        h={176}
        x={[0, 8]}
        y={[0, 60]}
        xs={[0, 2, 4, 6, 8].map((v) => [v, v + ' s'])}
        ys={[0, 25, 50].map((v) => [v, v + '%'])}
        name="time for each"
        side="mistakes"
        label="Mistakes fall when people take more time"
        lines={[
          {
            at: range(40).map((i) => [0.6 + i * 0.185, 60 * Math.exp(-i / 7) + 1]),
            color: '#9aa4b2',
            dash: true,
          },
        ]}
        dots={shown.map((w) => ({
          x: Math.min(8, done[w]!.secs),
          y: Math.min(60, (done[w]!.wrong / rounds) * 100),
          fill: w === 'fast' ? '#e4572e' : '#23a56f',
          r: 7,
        }))}
      />
      <p className="sim-note">
        Dashed: how it usually goes. Orange: your quick round. Green: your careful one.
      </p>
    </>
  )
}

export function AnonSim({ set }: { set: Sims['anon'] }) {
  const [c, change] = useState<Coarse>({ years: 1, digits: 5, home: true, ...set.coarse })
  const { sizes, least, alone, use } = crowd(c),
    kim = persons[5],
    match = persons.filter(
      (p) => Object.values(blur(p, c)).join() === Object.values(blur(kim, c)).join(),
    )
  return (
    <>
      <Goal now={{ least, use }} />
      <div className="hc-people" role="table" aria-label="Twenty people in a survey">
        <div role="row">
          {['Age', 'Zip code', 'Lives', 'Answer'].map((h) => (
            <span role="columnheader" key={h}>
              {h}
            </span>
          ))}
        </div>
        {persons.map((p, i) => {
          const b = blur(p, c)
          return (
            <div
              role="row"
              key={i}
              className={(sizes[i] === 1 ? 'alone' : '') + (match.includes(p) ? ' match' : '')}
            >
              <span role="cell">{b.age}</span>
              <span role="cell">{b.code}</span>
              <span role="cell">{b.lives}</span>
              <span role="cell">{p.said}</span>
            </div>
          )
        })}
      </div>
      <p className="sim-note">
        Red: nobody else looks like this person. Outlined: fits your neighbor Kim.
      </p>
      <Pick
        label="Age"
        options={[
          [1, 'Exact'],
          [5, '5 years'],
          [10, '10 years'],
          [20, '20 years'],
        ]}
        value={c.years}
        set={(years) => change({ ...c, years })}
      />
      <Pick
        label="Zip code"
        options={[
          [5, 'All 5 digits'],
          [4, '4'],
          [3, '3'],
          [0, 'None'],
        ]}
        value={c.digits}
        set={(digits) => change({ ...c, digits })}
      />
      <Row>
        <Toggle on={c.home} set={(home) => change({ ...c, home })}>
          Keep how they live
        </Toggle>
      </Row>
      <Say>
        Kim is 34, lives with others in 48219, and took part.{' '}
        {match.length === 1 ? '1 row fits' : match.length + ' rows fit'}.{' '}
        {match.length === 1 ? (
          <>
            So now you know: Kim <b>{kim.said}</b>.
          </>
        ) : (
          <>You can’t tell which one is Kim’s.</>
        )}
      </Say>
      <Stats
        items={[
          ['Smallest group', least],
          ['People who stand alone', alone],
          ['Useful for research', use + ' of 100'],
        ]}
      />
    </>
  )
}

export function FollowupSim({ set }: { set: Sims['followup'] }) {
  const [on, turn] = useState<number[]>(set.on ?? [])
  const { doubt, days } = known(on),
    worst = Math.max(...doubt)
  return (
    <>
      <Goal now={{ doubt: worst, days }} />
      <div className="hc-doubts">
        {doubts.map((d, i) => (
          <div key={d}>
            <span>{d}</span>
            <i>
              <b
                style={{
                  width: doubt[i] + '%',
                  background: doubt[i] <= 30 ? '#7fe5b4' : doubt[i] <= 60 ? '#ffcf4a' : '#ff9d8a',
                }}
              />
            </i>
            <span>{doubt[i]}</span>
          </div>
        ))}
      </div>
      <p className="sim-note">
        How much you still don’t know, from 100 down. An estimate, made for this lesson.
      </p>
      <div className="hc-list">
        {methods.map((m, i) => (
          <Toggle
            key={m.name}
            on={on.includes(i)}
            set={(v) => turn(v ? [...on, i] : on.filter((k) => k !== i))}
          >
            {m.name}, {plural(m.days, 'day')}
          </Toggle>
        ))}
      </div>
      <Stats
        items={[
          ['Days of work', days],
          ['Largest open question', worst],
        ]}
      />
      <Say>
        {!on.length
          ? 'Four questions, and no answers yet.'
          : on.length === 1
            ? 'Every method leaves something out. Which question is hardly touched?'
            : worst <= 30
              ? 'Enough to decide, and you can say why.'
              : `Still open: ${doubts[doubt.indexOf(worst)].replace(/^./, (c) => c.toLowerCase())}`}
      </Say>
    </>
  )
}
