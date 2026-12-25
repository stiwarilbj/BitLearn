import { useState } from 'react'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Key, Mono, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './rollout'

const time = (min: number) =>
  min < 1
    ? 'seconds'
    : min < 120
      ? plural(Math.round(min), 'minute')
      : plural(Math.round((min / 60) * 10) / 10, 'hour')

// ——— Most trouble is homemade
export function BatchesSim({ set: _ }: { set: Sims['batches'] }) {
  const [at, take] = useState(5),
    [tests, check] = useState(false),
    size = m.sizes[at],
    now = m.quarter(size, tests)
  return (
    <>
      <Goal now={{ down: now.down, longest: now.longest }} />
      <Slide label="Changes in one release" value={at} set={take} min={0} max={5} show={String(size)} />
      <Row>
        <Toggle on={tests} set={check}>
          Let tests run before each release
        </Toggle>
      </Row>
      <Stage
        h={150}
        label={`${now.count} releases, ${now.releases.filter((r) => r.wrong).length} of them broken.`}
      >
        {now.releases.map((r) => {
          const x = 14 + r.from * 6.24,
            w = r.size * 6.24
          return (
            <g key={r.from}>
              <rect
                x={x}
                y={102 - Math.min(86, r.size * 1.4 + 8)}
                width={Math.max(3, w - 2)}
                height={Math.min(86, r.size * 1.4 + 8)}
                rx={3}
                fill={r.wrong ? '#ff8f77' : '#7fe3ae'}
                stroke="#15171b"
                strokeWidth={size > 2 ? 2 : 0.8}
              />
            </g>
          )
        })}
        {range(60).map((i) => {
          const bad = (tests ? m.rotten.slice(0, 1) : m.rotten).includes(i)
          return (
            <circle
              key={i}
              cx={17 + i * 6.24}
              cy={114}
              r={bad ? 3.4 : 2}
              fill={bad ? '#e5484d' : '#8a90a0'}
            />
          )
        })}
        <text className="rg-ink soft start" x={14} y={138}>
          January
        </text>
        <text className="rg-ink soft" x={200} y={138}>
          60 changes
        </text>
        <text className="rg-ink soft end" x={388} y={138}>
          March
        </text>
      </Stage>
      <Stats
        items={[
          ['Releases', String(now.count)],
          ['Broken in all', time(now.down)],
          ['The worst one', time(now.longest)],
          ['A change waits', now.wait < 2 ? 'a day' : `${now.wait} days`],
        ]}
      />
      <Say>
        <b>
          {size === 60
            ? 'Once a quarter, everything at once. Something’s broken, and there are 60 suspects.'
            : size > 5
              ? 'Better. But if it breaks, you still have to look through a whole stack.'
              : tests
                ? 'Small releases, checked beforehand. What still slips through is found within minutes.'
                : 'The same 60 changes with the same three mistakes. But if something breaks, you know at once what it was.'}
        </b>
      </Say>
    </>
  )
}

// ——— One canary first
export function CanarySim({ set: _ }: { set: Sims['canary'] }) {
  const [which, load] = useState(1),
    [share, first] = useState(4),
    [watch, stay] = useState(5),
    [look, compare] = useState(false),
    v = m.versions[which],
    o = { first: m.shares[share], watch, look },
    now = m.canary({ ...o, bad: v.bad }),
    [a, b] = [m.canary({ ...o, bad: 0.5 }), m.canary({ ...o, bad: 3 })],
    at = m.lines({ first: m.shares[share], watch, bad: v.bad }),
    fine = which === 0
  return (
    <>
      <Goal now={{ hurt: Math.max(a.hurt, b.hurt), seen: +(a.seen && b.seen) }} />
      <Pick
        label="Which version is coming today?"
        options={m.versions.map((x, i) => [i, `${x.name}, ${x.say}`] as const)}
        value={which}
        set={load}
      />
      <Slide
        label="It goes first to"
        value={share}
        set={first}
        min={0}
        max={4}
        show={m.shares[share] + '% of people'}
      />
      <Slide
        label="Then wait for"
        value={watch}
        set={stay}
        min={1}
        max={30}
        show={plural(watch, 'minute')}
      />
      <Row>
        <Toggle on={look} set={compare}>
          Compare it with the old version
        </Toggle>
      </Row>
      <Plot
        label={`Failures of ${v.name} next to the old version.`}
        rows={[
          { name: 'old', hue: 'dim', at: at.map((x) => x.old) },
          { name: 'new', hue: fine ? 'good' : 'bad', at: at.map((x) => (look ? x.fresh : x.old)) },
        ]}
        top={which === 2 ? 5 : 2.4}
        unit="% fail"
        from="0"
        to={plural(watch, 'minute')}
        h={150}
      />
      <Stats
        items={[
          ['People on the new one', n0(36000 * (m.shares[share] / 100)) + ' a minute'],
          ['Sure after', !look ? 'nobody’s looking' : fine ? 'nothing to see' : time(now.needs)],
          ['Failed orders', fine ? '0' : n0(now.hurt)],
        ]}
      />
      <Say>
        <b>
          {fine
            ? 'This one’s fine. It goes on to everyone, and nobody noticed anything.'
            : !look
              ? 'It’s broken, and nobody’s looking. It goes to everyone, and after 45 minutes, customers are calling.'
              : !now.seen
                ? 'Too few people or too little time. The two lines still look alike, so it goes on to everyone.'
                : now.hurt > 100
                  ? 'You noticed. But quite a few people had a bad day because of it.'
                  : 'Caught. A few dozen felt it, and 36,000 others didn’t.'}
        </b>
      </Say>
    </>
  )
}

// ——— Two of everything for a minute
export function BluegreenSim({ set: _ }: { set: Sims['bluegreen'] }) {
  const [way, choose] = useState<m.Way>('stop'),
    [warm, heat] = useState(false),
    [step, go] = useState(0),
    [bad, broken] = useState(true),
    now = m.swap(way, warm, bad),
    test = m.swap(way, warm, true),
    old = way === 'two' ? 10 : 10 - step * 2.5,
    pick = (w: m.Way) => (choose(w), go(0))
  const server = (x: number, y: number, hue: string, live: boolean, k: string) => (
    <g key={k} opacity={live ? 1 : 0.35}>
      <rect x={x} y={y} width={27} height={24} rx={5} fill={hue} stroke="#15171b" strokeWidth={2} />
      <path d={`M${x + 6} ${y + 9}h15M${x + 6} ${y + 15}h9`} stroke="#15171b" strokeWidth={1.8} />
    </g>
  )
  return (
    <>
      <Goal now={{ trouble: test.trouble }} />
      <Pick
        label="How does the new version get in?"
        options={[
          ['stop', 'Close, replace, open'],
          ['one', 'One server after the other'],
          ['two', 'Build a second set next door'],
        ]}
        value={way}
        set={pick}
      />
      <Row>
        <Toggle on={warm} set={heat}>
          Warm up the new ones first
        </Toggle>
        <Toggle on={bad} set={broken}>
          The new version is broken
        </Toggle>
      </Row>
      <Slide
        label="Step"
        value={step}
        set={go}
        min={0}
        max={4}
        show={['before', 'started', 'halfway', 'nearly', 'done'][step]}
      />
      <Stage h={138} label="Two groups of ten servers, and the sign that shows people the way.">
        {way === 'two' ? (
          <>
            {range(10).map((i) => server(48 + i * 33, 14, '#9dc1ff', step < 4, 'a' + i))}
            {range(10).map((i) => step > 0 && server(48 + i * 33, 92, '#7fe3ae', step === 4, 'b' + i))}
            <path
              d={step === 4 ? 'M20 66L40 100' : 'M20 66L40 32'}
              stroke="var(--ink)"
              strokeWidth={4}
            />
            <circle cx={20} cy={66} r={8} fill="#ffcf4a" stroke="#15171b" strokeWidth={2.4} />
            <text className="rg-ink soft" x={210} y={70}>
              {
                [
                  'Everyone’s on the old ones',
                  'The new ones start. Nobody uses them yet',
                  'Now they’re tested',
                  'Everything ready …',
                  'The sign is turned. That took a second',
                ][step]
              }
            </text>
          </>
        ) : (
          <>
            {range(10).map((i) =>
              server(
                48 + i * 33,
                30,
                i < old ? '#9dc1ff' : '#7fe3ae',
                way === 'one' || step === 0 || step === 4,
                'c' + i,
              ),
            )}
            <text className="rg-ink soft" x={210} y={84}>
              {way === 'stop'
                ? [
                    'Everyone’s on the old ones',
                    'Closed for maintenance',
                    'Closed for maintenance',
                    'Closed for maintenance',
                    'Open again',
                  ][step]
                : [
                    'Everyone’s on the old ones',
                    '3 of 10 replaced',
                    'Half old, half new',
                    '8 of 10 replaced',
                    'All replaced',
                  ][step]}
            </text>
          </>
        )}
      </Stage>
      <Stats
        items={[
          ['Closed', now.dark ? time(now.dark) : 'never'],
          ['Machines', String(now.machines)],
          ['Old and new mixed', now.mixed ? time(now.mixed) : 'never'],
          ['The way back', now.back < 1 ? '5 seconds' : time(now.back)],
        ]}
      />
      <Say>
        <b>
          {way === 'stop'
            ? 'Simple, and closed twice if it goes wrong: once for going there, and once for coming back.'
            : way === 'one'
              ? 'Nobody’s standing in front of a closed door. But for 20 minutes, two versions answer, and going back takes as long.'
              : warm
                ? 'Twice as many machines for an hour. In return, both ways take a second.'
                : 'The sign is turned quickly. But the new servers have empty caches, and stumble for the first few minutes.'}
        </b>
      </Say>
    </>
  )
}

// ——— A switch for every feature
export function FlagsSim({ set: _ }: { set: Sims['flags'] }) {
  const [on, put] = useState(false),
    [team, us] = useState(false),
    [beta, them] = useState(false),
    [percent, some] = useState(100),
    [notOld, skip] = useState(false),
    now = m.audience({ on, team, beta, percent, notOld })
  return (
    <>
      <Goal now={{ count: now.count, team: now.team, angry: now.angry, on: +on }} />
      <Row>
        <Toggle on={on} set={put}>
          Main switch: new seating plan
        </Toggle>
      </Row>
      <Row>
        <Toggle on={team} set={us}>
          Our own team
        </Toggle>
        <Toggle on={beta} set={them}>
          Volunteers
        </Toggle>
        <Toggle on={notOld} set={skip}>
          Not on old phones
        </Toggle>
      </Row>
      <Slide
        label="Everyone else"
        value={percent}
        set={some}
        min={0}
        max={100}
        step={5}
        show={percent + '%'}
      />
      <Stage h={146} label={`${now.count} of 200 people see the new plan.`}>
        {m.crowd.map((p, i) => (
          <g key={i}>
            <circle
              cx={20 + (i % 25) * 15}
              cy={14 + Math.floor(i / 25) * 16}
              r={5.6}
              fill={now.see[i] ? (p.old ? '#e5484d' : '#1f9d63') : '#d6dae1'}
              stroke={p.team ? '#15171b' : p.beta ? '#7a5cf0' : 'none'}
              strokeWidth={2}
            />
          </g>
        ))}
      </Stage>
      <Key
        items={[
          ['sees the new one', 'good'],
          ['old phone, and it crashes', 'bad'],
          ['sees the old one', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['See the new plan', `${now.count} of 200`],
          ['Crash', String(now.angry)],
          ['New release needed', 'no'],
        ]}
      />
      <Say>
        <b>
          {!on
            ? 'The code has been on all servers since Monday. Nobody has seen it yet.'
            : now.angry
              ? 'It crashes on old phones. You don’t have to undo a release for that, just move a switch.'
              : now.count < 50
                ? 'The team, a few volunteers, and a small slice of the rest. If something’s wrong, one click turns it off.'
                : 'No crashes. But for the first day, that’s a lot of people.'}
        </b>
      </Say>
    </>
  )
}

// ——— Change the table while people eat
export function ExpandSim({ set: _ }: { set: Sims['expand'] }) {
  const [done, set] = useState<m.Move[]>([]),
    now = m.kitchen(done),
    has = (k: m.Move) => done.includes(k),
    last = now.slips.at(-1),
    fresh = last?.at === done.length - 1
  const rows = [
    ['4711', 'Ben Ito'],
    ['4712', 'Ana Ruiz'],
    ['4713', 'Lou Park'],
  ]
  return (
    <>
      <Goal now={{ done: done.length, slips: now.slips.length }} />
      <Head>
        Column “name” should become “guest”. While you’re at it, 20 people a second are ordering.
      </Head>
      <Row>
        {m.moves.map((x) => (
          <Do key={x.key} run={() => set([...done, x.key])} off={has(x.key)}>
            {x.name}
          </Do>
        ))}
      </Row>
      <div className="rg-grid">
        <table aria-label="The table of orders">
          <thead>
            <tr>
              <th>id</th>
              {!has('drop') && <th>name</th>}
              {has('add') && <th>guest</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(([id, name], i) => (
              <tr key={id}>
                <td>{id}</td>
                {!has('drop') && <td>{name}</td>}
                {has('add') && <td>{has('copy') ? name : '–'}</td>}
              </tr>
            ))}
            {has('add') && has('both') && (
              <tr className="good">
                <td>4714</td>
                {!has('drop') && <td>{has('stop') ? '–' : 'Kim Oduya'}</td>}
                <td>Kim Oduya</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Row>
        <Reset run={() => set([])} />
      </Row>
      <Stats
        items={[
          ['Steps', `${done.length} of 6`],
          ['Mishaps', String(now.slips.length)],
          ['Way back', has('drop') ? 'gone' : 'at any time'],
        ]}
      />
      <Say>
        <b>
          {fresh && last
            ? last.say
            : now.done
              ? now.slips.length
                ? 'You’re there, but some orders broke along the way. Start over, and look at who uses what.'
                : 'The column has a new name, and nobody at the table had to stand up.'
              : done.length
                ? m.moves.find((x) => x.key === done.at(-1))!.say + ' Everyone keeps ordering.'
                : 'Renaming it in one go takes a second. In this second, every order fails, since old and new code are both running.'}
        </b>
      </Say>
    </>
  )
}

// ——— The way back
export function WaybackSim({ set: _ }: { set: Sims['wayback'] }) {
  const [what, choose] = useState<m.What>('format'),
    [early, learn] = useState(false),
    [pile, slow] = useState(false),
    [keep, hide] = useState(false),
    [minutes, wait] = useState(60),
    now = m.regret(what, { early, pile, keep }, minutes),
    all = m.changes.map((c) => m.regret(c.key, { early, pile, keep }, minutes)),
    worst = Math.max(...all.map((x) => x.back)),
    lost = all.reduce((n, x) => n + x.left, 0)
  return (
    <>
      <Goal now={{ worst, lost }} />
      <Pick
        label="What did you release?"
        options={m.changes.map((c) => [c.key, c.name] as const)}
        value={what}
        set={choose}
      />
      <Slide
        label="You notice after"
        value={minutes}
        set={wait}
        min={5}
        max={120}
        step={5}
        show={plural(minutes, 'minute')}
      />
      <Row>
        <Toggle on={early} set={learn}>
          Teach the old version to read the new format first
        </Toggle>
        <Toggle on={pile} set={slow}>
          Send the first 100 mails, then wait
        </Toggle>
        <Toggle on={keep} set={hide}>
          Only hide, and delete after 30 days
        </Toggle>
      </Row>
      <Grid
        label="Going back"
        head={['Released', 'Going back takes', 'What’s left behind']}
        rows={all.map((x) => ({
          key: x.key,
          cells: [
            x.name,
            x.key === 'mail' ? 'impossible' : time(x.back),
            x.left
              ? x.key === 'mail'
                ? n0(x.left) + ' wrong mails'
                : n0(x.left) + (x.key === 'delete' ? ' accounts of today' : ' unreadable orders')
              : 'nothing',
          ],
          hue: x.back < 5 && x.left <= 100 ? ('good' as const) : ('bad' as const),
        }))}
      />
      <Stats
        items={[
          ['The slowest way back', time(worst)],
          ['Beyond repair', n0(lost)],
        ]}
      />
      <Say>
        <b>
          {what === 'format' && early
            ? 'Both versions can read both. So you can go back and forth as you please.'
            : what === 'mail' && pile
              ? 'A hundred people got a wrong mail. That’s an apology, not a headline.'
              : what === 'delete' && keep
                ? 'Hidden isn’t deleted. If it was a mistake, you simply show them again.'
                : now.say}
        </b>
      </Say>
    </>
  )
}

// ——— Settings are code, too
export function SettingsSim({ set: _ }: { set: Sims['settings'] }) {
  const [on, set] = useState<m.Check[]>([]),
    [at, show] = useState(0),
    now = m.settings(on),
    t = now.list[at]
  return (
    <>
      <Goal now={{ minutes: now.minutes, slow: now.slow }} />
      <Picks
        label="Before a setting goes live"
        items={m.checks.map((c) => ({ key: c.key, name: c.name, say: c.say, cost: c.cost }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Pick
        label="Look at one of five slips"
        options={now.list.map((x, i) => [i, x.name] as const)}
        value={at}
        set={show}
      />
      <Mono hue={t.caught ? 'good' : 'bad'}>{t.text}</Mono>
      <Bars
        label="How long is the whole shop down?"
        rows={now.list.map((x) => ({
          name: x.name.replace(' instead of the real one', ''),
          part: x.minutes / 55,
          say:
            x.minutes === 0 ? 'never went live' : x.minutes < 1 ? 'one server only' : x.minutes + ' min',
          hue: 'bad' as const,
        }))}
      />
      <Stats
        items={[
          [
            'Down in total',
            now.minutes < 1 && now.minutes > 0 ? 'under a minute' : plural(now.minutes, 'minute'),
          ],
          ['Each setting takes', now.slow ? now.slow + ' minutes' : 'a few seconds'],
        ]}
      />
      <Say>
        <b>
          {!on.length
            ? 'For code, there are tests, a review and a canary. For the settings, there’s a text field and a “Save” button.'
            : t.caught === 'steps'
              ? 'It looked perfectly fine. Only the first server showed what it does.'
              : t.caught === 'eyes'
                ? 'The form was right, and it even made sense. Only a person noticed that Hamlet isn’t $4.'
                : t.caught
                  ? 'Caught before it left the keyboard.'
                  : 'This one goes through to all servers, within seconds.'}
        </b>
      </Say>
    </>
  )
}

// ——— Friday, 4 pm
export function FridaySim({ set: _ }: { set: Sims['friday'] }) {
  const [job, look] = useState<m.Job>('button'),
    [plan, set] = useState<Record<m.Job, m.When>>({
      button: 'all',
      double: 'all',
      column: 'all',
      hole: 'all',
    }),
    [back, undo] = useState(false),
    [people, stay] = useState(false),
    o = { back, people },
    sum = m.total(plan, o),
    now = m.weekend(job, plan[job], o)
  return (
    <>
      <Goal now={{ sum }} />
      <Pick
        label="Four things are ready"
        options={m.jobs.map((j) => [j.key, j.name] as const)}
        value={job}
        set={look}
      />
      <Pick
        label="When does this one go out?"
        options={m.moments.map((x) => [x.key, x.name] as const)}
        value={plan[job]}
        set={(w) => set({ ...plan, [job]: w })}
      />
      <Row>
        <Toggle on={back} set={undo}>
          One click takes you back
        </Toggle>
        <Toggle on={people} set={stay}>
          Somebody’s on call this weekend
        </Toggle>
      </Row>
      <Grid
        label="Your weekend"
        head={['What', 'When', 'Hit if it breaks', 'Hit by waiting']}
        rows={m.jobs.map((j) => {
          const w = m.weekend(j.key, plan[j.key], o)
          return {
            key: j.key,
            cells: [
              {
                button: 'The button',
                double: 'The double charge',
                column: 'The old column',
                hole: 'The hole',
              }[j.key],
              { all: 'now, everyone', canary: 'now, 1%', monday: 'Monday' }[plan[j.key]],
              n0(w.harm),
              n0(w.waiting),
            ],
            hue: w.sum > 60 ? ('bad' as const) : ('good' as const),
          }
        })}
      />
      <Stats items={[['People hit, on average', n0(sum)]]} />
      <Say>
        <b>
          {plan[job] === 'monday'
            ? now.waiting
              ? 'If you wait, nothing new can break. But the old damage goes on all weekend.'
              : 'Nobody’s waiting for it, and on Monday, everyone’s rested. Why not?'
            : job === 'column'
              ? 'A table is shared by everyone, and what’s gone is gone. One percent doesn’t exist here.'
              : plan[job] === 'canary'
                ? back
                  ? 'One percent, and a way back. That’s how you can release something even on a Friday.'
                  : 'One percent is a good start. But what will you do if it goes wrong?'
                : 'To everyone at once, just before the weekend. Good luck.'}
        </b>
      </Say>
    </>
  )
}
