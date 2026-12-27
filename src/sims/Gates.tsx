import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, DoorOpen, X } from 'lucide-react'
import { Goal, Pick, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Key, Picks } from './Rig'
import { Timeline } from './Lift'
import * as m from './gates'
import type { Sims } from './model'

// Gates You Can Trust
const netY = { small: 62, middle: 118, big: 174 }
export function NetsSim({ set: _ }: { set: Sims['nets'] }) {
  const [n, put] = useState({ small: 0, middle: 0, big: 40 }),
    f = m.fall(n),
    free = 24 - f.caught
  return (
    <>
      <Goal now={{ caught: f.caught, minutes: f.minutes, find: f.find }} />
      <Slide
        label="Small tests: one function"
        value={n.small}
        set={(small) => put({ ...n, small })}
        max={400}
        step={50}
      />
      <Slide
        label="Middle ones: a few parts together"
        value={n.middle}
        set={(middle) => put({ ...n, middle })}
        max={60}
        step={10}
      />
      <Slide
        label="Big ones: click through the app"
        value={n.big}
        set={(big) => put({ ...n, big })}
        max={60}
        step={5}
      />
      <Stage h={236} label={`Three nets. ${f.caught} of 24 mistakes get stuck, ${free} fall through.`}>
        <g className="lf-nets">
          {(['small', 'middle', 'big'] as const).map((k) => {
            const full = { small: 400, middle: 60, big: 60 }[k],
              gap = n[k] ? 5 + 26 * (1 - Math.sqrt(n[k] / full)) : 0
            return (
              <g key={k} className={k}>
                <path d={`M20 ${netY[k]}H380`} />
                {gap > 0 &&
                  Array.from({ length: Math.floor(360 / gap) }, (_, i) => (
                    <path
                      key={i}
                      className="mesh"
                      d={`M${20 + i * gap} ${netY[k]}L${Math.min(380, 20 + (i + 1) * gap)} ${netY[k] + 10}M${Math.min(380, 20 + (i + 1) * gap)} ${netY[k]}L${20 + i * gap} ${netY[k] + 10}`}
                    />
                  ))}
              </g>
            )
          })}
          {m.slips.map((s, i) => {
            const w = f.where[i],
              x = 28 + ((i * 7) % 24) * 15
            return (
              <g key={i} className={w ? 'held' : 'free'}>
                <path className="way" d={`M${x} 18V${w ? netY[w] - 8 : 222}`} />
                {s.kind === 'inside' ? (
                  <circle cx={x} cy={w ? netY[w] - 7 : 222} r="6" />
                ) : s.kind === 'between' ? (
                  <rect x={x - 5.5} y={(w ? netY[w] - 7 : 222) - 5.5} width="11" height="11" />
                ) : (
                  <path className="tri" d={`M${x} ${(w ? netY[w] - 7 : 222) - 7}l7 12h-14z`} />
                )}
              </g>
            )
          })}
          {(['small', 'middle', 'big'] as const).map((k) => (
            <text key={k} x="20" y={netY[k] + 27}>
              {m.nets[k].name}
            </text>
          ))}
        </g>
      </Stage>
      <p className="lf-note">● inside one function ■ between two parts ▲ only in the whole app</p>
      <Stats
        items={[
          ['Mistakes caught', `${f.caught} of 24`],
          ['One run takes', `${f.minutes.toFixed(1)} min`],
          ['Finding the line takes', f.find ? `${Math.round(f.find)} min` : '–'],
        ]}
      />
      <Say>
        {!f.caught
          ? 'No nets. All of them land on the guests.'
          : f.find > 40
            ? 'A big test says “the page is wrong”. Which of the 4,000 lines behind it? That’s an hour of looking.'
            : free
              ? 'What gets stuck high up is cheap: a small test names the function. What falls through is a matter for the next net.'
              : 'Each net catches what the one above it can’t. And the big one has little to do.'}
      </Say>
    </>
  )
}

export function TurnstileSim({ set: _ }: { set: Sims['turnstile'] }) {
  const [order, put] = useState<m.Gate[]>(m.gates.map((g) => g.key)),
    [how, set] = useState<'row' | 'all'>('row'),
    r = m.inARow(order, how === 'all')
  const move = (i: number, d: number) => {
    const next = [...order]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    put(next)
  }
  return (
    <>
      <Goal now={{ red: r.red, paid: r.paid }} />
      <Pick
        label="The gates open"
        options={
          [
            ['row', 'one after another'],
            ['all', 'all at the same time'],
          ] as const
        }
        value={how}
        set={set}
      />
      <ol className="lf-gates" aria-label="Five gates">
        {r.lines.map((g, i) => (
          <li key={g.key}>
            <span>
              <b>{g.name}</b>
              <small>{g.min < 1 ? `${g.min * 60} s` : `${g.min} min`}</small>
            </span>
            {how === 'row' ? (
              <i
                role="img"
                aria-label={`${Math.round(g.before)} arrive, ${Math.round(g.stopped)} turn back`}
              >
                <b style={{ width: `${g.before - g.stopped}%` }} />
                <b className="bad" style={{ width: `${g.stopped}%` }} />
              </i>
            ) : (
              <i className="all" role="img" aria-label={`stops ${g.stops * 100} of 100`}>
                <b className="bad" style={{ width: `${g.stops * 100}%` }} />
              </i>
            )}
            <em>{Math.round(how === 'row' ? g.stopped : g.stops * 100)} back</em>
            <button aria-label={`Earlier: ${g.name}`} disabled={!i} onClick={() => move(i, -1)}>
              <ArrowUp />
            </button>
            <button aria-label={`Later: ${g.name}`} disabled={i === 4} onClick={() => move(i, 1)}>
              <ArrowDown />
            </button>
          </li>
        ))}
      </ol>
      <Stats
        items={[
          ['A broken change hears about it after', `${r.red.toFixed(1)} min`],
          ['Machine time for it', `${r.paid.toFixed(1)} min`],
          ['A good change waits', `${r.green.toFixed(1)} min`],
        ]}
      />
      <Say>
        {how === 'all'
          ? 'The answer comes early, and a good change waits less. But all five machines run every time, even if the first one has already said no.'
          : order[0] === 'browser'
            ? 'Every change climbs for fourteen minutes before anybody looks at the ticket.'
            : r.red < 8.7
              ? 'What’s quick and stops many goes first. By the time the browser starts, less than half of them are left.'
              : 'Better. Which gate stops a lot for little time? It belongs in front.'}
      </Say>
    </>
  )
}

export function MoodySim({ set: _ }: { set: Sims['moody'] }) {
  const [aside, put] = useState<m.Mood[]>([]),
    r = m.mood(aside)
  return (
    <>
      <Goal now={{ wrong: r.wrong, lost: r.lost }} />
      <div className="lf-moods" role="group" aria-label="Eight tests, six commits, three runs each">
        <p aria-hidden="true">
          <span />
          {Array.from({ length: 6 }, (_, i) => (
            <small key={i}>commit {i + 1}</small>
          ))}
        </p>
        {m.moods.map((t) => {
          const off = aside.includes(t.key),
            beats = m.turnsRed(t.key)
          return (
            <button
              key={t.key}
              aria-pressed={off}
              aria-label={`${t.name}: ${off ? 'set aside' : 'counts'}`}
              onClick={() => put(flip(aside, t.key))}
            >
              <span>
                {t.name}
                <small>{off ? 'set aside' : ''}</small>
              </span>
              {beats.map((b, i) => (
                <i key={i} className={(b ? 'bad' : 'ok') + (i % 3 === 0 && i ? ' gap' : '')} />
              ))}
            </button>
          )
        })}
        <p className="sum">
          <span>
            The light <small>for the whole run</small>
          </span>
          {r.runs.map((x, i) => (
            <i
              key={i}
              className={
                (x.red ? 'bad' : 'ok') + (x.wrong ? ' lie' : '') + (i % 3 === 0 && i ? ' gap' : '')
              }
              role="img"
              aria-label={(x.red ? 'red' : 'green') + (x.wrong ? ', and that’s not true' : '')}
            >
              {x.wrong && '?'}
            </i>
          ))}
        </p>
      </div>
      <Stats
        items={[
          ['Red runs', `${r.red} of 18`],
          ['Red with a reason', `${r.meant} of ${r.red}`],
          ['Lights that lie', r.wrong],
        ]}
      />
      <Say>
        {r.lost
          ? 'Careful. That test was red three times out of three. It isn’t moody, it has found something.'
          : r.wrong
            ? 'Three runs, the same commit, the same code. If a test gives two different answers, it isn’t talking about your code.'
            : 'Now a red light means something again. The three on the bench still need somebody who repairs them.'}
      </Say>
    </>
  )
}

export function MutantsSim({ set: _ }: { set: Sims['mutants'] }) {
  const [on, put] = useState<m.Check[]>(['tour']),
    r = m.mutate(on)
  return (
    <>
      <Goal now={{ killed: r.killed, tests: r.tests, cover: r.cover }} />
      <Picks
        label="Which tests are there?"
        items={m.checks.map((c) => ({
          key: c.key,
          name: c.name,
          say: 'say' in c ? c.say : undefined,
        }))}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <div className="lf-code" role="group" aria-label="The function and its seven mutants">
        {m.fareLines.map((l, i) => {
          const k = m.mutants.findIndex((x) => x.line === i),
            x = m.mutants[k]
          return (
            <p key={i} className={r.seen.has(i) ? 'seen' : ''}>
              <code>{l}</code>
              {x && (
                <span className={r.by[k] ? 'dead' : 'alive'}>
                  {r.by[k] ? <Check /> : <X />}
                  <b>
                    {x.from} → {x.to}
                  </b>
                  <small>{r.by[k] ? 'noticed' : 'nobody notices'}</small>
                </span>
              )}
            </p>
          )
        })}
      </div>
      <Bars
        label="Two ways to measure"
        rows={[
          { name: 'Lines that ran', part: r.cover / 100, say: `${r.cover}%`, hue: 'cool' },
          { name: 'Changes noticed', part: r.killed / 7, say: `${r.killed} of 7`, hue: 'good' },
        ]}
      />
      <Say>
        {r.cover === 100 && !r.killed
          ? 'Every line has run, and nobody has looked at the result. You could sell tickets for nothing, and the light would stay green.'
          : r.killed === 7
            ? 'All seven were noticed. The tests that did it sit right on the borders: 6, 16 and 10 guests.'
            : 'The bar on top was full before the first real check. Only the lower one tells you what the tests notice.'}
      </Say>
    </>
  )
}

export function HeavypileSim({ set: _ }: { set: Sims['heavypile'] }) {
  const [how, choose] = useState<m.Share>('name'),
    [n, put] = useState(4),
    [cut, split] = useState(false),
    r = m.share(how, n, cut)
  return (
    <>
      <Goal now={{ minutes: r.minutes, helpers: n, paid: r.paid }} />
      <Pick
        label="Who gets what?"
        options={
          [
            ['name', 'the same number for all'],
            ['free', 'whoever is free takes the next'],
            ['time', 'the long ones first'],
          ] as const
        }
        value={how}
        set={choose}
      />
      <Slide label="Helpers" value={n} set={put} min={1} max={8} />
      <Row>
        <Toggle on={cut} set={split}>
          Cut the longest file into four
        </Toggle>
      </Row>
      <Timeline
        label="What each helper does"
        span={Math.max(12, r.minutes)}
        unit="min"
        limit={r.minutes}
        rows={r.lanes.map((l, i) => {
          let t = 1
          return {
            name: `Helper ${i + 1}`,
            bars: [
              { from: 0, to: 1, tone: 'dim' },
              ...l.map((f) => ({
                from: t,
                to: (t += f.min),
                name: f.name,
                tone: f.name.startsWith('10') ? 'warm' : 'good',
              })),
            ],
          }
        })}
      />
      <Stats
        items={[
          ['The last one is done after', `${r.minutes} min`],
          ['Paid machine time', `${r.paid} min`],
          ['Standing around', `${r.idle} min`],
        ]}
      />
      <Say>
        {!cut && how !== 'name' && r.minutes === 9
          ? 'File 10 takes eight minutes alone. More helpers can’t do anything about that, they only watch.'
          : how === 'name'
            ? 'Everybody has the same number of files, and nobody has the same amount of work.'
            : r.minutes <= 6
              ? 'All of them finish at nearly the same time. That’s the best you can do.'
              : 'The gray minute at the start is for getting ready. Each helper needs one, so the bill grows with every hand.'}
      </Say>
    </>
  )
}

export function LineupSim({ set: _ }: { set: Sims['lineup'] }) {
  const [how, choose] = useState<m.Queueing>('loose'),
    [ahead, look] = useState(1),
    r = m.lineup(how, ahead),
    span = Math.max(60, r.last, ...r.tries.flat().map((t) => t.to))
  return (
    <>
      <Goal now={{ broken: r.broken, last: r.last, runs: r.runs }} />
      <Pick
        label="A green change gets in"
        options={
          [
            ['loose', 'at once'],
            ['fresh', 'after an update by hand'],
            ['queue', 'through a queue'],
          ] as const
        }
        value={how}
        set={choose}
      />
      <Slide
        label="Tested at the same time"
        value={ahead}
        set={look}
        min={1}
        max={6}
        off={how !== 'queue'}
      />
      <Timeline
        label="When each change is tested"
        span={span}
        unit="min"
        rows={m.wants.map((w, i) => ({
          name: w,
          bars: r.tries[i].map((t) => ({ from: t.from, to: t.to, tone: t.tone })),
        }))}
      />
      <Key
        items={[
          ['green', 'good'],
          ['red', 'bad'],
          ['stopped, starts again', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['main is broken for', `${r.broken} min`],
          ['The last one is in after', `${r.last} min`],
          ['Runs of the tests', r.runs],
        ]}
      />
      <Say>
        {how === 'loose'
          ? 'Each was green alone. But one has given price() a new name, and another still calls it. From there on, everybody’s tests are red.'
          : how === 'fresh'
            ? 'Safe, and slow. After each merge, all the others are out of date, so somebody presses “Update” and waits again.'
            : ahead === 1
              ? 'The queue does the updating by itself. Still, only one is tested at a time.'
              : 'The queue is optimistic. It tests the second one on top of the first, as if that had already worked. If one fails, only those behind it start again.'}
      </Say>
    </>
  )
}

export function GatekeeperSim({ set: _ }: { set: Sims['gatekeeper'] }) {
  const [on, put] = useState<m.Lock[]>([]),
    r = m.knock(on)
  return (
    <>
      <Goal now={{ right: r.filter((a) => a.right).length }} />
      <Picks label="The rules for main" items={m.locks} on={on} flip={(k) => put(flip(on, k))} />
      <ul className="lf-knock" aria-label="Seven people at the door">
        {r.map((a) => (
          <li key={a.key} data-right={a.right || undefined}>
            <i className={a.in ? 'in' : ''}>{a.in ? <DoorOpen /> : <X />}</i>
            <span>
              <b>{a.who}</b> {a.name}
              <small>
                {a.in
                  ? a.want
                    ? 'gets in'
                    : 'gets in, and shouldn’t'
                  : a.want
                    ? `stays outside for no good reason: ${a.why}`
                    : `stays outside: ${a.why}`}
              </small>
            </span>
          </li>
        ))}
      </ul>
      <Say>
        {on.includes('shut')
          ? 'Very safe. Nobody can break anything anymore, and nobody can repair anything either.'
          : !on.includes('pull')
            ? 'As long as somebody can push straight to main, the other rules are a lock on a door without walls.'
            : r.every((a) => a.right)
              ? 'Good changes get in, the others don’t. And nobody had to be watched for it.'
              : 'A rule is only worth as much as its exceptions. Who still gets past, and who is stuck for no reason?'}
      </Say>
    </>
  )
}

export function GateplanSim({ set: _ }: { set: Sims['gateplan'] }) {
  const start = Object.fromEntries(m.guards.map((g) => [g.key, 'before'])) as Record<m.Guard, m.Place>,
    [at, put] = useState(start),
    r = m.gatePlan(at)
  return (
    <>
      <Goal now={{ wait: r.wait, alarms: r.alarms, guests: r.guests }} />
      <div className="lf-plan">
        {m.guards.map((g) => (
          <div key={g.key} role="group" aria-label={g.name}>
            <span>
              <b>{g.name}</b>
              <small>
                {g.min > 60 ? 'a day' : `${g.min} min`} · finds {g.finds} of 100
                {g.wrong > 0 && ` · ${g.wrong}% false alarms`}
              </small>
            </span>
            <div>
              {(
                [
                  ['before', 'before'],
                  ['after', 'after'],
                  ['night', 'at night'],
                  ['never', 'never'],
                ] as const
              ).map(([k, name]) => (
                <button
                  key={k}
                  aria-pressed={at[g.key] === k}
                  onClick={() => put({ ...at, [g.key]: k })}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="lf-note">
        Before or after the change gets into main. What stands before has to be waited for.
      </p>
      <Crowd
        label="Where a hundred mistakes are found"
        groups={[
          ['good', r.before, 'before the merge'],
          ['cool', r.after, 'within an hour'],
          ['violet', r.night, 'the next morning'],
          ['bad', r.guests, 'by a guest'],
        ]}
      />
      <Stats
        items={[
          ['You wait', r.wait > 60 ? 'a day' : `${r.wait} min`],
          ['Red for no reason', `${r.alarms.toFixed(0)} of 100`],
          ['Go around the gate', `${Math.round(r.around)} of 100`],
        ]}
      />
      <Say>
        {r.around > 20
          ? 'The strictest gate of all, and more than half of the people walk around it. “Only this once, it’s urgent.”'
          : r.guests > 20
            ? 'Quick and pleasant. But the guests are finding what the robot could have found.'
            : 'Quick, honest, and nobody has a reason to climb the fence. What takes long still runs, only not in front of the door.'}
      </Say>
      <Row>
        <Reset run={() => put(start)} />
      </Row>
    </>
  )
}
