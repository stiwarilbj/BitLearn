import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Do, Goal, Hit, Pick, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { flip, Picks } from './Rig'
import { Times, Win } from './Frame'
import type { Sims } from './model'
import * as m from './swift'

const n0 = (n: number) => n.toLocaleString('en-US')

// ——— Cooked where?
export function CookedSim({ set: _ }: { set: Sims['cooked'] }) {
  const [plan, order] = useState<Record<m.Plate, m.Kitchen>>({
      recipe: 'browser',
      saturday: 'browser',
      mine: 'browser',
      board: 'browser',
    }),
    [t, wait] = useState(1000),
    now = m.menu(plan)
  return (
    <>
      <Goal now={{ wrong: now.wrong, late: now.late, work: now.work }} />
      <Slide
        label="After the tap"
        value={t}
        set={wait}
        max={2500}
        step={100}
        show={(t / 1000).toFixed(1) + ' s'}
      />
      <ul className="wb-plates" aria-label="Four pages of table.example">
        {now.list.map((d) => {
          const look = t < d.first ? 'blank' : t < d.all ? 'frame' : d.wrong ? 'odd' : 'full'
          return (
            <li key={d.key} className={d.wrong || d.late ? 'bad' : 'good'}>
              <div className={'wb-plate ' + look} aria-hidden>
                <u />
                <i />
                <i />
                <i />
              </div>
              <div>
                <b>{d.name}</b>
                <small>{d.needs}</small>
                <select
                  aria-label={d.name}
                  value={plan[d.key]}
                  onChange={(e) => order({ ...plan, [d.key]: e.target.value as m.Kitchen })}
                >
                  {m.kitchens.map(([k, name]) => (
                    <option key={k} value={k}>
                      {name}
                    </option>
                  ))}
                </select>
                <small>
                  <b>{d.wrong || (d.late ? 'Too slow' : 'Fine')}</b>, complete after{' '}
                  {(d.all / 1000).toFixed(1)} s, {n0(d.views)} visits a day
                </small>
              </div>
            </li>
          )
        })}
      </ul>
      <Stats
        items={[
          ['Not right', now.wrong],
          ['Too slow', now.late],
          ['Cooked by the server', n0(now.work) + ' a day'],
        ]}
      />
      <Say>
        <b>
          {now.wrong
            ? 'Quick doesn’t help if it’s the wrong plate.'
            : now.late
              ? 'With the browser as the cook, everybody waits for the kitchen to arrive first.'
              : now.work > 8000
                ? 'Everybody’s happy, except for the server. It cooks the same thing again and again.'
                : 'Four pages, and not one recipe for all of them.'}
        </b>
      </Say>
      <p className="sim-note">Times for a phone on the bus, rounded</p>
    </>
  )
}

// ——— Three numbers for a feeling
const busy = (ms: number) => {
  const end = performance.now() + ms
  while (performance.now() < end);
}
const names = { good: 'good', warm: 'so-so', bad: 'poor' }
export function FeelingSim({ set: _ }: { set: Sims['feeling'] }) {
  const [photo, weigh] = useState(1200),
    [work, load] = useState(350),
    [on, set] = useState<m.Care[]>([]),
    [t, tick] = useState(9e9),
    [hearts, like] = useState(12),
    [felt, feel] = useState(0),
    run = useRef(0),
    now = m.vitals(photo, work, on),
    end = Math.max(now.lcp, 1500) + 400,
    has = (k: m.Care) => on.includes(k)
  const play = () => {
    cancelAnimationFrame(run.current)
    const from = performance.now()
    const step = () => {
      const t = performance.now() - from
      tick(t > end ? 9e9 : t)
      if (t <= end) run.current = requestAnimationFrame(step)
    }
    step()
  }
  const press = () => {
    const from = performance.now()
    const done = () =>
      requestAnimationFrame(() => setTimeout(() => feel(Math.round(performance.now() - from))))
    if (has('thanks')) {
      like(hearts + 1)
      done()
      setTimeout(() => busy(work), 60)
    } else {
      // The browser really is this busy now.
      busy(work)
      like(hearts + 1)
      done()
    }
  }
  const notice = t > 1500 && <p className="wb-notice">Two seats left for Saturday!</p>
  return (
    <>
      <Goal now={now} />
      <Slide
        label="Size of the photo"
        value={photo}
        set={weigh}
        min={100}
        max={2400}
        step={50}
        show={n0(photo) + ' kB'}
      />
      <Slide
        label="Work after a press"
        value={work}
        set={load}
        min={250}
        max={600}
        step={50}
        show={work + ' ms'}
      />
      <Picks label="What you can do" items={m.cares} on={on} flip={(k) => set(flip(on, k))} />
      <Row>
        <Do main run={play}>
          Load the page
        </Do>
      </Row>
      <Win address="table.example/soup" label="The page, in real time">
        <div className="wb-scene">
          {t > 500 && (
            <>
              {!has('low') && notice}
              <h4>Pumpkin soup</h4>
              {t > now.lcp ? (
                <div className="wb-photo" aria-label="Photo of the soup" role="img" />
              ) : (
                has('space') && <div className="wb-photo empty" />
              )}
              <p>For six, takes an hour. Roast the pumpkin first.</p>
              <button onClick={press}>
                <span aria-hidden>♥</span> {hearts}
              </button>
              {has('low') && notice}
            </>
          )}
        </div>
      </Win>
      <ul className="wb-gauges" aria-label="Three numbers">
        {(
          [
            ['lcp', 'When can I see it?', 'LCP', (now.lcp / 1000).toFixed(1) + ' s', 'good up to 2.5 s'],
            ['inp', 'When does it react?', 'INP', now.inp + ' ms', 'good up to 200 ms'],
            ['cls', 'Does it hold still?', 'CLS', now.cls.toFixed(2), 'good up to 0.1'],
          ] as const
        ).map(([k, ask, name, say, rule]) => (
          <li key={k} className={m.grade(k, now[k])}>
            <small>{ask}</small>
            <b>
              {name} {say}
            </b>
            <small>
              {names[m.grade(k, now[k])]}, {rule}
            </small>
          </li>
        ))}
      </ul>
      <Say>
        <b>
          {felt
            ? `Your last press on the heart: ${felt} ms until it changed, measured on your device.`
            : 'Load the page, and then press the heart. The waiting is real.'}
        </b>
      </Say>
    </>
  )
}

// ——— Pack a smaller suitcase
const fates: Record<m.Fate, string> = {
  in: 'pack it',
  later: 'load it when needed',
  swap: 'use what’s there',
  out: 'leave it out',
}
const colors = ['#ffcf4a', '#9fc3ff', '#7fe5b4', '#ff9c86', '#cbb5ff', '#ffe08a', '#a5efcb', '#ffc6a8']
export function SuitcaseSim({ set: _ }: { set: Sims['suitcase'] }) {
  const [plan, change] = useState<m.Fate[]>(m.things.map(() => 'in')),
    [at, look] = useState(4),
    now = m.pack(plan),
    inside = m.things
      .map((t, i) => ({ i, kb: t.kb }))
      .filter((t) => plan[t.i] === 'in' || (plan[t.i] === 'swap' && !m.things[t.i].swap)),
    // The suitcase shrinks with what's in it.
    size = Math.sqrt(now.start / 489),
    w = 372 * size,
    h = 196 * size,
    thing = m.things[at]
  return (
    <>
      <Goal now={{ start: now.start, broken: now.broken.length }} />
      <Stage h={214} label={`A suitcase with ${now.start} kB`}>
        <rect
          x={8}
          y={9}
          width={384}
          height={201}
          rx={9}
          fill="none"
          stroke="var(--dim)"
          strokeWidth={1.5}
          strokeDasharray="5 5"
        />
        {m
          .tiles(
            [...inside].sort((a, b) => b.kb - a.kb),
            200 - w / 2,
            109 - h / 2,
            w,
            h,
          )
          .map((b) => {
            const t = m.things[b.i],
              wide = b.w > t.name.length * 6.4 + 8 && b.h > 18
            return (
              <Hit key={b.i} label={`${t.name}, ${t.kb} kB`} on={at === b.i} run={() => look(b.i)}>
                <rect
                  x={b.x + 1}
                  y={b.y + 1}
                  width={Math.max(2, b.w - 2)}
                  height={Math.max(2, b.h - 2)}
                  rx={4}
                  fill={colors[b.i]}
                  stroke="#15171b"
                  strokeWidth={at === b.i ? 3.5 : 1.5}
                />
                {wide && (
                  <text
                    className="rg-ink dark"
                    x={b.x + b.w / 2}
                    y={b.y + b.h / 2 + (b.h > 38 ? -3 : 4)}
                    style={{ fontSize: 11.5 }}
                  >
                    {t.name}
                  </text>
                )}
                {wide && b.h > 38 && (
                  <text
                    className="rg-ink dark"
                    x={b.x + b.w / 2}
                    y={b.y + b.h / 2 + 13}
                    style={{ fontSize: 11 }}
                  >
                    {t.kb} kB
                  </text>
                )}
              </Hit>
            )
          })}
      </Stage>
      <div className="wb-goods" role="group" aria-label="All eight things">
        {m.things.map((t, i) => (
          <button key={t.name} aria-pressed={i === at} onClick={() => look(i)} className={plan[i]}>
            <i style={{ background: colors[i] }} aria-hidden />
            {t.name}
            <small>{plan[i] === 'in' ? t.kb + ' kB' : fates[plan[i]]}</small>
          </button>
        ))}
      </div>
      <Pick
        label={`${thing.name}, ${thing.kb} kB: ${thing.use}`}
        options={(['in', 'later', 'swap', 'out'] as const).map((f) => [f, fates[f]] as const)}
        value={plan[at]}
        set={(f) => change(plan.map((x, i) => (i === at ? f : x)))}
      />
      <Stats
        items={[
          ['At the start', now.start + ' kB'],
          ['Later, if needed', now.later + ' kB'],
          ['On an old phone', (now.ms / 1000).toFixed(1) + ' s'],
        ]}
      />
      <Say>
        <b>
          {now.broken.length
            ? now.broken[0] +
              (plan[m.things.findIndex((t) => t.name === now.broken[0])] === 'out'
                ? ' is gone, and somebody needs it.'
                : ' is needed right at the start. “Later” means that the first screen has a hole.')
            : plan[at] === 'swap' && thing.swap
              ? thing.swap + '.'
              : plan[at] === 'swap'
                ? 'The browser doesn’t have anything like it. So it stays in the suitcase.'
                : now.start > 100
                  ? 'Everybody carries all of it, every time, even if they only want to know who’s bringing soup.'
                  : 'What’s needed is in, and the rest comes when somebody asks for it.'}
        </b>
      </Say>
    </>
  )
}

// ——— Don't move the button
const paint: Record<string, [string, string]> = {
  title: ['Dinner on Saturday', '#dfe7fb'],
  photo: ['Photo', '#ffcf4a'],
  text: ['Roast the pumpkin …', '#f1f3f7'],
  notice: ['Two seats left!', '#cbb5ff'],
  order: ['Order 40 pies', '#ff9c86'],
  cancel: ['Cancel', '#7fe5b4'],
  more: ['Comments', '#f1f3f7'],
}
export function HoldstillSim({ set: _ }: { set: Sims['holdstill'] }) {
  const [plan, change] = useState<Record<m.Late, m.Entry>>({
      photo: 'push',
      letters: 'push',
      notice: 'push',
    }),
    [t, wait] = useState(1000),
    now = m.shifts(plan),
    { list, over } = m.page(t, plan),
    p = m.press(t, plan),
    k = 0.5,
    moments = range(27).map((i) => m.reach + i * 100)
  return (
    <>
      <Goal now={{ cls: now.score, wrong: now.wrong, holes: now.holes }} />
      <Slide
        label="Your finger lands after"
        value={t}
        set={wait}
        min={m.reach}
        max={3000}
        step={100}
        show={(t / 1000).toFixed(1) + ' s'}
      />
      <Stage h={312} label={`You aim at Cancel and hit ${paint[p.hits][0]}`}>
        <defs>
          <clipPath id="wb-phone">
            <rect x={70} y={6} width={190} height={300} rx={16} />
          </clipPath>
        </defs>
        <g clipPath="url(#wb-phone)">
          <rect x={70} y={6} width={190} height={300} fill="#fff" />
          {list.map((b) => (
            <g key={b.key}>
              <rect
                x={76}
                y={8 + b.y * k}
                width={178}
                height={Math.max(0, b.h * k - 3)}
                rx={5}
                fill={b.there ? paint[b.key][1] : '#fff'}
                stroke={b.there ? '#15171b' : '#8b93a3'}
                strokeWidth={1.5}
                strokeDasharray={b.there ? undefined : '4 4'}
              />
              <text
                className="rg-ink dark"
                x={165}
                y={11 + (b.y + b.h / 2) * k}
                style={{ fontSize: 12.5 }}
              >
                {b.there ? paint[b.key][0] : '(empty)'}
              </text>
            </g>
          ))}
          {over.includes('notice') && (
            <g>
              <rect
                x={82}
                y={266}
                width={166}
                height={32}
                rx={8}
                fill="#cbb5ff"
                stroke="#15171b"
                strokeWidth={2}
              />
              <text className="rg-ink dark" x={165} y={286} style={{ fontSize: 12.5 }}>
                Two seats left!
              </text>
            </g>
          )}
        </g>
        <rect
          x={70}
          y={6}
          width={190}
          height={300}
          rx={16}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={3}
        />
        <circle
          cx={226}
          cy={8 + p.y * k}
          r={12}
          fill={p.hits === 'cancel' ? '#7fe5b4' : '#e4572e'}
          stroke="#15171b"
          strokeWidth={2.5}
        />
        <path d={`M${240} ${8 + p.y * k}H276`} stroke="var(--ink)" strokeWidth={2.5} />
        <text className="rg-ink soft" x={280} y={2 + p.y * k} style={{ textAnchor: 'start' }}>
          You hit
        </text>
        <text className="rg-ink" x={280} y={20 + p.y * k} style={{ textAnchor: 'start' }}>
          {paint[p.hits][0]}
        </text>
      </Stage>
      <div className="wb-moments" role="img" aria-label={`Wrong button at ${now.wrong} of 27 moments`}>
        {moments.map((x) => (
          <i
            key={x}
            className={(m.press(x, plan).hits === 'cancel' ? 'good' : 'bad') + (x === t ? ' now' : '')}
          />
        ))}
      </div>
      <p className="sim-note">
        Each box is a moment for pressing “Cancel”. Red: you’d hit something else
      </p>
      {m.late.map((l) => (
        <Pick
          key={l.key}
          label={`${l.name}, after ${(l.at / 1000).toFixed(1)} s`}
          options={
            l.key === 'notice'
              ? [
                  ['push', 'pushes in'],
                  ['space', 'has space kept free'],
                  ['over', 'lies at the bottom'],
                ]
              : l.key === 'photo'
                ? [
                    ['push', 'pushes in'],
                    ['space', 'has space kept free'],
                  ]
                : [
                    ['push', 'take more room'],
                    ['space', 'are just as wide'],
                  ]
          }
          value={plan[l.key]}
          set={(e) => change({ ...plan, [l.key]: e })}
        />
      ))}
      <Stats
        items={[
          ['Movement (CLS)', now.score.toFixed(2)],
          ['Wrong button', now.wrong + ' of 27'],
        ]}
      />
      <Say>
        <b>
          {now.wrong
            ? 'You look, you aim, and in those 0.4 seconds something pushes in. The order button is now where Cancel was.'
            : now.holes
              ? 'Nothing moves. But on most days there’s no notice, and people look at an empty hole.'
              : 'Everything that comes late already has its place, or takes none.'}
        </b>
      </Say>
    </>
  )
}

// ——— Ten thousand rows
const people = ['Noor', 'Ben', 'Mina', 'Theo', 'Ada', 'Kim']
const foods = ['pumpkin soup', 'flatbread', 'lentil salad', 'apple pie', 'rice', 'dumplings', 'beans']
export function LonglistSim({ set: _ }: { set: Sims['longlist'] }) {
  const [rows, fill] = useState(100),
    [all, way] = useState(true),
    [spare, keep] = useState(0),
    [top, move] = useState(0),
    [ms, clock] = useState(0),
    speed = 12,
    box = useRef<HTMLDivElement>(null),
    from = useRef(0),
    now = m.windowed(rows, all, spare, top, speed),
    seen = Math.min(rows, Math.floor(top / m.rowHeight) + 7)
  const lines = useMemo(
    () =>
      range(now.last - now.first).map((i) => {
        const n = now.first + i
        return (
          <p key={n} style={{ top: n * m.rowHeight }}>
            <small>{n0(n + 1)}</small> {people[n % 6]}: {foods[(n * 5 + 3) % 7]}
          </p>
        )
      }),
    [now.first, now.last],
  )
  useLayoutEffect(() => {
    if (!from.current) return
    clock(performance.now() - from.current)
    from.current = 0
  }, [lines])
  const start = () => {
    from.current = performance.now()
  }
  const [a, b] = [-spare, 7 + spare],
    y = (r: number) => 14 + (r + 14) * 3.1
  return (
    <>
      <Goal now={{ rows, nodes: now.built, gap: now.gap, seen }} />
      <Pick
        label="Dishes since the site began"
        options={[
          [100, '100'],
          [1000, '1,000'],
          [10000, '10,000'],
        ]}
        value={rows}
        set={(n) => {
          start()
          fill(n)
          if (box.current) box.current.scrollTop = 0
        }}
      />
      <Pick
        label="Build"
        options={[
          ['all', 'all rows'],
          ['seen', 'only what can be seen'],
        ]}
        value={all ? 'all' : 'seen'}
        set={(v) => {
          start()
          way(v === 'all')
        }}
      />
      {!all && (
        <Slide
          label="Rows in reserve, above and below"
          value={spare}
          set={keep}
          max={30}
          show={String(spare)}
        />
      )}
      <div
        ref={box}
        className="wb-long"
        tabIndex={0}
        role="region"
        aria-label="The list. It can be scrolled"
        onScroll={(e) => move(e.currentTarget.scrollTop)}
      >
        <div style={{ height: rows * m.rowHeight }}>{lines}</div>
      </div>
      <Row>
        <Do run={() => box.current?.scrollTo({ top: rows * m.rowHeight })}>Jump to the end</Do>
        <Reset name="Back to the top" run={() => box.current?.scrollTo({ top: 0 })} />
      </Row>
      {!all && (
        <Stage
          h={196}
          label={now.gap ? `A gap of ${now.gap} rows after a swipe` : 'No gap after a swipe'}
        >
          <rect
            x={60}
            y={y(Math.max(-14, a))}
            width={130}
            height={(Math.min(44, b) - Math.max(-14, a)) * 3.1}
            rx={4}
            fill="#9fc3ff"
            stroke="#15171b"
            strokeWidth={1.5}
          />
          <rect
            x={60}
            y={y(0)}
            width={130}
            height={7 * 3.1}
            fill="#7fe5b4"
            stroke="#15171b"
            strokeWidth={2}
          />
          <text className="rg-ink dark" x={125} y={y(3.5) + 4} style={{ fontSize: 12 }}>
            you see this
          </text>
          <path
            d={`M206 ${y(3.5)}C236 ${y(4)} 236 ${y(speed + 3)} 212 ${y(speed + 3.5)}`}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2.5}
          />
          <path
            d={`M218 ${y(speed + 1.6)}L208 ${y(speed + 3.5)}L219 ${y(speed + 5)}`}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2.5}
          />
          <text className="rg-ink soft" x={240} y={y(speed / 2 + 2)} style={{ textAnchor: 'start' }}>
            a quick swipe
          </text>
          <text
            className="rg-ink soft"
            x={240}
            y={y(speed / 2 + 2) + 16}
            style={{ textAnchor: 'start' }}
          >
            of {speed} rows
          </text>
          <rect
            x={52}
            y={y(speed)}
            width={146}
            height={7 * 3.1}
            rx={3}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2.5}
            strokeDasharray="6 4"
          />
          {now.gap > 0 && (
            <rect
              x={60}
              y={y(Math.max(speed, b))}
              width={130}
              height={(speed + 7 - Math.max(speed, b)) * 3.1}
              fill="#ff9c86"
              stroke="#15171b"
              strokeWidth={1.5}
            />
          )}
        </Stage>
      )}
      <Stats
        items={[
          ['Rows in the page', n0(now.built)],
          ['Your browser took', ms ? (ms < 1 ? 'under 1 ms' : Math.round(ms) + ' ms') : '-'],
          ['Read down to', n0(seen)],
        ]}
      />
      <Say>
        <b>
          {all
            ? rows > 1000
              ? 'Your browser has just built 10,000 rows, for real. Seven of them can be seen.'
              : 'With a short list, there’s nothing to save. Try 10,000.'
            : now.gap
              ? 'Hardly any work. But after a quick swipe, people look at a white gap for a moment.'
              : 'The scrollbar believes in 10,000 rows. The page has only a handful.'}
        </b>
      </Say>
    </>
  )
}

// ——— The tab that stayed open all week
export function MondaytabSim({ set: _ }: { set: Sims['mondaytab'] }) {
  const [keep, days] = useState(0),
    [back, forms] = useState(0),
    [news, tell] = useState<m.News>('never'),
    now = m.oldTab(keep, back, news)
  return (
    <>
      <Goal now={{ errors: now.errors, lost: now.lost, keep }} />
      <Slide
        label="Old files stay on the server for"
        value={keep}
        set={days}
        max={7}
        show={keep === 1 ? '1 day' : keep + ' days'}
      />
      <Slide
        label="The server understands older forms"
        value={back}
        set={forms}
        max={4}
        show={back ? back + ' back' : 'none'}
      />
      <Pick label="When there’s a new version" options={m.manners} value={news} set={tell} />
      <ol className="wb-week" aria-label="Kim’s week with one tab">
        {now.list.map((d) => (
          <li key={d.day} className={d.hue}>
            <b>{d.day}</b>
            <span>
              <i title="In the tab">tab v{d.version}</i>
              <i title="On the server">server v{d.now}</i>
            </span>
            <p>Kim {d.say}.</p>
          </li>
        ))}
      </ol>
      <Stats
        items={[
          ['Errors', now.errors],
          ['Texts lost', now.lost],
          ['On Friday, the tab has', 'v' + now.version],
        ]}
      />
      <Say>
        <b>
          {now.lost
            ? 'Very up to date. And half a comment is gone.'
            : now.errors
              ? 'For you, version 1 is history. For Kim, it’s the only one there is.'
              : keep > 2
                ? 'No errors. You’re keeping more old files than you need, though.'
                : 'Kim hasn’t noticed four releases. That’s how it should be.'}
        </b>
      </Say>
    </>
  )
}

// ——— Where did the focus go?
export function WheretoSim({ set: _ }: { set: Sims['whereto'] }) {
  const [on, set] = useState<m.Manner[]>([]),
    [d, go] = useState(m.desk()),
    press = (key: 'Tab' | 'Enter' | 'Esc') => go(m.hit(d, key, on)),
    ring = (name: string) => (d.focus === name ? 'ring' : '')
  return (
    <>
      <Goal now={{ gone: 3 - d.dishes.length, escaped: d.escaped, lost: d.lost, keys: d.keys }} />
      <Picks
        label="How the window behaves"
        items={m.courtesies}
        on={on}
        flip={(k) => {
          set(flip(on, k))
          go(m.desk())
        }}
      />
      <Win address="table.example/saturday" label="The page, with a frame around the focus">
        <div className={'wb-desk' + (d.open ? ' behind' : '')} aria-hidden>
          <p>
            <span className={ring('Menu')}>Menu</span>
            <span className={ring('Search')}>Search</span>
          </p>
          {d.dishes.map((x) => (
            <p key={x}>
              <b>{x}</b>
              <span className={ring('Delete ' + x)}>Delete</span>
            </p>
          ))}
          <p>
            <span className={ring('Help')}>Help</span>
          </p>
          {d.open && (
            <div>
              <b>Delete {d.open.toLowerCase()}?</b>
              <p>
                <span className={ring('Keep it')}>Keep it</span>
                <span className={ring('Yes, delete it')}>Yes, delete it</span>
              </p>
            </div>
          )}
        </div>
      </Win>
      <p className="wb-heard" aria-live="polite">
        <small>The screen reader says</small>
        <b>{d.heard}</b>
      </p>
      <div className="wb-keys" role="group" aria-label="Your keyboard">
        <button onClick={() => press('Tab')}>Tab ⇥</button>
        <button onClick={() => press('Enter')}>Enter ↵</button>
        <button onClick={() => press('Esc')}>Esc</button>
      </div>
      <Row>
        <Reset run={() => go(m.desk())} />
      </Row>
      <Stats
        items={[
          ['Keys pressed', d.keys],
          ['Focus lost', d.lost],
          ['Closed with Esc', d.escaped],
        ]}
      />
      <Say>
        <b>
          {d.lost
            ? d.open
              ? 'The window is open, and you’re still behind it. Go on with Tab, and you’ll walk through a page you can’t see.'
              : 'You’re back at the very top, and have to walk through everything again.'
            : d.keys
              ? 'You always know where you are.'
              : 'You have no mouse, and you only know what’s in the gray box.'}
        </b>
      </Say>
    </>
  )
}

// ——— Dinner at eight
export function DinnerSim({ set: _ }: { set: Sims['dinner'] }) {
  const [on, set] = useState<m.Repair[]>([]),
    now = m.eight(on),
    seconds = (n: number) => (n / 1000).toFixed(1) + ' s'
  return (
    <>
      <Goal
        now={{
          first: now.first,
          photo: now.photo,
          ready: now.program,
          twice: now.twice,
          stale: now.stale,
          minutes: now.minutes,
        }}
      />
      <Picks
        label="Seven o’clock. What do you repair?"
        items={m.repairs.map((r) => ({ key: r.key, name: r.name, cost: r.minutes + ' min' }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Stats
        items={[
          ['Minutes needed', now.minutes + ' of 60'],
          ['The list is there after', seconds(now.first)],
          ['Wrong on the screens', now.twice + now.stale],
        ]}
      />
      <Times
        label="Theo opens the page on the bus"
        end={5000}
        rows={[
          { name: 'Page', spans: [{ from: 0, to: now.page, look: 'cool' }] },
          {
            name: 'Program',
            spans: [{ from: now.page, to: now.program, look: 'violet', say: 'loads' }],
          },
          {
            name: 'List',
            spans: [
              { from: now.list, to: 5000, look: now.list > 1000 ? 'warm' : 'good', say: 'can be read' },
            ],
          },
          {
            name: 'Photos',
            spans: [
              {
                from: now.photo,
                to: 5000,
                look: now.photo > 1200 ? 'warm' : 'good',
                say: now.jumps ? '' : 'nothing jumps',
              },
            ],
          },
        ]}
      />
      <div className="wb-both">
        <Win narrow address="Ben’s phone" label="Ben’s phone">
          <h4>Dishes</h4>
          {now.ben.map((x, i) => (
            <p key={i} className={i > 1 && x === 'Bread' ? 'odd' : ''}>
              {x}
            </p>
          ))}
        </Win>
        <Win narrow address="Noor’s phone" label="Noor’s phone">
          <h4 className={now.count !== now.noor.length ? 'odd' : ''}>
            {now.count === 1 ? '1 dish' : now.count + ' dishes'}
          </h4>
          {now.noor.map((x, i) => (
            <p key={i} className={i > 1 && x === 'Bread' ? 'odd' : ''}>
              {x}
            </p>
          ))}
        </Win>
      </div>
      <Say>
        <b>
          {now.minutes > 60
            ? 'The guests are ringing the bell, and you’re still typing.'
            : now.twice
              ? 'Ben tapped, and the answer got lost in a tunnel. So the phone sent it again.'
              : now.stale
                ? 'Noor’s phone was asleep, and it still believes what was true at seven.'
                : now.first > 1000 || now.photo > 1200 || now.program > 1500
                  ? 'Everything’s right now. Theo is on the bus, and is still waiting for a part of it.'
                  : 'Eight o’clock. Soup, bread and pie, once each, on every phone.'}
        </b>
      </Say>
    </>
  )
}
