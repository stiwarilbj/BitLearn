import { useState } from 'react'
import { ArrowRight, Eye } from 'lucide-react'
import { Do, Goal, Pick, plural, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Log, Mono, Picks, Plot, short } from './Rig'
import type { Sims } from './model'
import * as m from './watch'

const dollars = (n: number) => (n >= 10 ? '$' + n0(n) : '$' + n.toFixed(n ? 2 : 0))

// ——— Four numbers on the wall
export function GoldenSim({ set: _ }: { set: Sims['golden'] }) {
  const [on, set] = useState<m.Gauge[]>(['cpu', 'temp', 'users', 'lines']),
    [at, go] = useState(0),
    now = m.wall(on),
    day = m.mornings[at],
    seen = now.list[at].seen
  return (
    <>
      <Goal now={{ seen: now.seen, screens: on.length }} />
      <Picks
        label="There’s room for four on the wall"
        items={m.gauges.map((g) => ({ key: g.key, name: g.name }))}
        on={on}
        flip={(k) => set(on.includes(k) || on.length < 4 ? flip(on, k) : on)}
      />
      <Pick
        label="Five mornings"
        options={m.mornings.map((_, i) => [i, 'Morning ' + (i + 1)] as const)}
        value={at}
        set={go}
      />
      <Stage
        h={170}
        label={`${day.name}. ${seen ? 'You can see it on the wall.' : 'The wall shows nothing.'}`}
      >
        <rect x={6} y={4} width={388} height={162} rx={10} fill="#15171b" />
        {on.map((g, i) => {
          const [x, y] = [16 + (i % 2) * 188, 14 + Math.floor(i / 2) * 76],
            line = m.curve(g, at),
            hit = (day.show as readonly string[]).includes(g)
          return (
            <g key={g}>
              <rect x={x} y={y} width={180} height={68} rx={6} fill="#262a31" />
              <text x={x + 8} y={y + 15} style={{ fill: '#e8ebf0', fontSize: 10.5, fontWeight: 600 }}>
                {m.gauges.find((z) => z.key === g)!.name}
              </text>
              <path
                d={line
                  .map(
                    (v, t) =>
                      `${t ? 'L' : 'M'}${(x + 8 + t * 6.8).toFixed(1)} ${(y + 62 - v * 40).toFixed(1)}`,
                  )
                  .join('')}
                fill="none"
                stroke={hit ? '#ff8f77' : '#7fe3ae'}
                strokeWidth={2.2}
              />
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['This morning', day.name],
          ['Mornings you’d notice', `${now.seen} of 5`],
        ]}
      />
      <Say>
        <b>
          {seen
            ? `You can see it at a glance. ${day.what}`
            : `Nothing unusual on the wall. In fact: ${day.what.charAt(0).toLowerCase() + day.what.slice(1)}`}
        </b>
      </Say>
    </>
  )
}

// ——— A diary worth reading
export function LogbookSim({ set: _ }: { set: Sims['logbook'] }) {
  const [on, set] = useState<m.Ink[]>(['every']),
    now = m.diary(on),
    parts = m.inks.filter((i) => on.includes(i.key) && i.key !== 'every').map((i) => i.say)
  return (
    <>
      <Goal now={{ answered: now.answered, cost: now.cost, secret: +now.secret }} />
      <Picks
        label="What does each line hold?"
        items={m.inks.map((i) => ({ key: i.key, name: i.name, cost: i.bytes + ' bytes' }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Mono hue={now.secret ? 'bad' : undefined}>
        {on.includes('every') && 'entered function a()  left function a()  entered function b()  … '}
        {parts.join('  ') || (on.includes('every') ? '' : '(an empty line)')}{' '}
        {parts.length > 0 || on.length === 0 ? 'ERROR' : ''}
      </Mono>
      <Log
        label="Questions on a bad day"
        items={now.list.map((a) => ({
          at: a.ok ? 'yes' : 'no',
          say: a.q,
          hue: a.ok ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Stats
        items={[
          ['Questions it answers', `${now.answered} of 4`],
          ['One line', n0(now.bytes) + ' bytes'],
          ['A month', dollars(now.cost)],
        ]}
      />
      <Say>
        <b>
          {now.secret
            ? 'There’s a card number in your log now. Everyone who may read logs can read it, too.'
            : on.includes('every')
              ? 'Thousands of lines that say “I’m fine”, and somewhere among them, the one you need.'
              : now.answered === 4
                ? 'A hundred bytes, and on a bad day, they answer everything you’d ask.'
                : 'What will you want to know when it’s 3 am and Ana is on the phone?'}
        </b>
      </Say>
    </>
  )
}

// ——— Follow one request
export function SpanlineSim({ set: _ }: { set: Sims['spanline'] }) {
  const [on, set] = useState({ once: false, cache: false, later: false, side: false }),
    list = m.trace(on),
    total = list[0].long,
    used = Object.values(on).filter(Boolean).length,
    x = (t: number) => 128 + (t / 1500) * 262
  const names: [keyof typeof on, string][] = [
    ['once', 'Ask for all seats at once'],
    ['cache', 'Keep the show in the cache'],
    ['later', 'Send the mail afterward'],
    ['side', 'Fetch the show and the seats side by side'],
  ]
  return (
    <>
      <Goal now={{ total, changes: used }} />
      <Head>One click on “Buy”, and where the time goes</Head>
      <Stage
        h={24 + list.length * 17}
        label={`One purchase takes ${total} milliseconds in ${list.length - 1} steps.`}
      >
        {[0, 500, 1000, 1500].map((t) => (
          <g key={t}>
            <path
              d={`M${x(t)} 6V${12 + list.length * 17}`}
              stroke="#8a93a3"
              strokeWidth={1}
              opacity={0.35}
            />
            <text className="rg-ink soft" x={Math.min(376, x(t))} y={22 + list.length * 17}>
              {t ? t / 1000 + ' s' : '0'}
            </text>
          </g>
        ))}
        {list.map((s, i) => (
          <g key={s.name}>
            <text className="rg-ink soft start" x={2 + s.deep * 6} y={18 + i * 17}>
              {s.name}
            </text>
            <rect
              x={x(s.from)}
              y={8 + i * 17}
              width={Math.max(2.5, x(s.from + s.long) - x(s.from))}
              height={12}
              rx={3}
              fill={
                !i
                  ? 'var(--ink)'
                  : s.long > 250
                    ? '#ff8f77'
                    : s.name.startsWith('Seat')
                      ? '#ffcf4a'
                      : '#9dc1ff'
              }
            />
          </g>
        ))}
      </Stage>
      <Row>
        {names.map(([k, name]) => (
          <Toggle key={k} on={on[k]} set={(v) => set({ ...on, [k]: v })}>
            {name}
          </Toggle>
        ))}
      </Row>
      <Stats
        items={[
          ['Ana waits', total + ' ms'],
          ['Steps', String(list.length - 1)],
          ['Changes', String(used)],
        ]}
      />
      <Say>
        <b>
          {!on.once
            ? 'Look at the staircase: eight short steps, one after the other. Each one looks harmless.'
            : !on.later
              ? 'Why does Ana have to wait for a mail that arrives later anyway?'
              : total <= 600
                ? 'What’s left is the payment partner. That isn’t your time to save.'
                : 'What’s the longest bar now? Everything else can wait.'}
        </b>
      </Say>
    </>
  )
}

// ——— Count without going broke
export function CardinalSim({ set: _ }: { set: Sims['cardinal'] }) {
  const [a, one] = useState<m.Tag[]>(['page', 'status', 'server', 'country']),
    [b, two] = useState<m.Tag[]>([]),
    now = m.counters(a, b)
  return (
    <>
      <Goal now={{ answered: now.answered, cost: now.cost }} />
      {(
        [
          ['First', a, one],
          ['Second', b, two],
        ] as const
      ).map(([name, on, put]) => (
        <div key={name}>
          <Head>
            {`${name} counter: ` +
              (on.length
                ? m.tags
                    .filter((t) => on.includes(t.key))
                    .map((t) => short(t.many))
                    .join(' × ') + ` = ${short(m.series(on).n)} numbers`
                : 'not in use')}
          </Head>
          <Row>
            {m.tags.map((t) => (
              <Toggle key={t.key} on={on.includes(t.key)} set={() => put(flip(on, t.key))}>
                {name[0] === 'F' ? '1' : '2'}: {t.name.replace('Which ', '')}
              </Toggle>
            ))}
          </Row>
        </div>
      ))}
      <Log
        label="Questions"
        items={now.list.map((w) => ({
          at: w.ok ? 'yes' : 'no',
          say: w.q,
          hue: w.ok ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Stats
        items={[
          ['Numbers to keep', short(now.n)],
          ['A month', dollars(now.cost)],
        ]}
      />
      <Say>
        <b>
          {a.includes('customer') || b.includes('customer')
            ? 'One number for each customer, times everything else. That belongs in a log line, not on a counter.'
            : now.answered === 3 && now.cost <= 20
              ? 'The same questions, for much less. Within one counter, you multiply. Between two, you add.'
              : now.cost > 100
                ? 'Each new label multiplies everything that’s already there.'
                : 'Cheap. But can it answer your questions?'}
        </b>
      </Say>
    </>
  )
}

// ——— A picture that lies
export function ZoomoutSim({ set: _ }: { set: Sims['zoomout'] }) {
  const steps = [1, 3, 12, 36, 72],
    [step, size] = useState(4),
    [how, use] = useState<'mean' | 'max'>('mean'),
    now = m.zoom(steps[step], how),
    each = steps[step] * 5
  return (
    <>
      <Goal now={{ points: now.at.length, top: now.top }} />
      <Slide
        label="One point stands for"
        value={step}
        set={size}
        min={0}
        max={4}
        show={each < 60 ? each + ' min' : plural(each / 60, 'hour')}
      />
      <Pick
        label="What does the point show?"
        options={[
          ['mean', 'The average'],
          ['max', 'The longest'],
        ]}
        value={how}
        set={use}
      />
      <Plot
        label={`Waiting time over a day, ${now.at.length} points`}
        rows={[{ name: 'Waiting time', hue: now.hidden ? 'cool' : 'bad', at: now.at }]}
        from="midnight"
        to="midnight"
        unit=" s"
        top={now.hidden ? 1 : undefined}
      />
      <Stats
        items={[
          ['Points on the screen', String(now.at.length)],
          ['Highest point', now.top.toFixed(1) + ' s'],
          ['What really happened', '6 seconds, for 20 minutes'],
        ]}
      />
      <Say>
        <b>
          {now.hidden
            ? 'A quiet day, it seems. At 6:20 pm, everyone waited for six seconds.'
            : how === 'mean' && now.top < 5
              ? 'There’s something there. But it looks far more harmless than it was.'
              : now.at.length > 24
                ? 'Now you see it. But for a whole year, that’s a hundred thousand points.'
                : 'Few points, and nothing is hidden. The peak can’t drown in the average.'}
        </b>
      </Say>
    </>
  )
}

// ——— The alarm that cried wolf
export function WolfSim({ set: _ }: { set: Sims['wolf'] }) {
  const [on, set] = useState<m.Bell[]>(m.alarms.map((a) => a.key)),
    now = m.week(on)
  return (
    <>
      <Goal now={{ caught: now.caught, rings: now.rings }} />
      <Picks
        label="What may wake Dev?"
        items={m.alarms.map((a) => ({
          key: a.key,
          name: a.name,
          cost: a.night > 1 ? `${a.night} times a week` : 'once a week',
        }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Stage h={86} label={`${now.rings} calls a week, ${now.real} of them for something real.`}>
        {range(now.rings).map((i) => (
          <g key={i} transform={`translate(${20 + (i % 14) * 27} ${14 + Math.floor(i / 14) * 30})`}>
            <path
              d="M0 12h18l-3-4V4a6 6 0 0 0-12 0v4z M7 14a2.4 2.4 0 0 0 4 0"
              fill={i < now.real ? '#ff8f77' : '#c3c9d3'}
              stroke="#15171b"
              strokeWidth={1.4}
            />
          </g>
        ))}
        <text className="rg-ink soft start" x={14} y={82}>
          red: it was worth getting up
        </text>
      </Stage>
      <Bars
        label="How Dev reacts"
        rows={[
          {
            name: 'Dev still gets up',
            part: now.trust / 100,
            say: `${Math.round(now.trust)} of 100 times`,
            hue: now.trust > 80 ? 'good' : 'bad',
          },
          {
            name: 'Real trouble caught',
            part: now.caught / 3,
            say: `${now.caught.toFixed(1)} of 3`,
            hue: now.caught > 2.5 ? 'good' : 'bad',
          },
        ]}
      />
      <Say>
        <b>
          {now.trust < 40
            ? 'The phone rings nearly four times a night. Dev has put it under a pillow.'
            : now.real < 3
              ? 'Quiet nights. But something real is happening, and nobody’s calling.'
              : now.rings === 3
                ? 'Three calls a week, and each one matters. Fewer alarms, and more gets noticed.'
                : 'Better. What would Dev do about the other ones at 3 am? Nothing.'}
        </b>
      </Say>
    </>
  )
}

// ——— Is it me or them?
export function OutsideSim({ set: _ }: { set: Sims['outside'] }) {
  const [at, next] = useState(0),
    [seen, look] = useState<m.Look[]>([]),
    [solved, solve] = useState<{ name: string; looks: number }[]>([]),
    fault = m.faults[at % 4],
    left = m.suspects(at % 4, seen),
    done = left.length === 1,
    looks = solved.reduce((n, s) => n + s.looks, 0) + (done || solved.length < 4 ? seen.length : 0)
  const rows: [m.Look, string, string][] = [
    [
      'inside',
      'Look from the office',
      fault.inside ? 'Everything works here.' : 'Buying a ticket fails here, too.',
    ],
    [
      'outside',
      'Ask robots in four cities',
      m.places.map((p, i) => `${p}: ${fault.outside[i] ? 'fine' : 'fails'}`).join(', ') + '.',
    ],
    ['partner', 'Send the partner a test payment', fault.partner ? 'It goes through.' : 'No answer.'],
  ]
  return (
    <>
      <Goal now={{ solved: solved.length + (done ? 1 : 0), looks }} />
      <Head>{`Trouble ${at + 1} of 4. Customers write, “it doesn’t work.” Where do you look?`}</Head>
      <Row>
        {rows.map(([k, name]) => (
          <Do key={k} run={() => look([...seen, k])} off={seen.includes(k) || done}>
            <Eye /> {name}
          </Do>
        ))}
      </Row>
      <Log
        label="What you know"
        items={
          seen.length
            ? seen.map((k) => ({ at: '✓', say: rows.find((r) => r[0] === k)![2], hue: 'cool' as const }))
            : [{ at: '?', say: 'Nothing yet, except that people are complaining.' }]
        }
      />
      <Picks
        label="What still fits"
        items={m.faults.map((f) => ({ key: f.name, name: f.name }))}
        on={left}
        flip={() => {}}
        off
      />
      <Row>
        <Do
          run={() => {
            solve([...solved, { name: fault.name, looks: seen.length }])
            next(at + 1)
            look([])
          }}
          off={!done || at === 3}
        >
          <ArrowRight /> Next trouble
        </Do>
      </Row>
      <Stats
        items={[
          ['Causes found', `${solved.length + (done ? 1 : 0)} of 4`],
          ['Looks so far', String(looks)],
        ]}
      />
      <Say>
        <b>
          {done
            ? `Only one thing still fits: ${left[0].charAt(0).toLowerCase() + left[0].slice(1)}.`
            : seen.length
              ? `${left.length} causes still fit. Which look would tell them apart?`
              : 'From your own desk, you only see your own desk.'}
        </b>
      </Say>
    </>
  )
}

// ——— Slow since Tuesday
export function TuesdaySim({ set: _ }: { set: Sims['tuesday'] }) {
  const [cut, slice] = useState<m.Cut>('browser'),
    [tried, add] = useState<m.Cut[]>(['browser']),
    [undo, back] = useState<string | null>(null),
    [undone, count] = useState(0),
    fixed = m.changes.find((c) => c.key === undo)?.fix ?? false,
    c = m.cuts.find((x) => x.key === cut)!,
    spread = Math.max(...c.rows.map((r) => r.now)) / Math.min(...c.rows.map((r) => r.now)),
    all = fixed ? 0.4 : 0.9
  return (
    <>
      <Goal now={{ wait: all, undone }} />
      <Pick
        label="Slice the average by"
        options={m.cuts.map((x) => [x.key, x.name] as const)}
        value={cut}
        set={(k) => {
          slice(k)
          if (!tried.includes(k)) add([...tried, k])
        }}
      />
      <Bars
        label={'Waiting time by ' + c.name}
        rows={c.rows.map((r) => {
          const now = fixed ? r.before : r.now
          return {
            name: r.name,
            part: Math.min(1, now / 9.1),
            say: `${r.before} → ${now} s`,
            hue: now > 2 * r.before ? ('bad' as const) : ('good' as const),
            limit: r.before / 9.1,
          }
        })}
      />
      <Grid
        label="What changed this week"
        head={['What changed', 'When', '']}
        rows={m.changes.map((x) => ({
          key: x.key,
          cells: [x.name, x.day, undo === x.key ? 'taken back' : ''],
          hue: undo === x.key ? (x.fix ? ('good' as const) : ('warm' as const)) : ('dim' as const),
        }))}
      />
      <Row>
        {m.changes.map((x) => (
          <Do
            key={x.key}
            off={undo === x.key || fixed}
            run={() => {
              back(x.key)
              count(undone + 1)
            }}
          >
            Undo: {x.name}
          </Do>
        ))}
      </Row>
      <Stats
        items={[
          ['Average wait', all + ' s'],
          ['Slices looked at', String(tried.length)],
          ['Changes undone', String(undone)],
        ]}
      />
      <Say>
        <b>
          {fixed
            ? 'Back to normal. It hit your best customers, the ones with more than 50 orders. The average only whispered it.'
            : undo
              ? 'Nothing got better. That was a guess, and guesses cost time.'
              : spread < 1.3
                ? 'All equally slow. It has nothing to do with this one, so slice differently.'
                : spread > 10
                  ? 'There it is. People with many orders wait more than nine seconds.'
                  : 'One of them stands out. Now you know where to look.'}
        </b>
      </Say>
    </>
  )
}
