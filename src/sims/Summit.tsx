import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronsDown, Footprints, Search, Send } from 'lucide-react'
import { Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Transport, useClock } from './kit'
import { flip, Key, Picks } from './Rig'
import { Timeline } from './Lift'
import * as m from './summit'
import type { Sims } from './model'

// The View from the Summit
export function FivenumbersSim({ set: _ }: { set: Sims['fivenumbers'] }) {
  const [habits, put] = useState<m.Habit[]>([]),
    r = m.month(habits),
    time = (h: number) => (h < 1 ? Math.round(h * 60) + ' min' : plural(Math.round(h), 'hour'))
  const cards = [
    ['How often?', `${r.often} rides`, r.often >= 20 ? 'good' : r.often >= 4 ? 'warm' : 'bad'],
    [
      'From the laptop to the top',
      r.wait < 1 ? Math.round(r.wait * 24) + ' hours' : r.wait.toFixed(1) + ' days',
      r.wait <= 1 ? 'good' : r.wait <= 5 ? 'warm' : 'bad',
    ],
    ['Went badly', Math.round(r.fail) + '%', r.fail <= 10 ? 'good' : r.fail <= 30 ? 'warm' : 'bad'],
    ['Until it works again', time(r.hours), r.hours <= 1 ? 'good' : r.hours <= 6 ? 'warm' : 'bad'],
    ['Unplanned repairs', Math.round(r.rework) + '%', r.rework <= 10 ? 'good' : 'bad'],
  ]
  return (
    <>
      <Goal now={{ often: r.often, wait: r.wait, hours: r.hours, habits: habits.length }} />
      <div className="lf-diary" role="img" aria-label={`${r.often} planned rides in thirty days`}>
        {range(30).map((d) => (
          <span key={d} className={d % 7 > 4 ? 'free' : ''}>
            {r.rides
              .filter((x) => x.day === d)
              .map((x, i) => (
                <i key={i} className={x.state} title={plural(x.size, 'change')}>
                  {x.size > 1 && x.state === 'good' ? x.size : ''}
                </i>
              ))}
          </span>
        ))}
      </div>
      <Key
        items={[
          ['went well', 'good'],
          ['went badly', 'bad'],
          ['unplanned repair', 'violet'],
        ]}
      />
      <div className="lf-five">
        {cards.map(([name, value, tone]) => (
          <div key={name} className={tone}>
            <span>{name}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <Picks
        label="New habits"
        items={[
          { key: 'small', name: 'Each change rides on its own, on the same day' },
          { key: 'tests', name: 'More tests before the ride' },
          { key: 'alarm', name: 'An alarm that counts failed tickets' },
          { key: 'back', name: 'A button for the way back' },
          { key: 'sign', name: 'A committee signs each ride', say: 'it meets once a week' },
          { key: 'night', name: 'Somebody repairs things at night, too' },
        ]}
        on={habits}
        flip={(k) => put(flip(habits, k))}
      />
      <Say>
        {habits.includes('sign')
          ? 'The committee doesn’t stop the bad ones. But everything waits for it, and so it rides up in piles.'
          : !habits.includes('small')
            ? 'Two rides a month with fifteen changes each. If one of the fifteen is bad, the whole ride is bad.'
            : r.hours > 1
              ? 'Now a ride a day. The bad ones are as many as before, but they’re spread over thirty rides. How long do they hurt?'
              : 'More often, and calmer at the same time. A bad ride is noticed at once and gone after some minutes.'}
      </Say>
    </>
  )
}

export function LittleslawSim({ set: _ }: { set: Sims['littleslaw'] }) {
  const [limit, cap] = useState(12),
    [batch, pack] = useState(8),
    [robot, hire] = useState(false),
    [frame, go] = useState(0),
    r = m.board(limit, batch, robot),
    last = 80,
    now = r.film[Math.min(frame, last)]
  const [on, turn] = useClock(() => {
    if (frame >= last) return false
    go(frame + 1)
  }, 160)
  const change = (f: () => void) => {
    f()
    go(0)
    turn(false)
  }
  const lanes = [
    ['write', 'Being written'],
    ['check', 'Being checked'],
    ['wait', 'Waits for a ride'],
  ] as const
  return (
    <>
      <Goal now={{ week: r.week, wait: r.wait }} />
      <Slide
        label="Open at the same time"
        value={limit}
        set={(v) => change(() => cap(v))}
        min={1}
        max={20}
      />
      <Slide label="Ride together" value={batch} set={(v) => change(() => pack(v))} min={1} max={12} />
      <Row>
        <Toggle on={robot} set={(v) => change(() => hire(v))}>
          The robot does the ride, not a person
        </Toggle>
      </Row>
      <div
        className="lf-lanes3"
        role="img"
        aria-label={`Day ${now.day}: ${now.cards.length} open, ${now.up} up`}
      >
        {lanes.map(([k, name]) => (
          <div key={k}>
            <span>{name}</span>
            <p>
              {now.cards
                .filter((c) => c.stage === k)
                .map((c) => (
                  <i key={c.id} className={k} style={{ opacity: 1 }}>
                    {c.id}
                  </i>
                ))}
            </p>
          </div>
        ))}
        <div className="top">
          <span>At the summit</span>
          <b>{now.up}</b>
          <small>{now.riding ? 'somebody drives' : `day ${Math.floor(now.day)}`}</small>
        </div>
      </div>
      <Transport
        on={on}
        turn={turn}
        step={() => go(frame + 1)}
        reset={() => change(() => {})}
        done={frame >= last}
        fresh={!frame}
      />
      <div className="lf-law" aria-label="Little’s law">
        <span>
          <b>{r.open.toFixed(1)}</b> open
        </span>
        <i>÷</i>
        <span>
          <b>{r.perDay.toFixed(2)}</b> up per day
        </span>
        <i>=</i>
        <span>
          <b>{r.wait.toFixed(1)}</b> days for a change
        </span>
      </div>
      <Stats items={[['Up per week', r.week.toFixed(1)]]} />
      <Say>
        {limit > 8
          ? 'Everybody has several things open and loses time whenever they switch. The pile grows, and less comes out.'
          : limit < 4
            ? 'Four people, but not enough to do for all of them. Somebody is always waiting.'
            : batch > 3
              ? 'Written and checked quickly, and then the changes stand in the valley until the cabin is full.'
              : robot
                ? 'One thing each, and each one rides at once. Nobody works faster than before. There’s just less lying around.'
                : 'Small rides are good, but each one costs somebody a day. That only works if the robot drives.'}
      </Say>
    </>
  )
}

export function DriftwatchSim({ set: _ }: { set: Sims['driftwatch'] }) {
  const [w, put] = useState(m.watchStart),
    [robot, let_] = useState<'off' | 'tell' | 'turn'>('off')
  return (
    <>
      <Goal now={{ undone: w.undone, lasting: w.lasting }} />
      <Pick
        label="When the robot finds a difference"
        options={
          [
            ['off', 'it’s switched off'],
            ['tell', 'it tells you'],
            ['turn', 'it follows the plan'],
          ] as const
        }
        value={robot}
        set={let_}
      />
      <div className="lf-drift">
        {(['plan', 'real'] as const).map((side) => (
          <div
            key={side}
            className={side}
            role="group"
            aria-label={side === 'plan' ? 'The plan' : 'The summit'}
          >
            <b>{side === 'plan' ? 'The plan · lift.yaml' : 'Up at the summit'}</b>
            {m.screws.map((s) => (
              <p key={s.key} data-off={w.plan[s.key] !== w.real[s.key] || undefined}>
                <span>{s.name}</span>
                <button
                  aria-label={`${side === 'plan' ? 'Plan' : 'Summit'}: fewer ${s.name}`}
                  onClick={() => put(m.turnScrew(w, side, s.key, -1))}
                >
                  −
                </button>
                <output>
                  {w[side][s.key]}
                  {s.unit}
                </output>
                <button
                  aria-label={`${side === 'plan' ? 'Plan' : 'Summit'}: more ${s.name}`}
                  onClick={() => put(m.turnScrew(w, side, s.key, 1))}
                >
                  +
                </button>
              </p>
            ))}
          </div>
        ))}
      </div>
      <Row>
        <Do main run={() => put(m.compare(w, robot))}>
          <Footprints />
          Three minutes later
        </Do>
        <Reset run={() => put(m.watchStart)} off={!w.minute && !w.notes.length} />
      </Row>
      <ol className="lf-notes" aria-label="Who has changed what?">
        {(w.notes.length
          ? w.notes.slice(-5)
          : [{ at: 0, say: 'The plan and the summit agree.', by: 'git' }]
        ).map((n, i) => (
          <li key={w.notes.length + '-' + i} className={n.by}>
            <small>{n.at} min</small>
            {n.say}
          </li>
        ))}
      </ol>
      <Say>
        {robot === 'off'
          ? 'Nobody compares. If the two sides are different, you’ll find out some time, and mostly at a bad moment.'
          : robot === 'tell'
            ? 'You get a message at each round, but it’s still up to you to do something about it.'
            : w.lasting
              ? 'You’ve changed the plan, and the robot has done the rest. It’ll stay like this until somebody changes the plan again.'
              : w.undone
                ? 'Your hand was quick, but the plan won. Whoever wants something else up there has to write it down.'
                : 'The plan is right, always. What somebody turns by hand lasts for three minutes at most.'}
      </Say>
    </>
  )
}

export function PreviewsSim({ set: _ }: { set: Sims['previews'] }) {
  const [mode, by] = useState<m.Hills>('one'),
    [sweep, clean] = useState<m.Sweep>('never'),
    [light, pack] = useState(false),
    [sleep, rest] = useState(false),
    r = m.hills(mode, sweep, light, sleep),
    tall = Math.max(5, r.most),
    size = Math.min(1, 22 / tall)
  return (
    <>
      <Goal now={{ wait: r.wait, cost: r.cost }} />
      <Pick
        label="Test mountains"
        options={
          [
            ['one', 'one for everybody'],
            ['three', 'three to share'],
            ['each', 'one for each change'],
          ] as const
        }
        value={mode}
        set={by}
      />
      <Pick
        label="When does a mountain go?"
        options={
          [
            ['never', 'when somebody thinks of it'],
            ['week', 'after a week'],
            ['merged', 'as soon as the change is in'],
          ] as const
        }
        value={sweep}
        set={clean}
      />
      <Row>
        <Toggle on={light} set={pack}>
          A small one, with invented guests
        </Toggle>
        <Toggle on={sleep} set={rest}>
          Asleep at night
        </Toggle>
      </Row>
      <Stage h={190} label={`Up to ${r.most} mountains on one day`}>
        {range(m.DAYS).map((d) => (
          <g key={d} transform={`translate(${14 + d * 19.2} 166)`}>
            {range(r.used[d] + r.left[d]).map((i) => (
              <path
                key={i}
                className={'lf-hill ' + (i < r.used[d] ? 'used' : 'left')}
                transform={`translate(0 ${-i * 7 * (size > 0.9 ? 3 : size * 3)})`}
                d={`M0 0l8 ${-18 * Math.max(0.35, size)}l8 ${18 * Math.max(0.35, size)}z`}
              />
            ))}
            {d % 5 === 0 && (
              <text className="lf-aside" x={0} y={18}>
                {`week ${d / 5 + 1}`}
              </text>
            )}
          </g>
        ))}
      </Stage>
      <Key
        items={[
          ['somebody is testing on it', 'cool'],
          ['just stands there', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['Had to stand in line', `${r.late} of ${m.visits.length}`],
          ['Waited on average', r.wait < 0.05 ? 'not at all' : r.wait.toFixed(1) + ' days'],
          ['This month', '€' + r.cost.toLocaleString('en-US')],
        ]}
      />
      <Say>
        {mode === 'one'
          ? 'A single one, and everybody wants it. The line gets longer each week.'
          : mode === 'three'
            ? 'Better. On busy days, some still wait, and on quiet days, the mountains stand around.'
            : sweep === 'never'
              ? 'Nobody waits. But nobody cleans up either, and by the end of the month, most of them are ruins.'
              : r.cost > 200
                ? 'Nobody waits, and hardly anything is left over. Does each of them have to be as big as the real one?'
                : 'They come with the change and go with it. More mountains than before, and still cheap.'}
      </Say>
    </>
  )
}

export function FirsterrorSim({ set: _ }: { set: Sims['firsterror'] }) {
  const [word, look] = useState<(typeof m.words)[number]>('Error'),
    [at, go] = useState(5),
    [looks, count] = useState(0),
    [mark, put] = useState(0),
    list = m.hits(word),
    said = mark ? m.judge(mark) : '',
    move = (to: number) => {
      go(Math.min(m.LINES - 4, Math.max(5, to)))
      count(looks + 1)
      put(0)
    },
    next = list.find((n) => n > at + 4) ?? 0
  return (
    <>
      <Goal now={{ found: said === 'reason' ? 1 : 0, looks }} />
      <Pick
        label="Search for"
        options={m.words.map((w) => [w, `“${w}”`] as const)}
        value={word}
        set={(w) => {
          look(w)
          put(0)
        }}
      />
      <Row>
        <Do run={() => move(list[0])}>
          <Search />
          First hit
        </Do>
        <Do run={() => move(next)} off={!next}>
          <Search />
          Next hit
        </Do>
        <Do run={() => move(at - 7)} off={at <= 5}>
          <ArrowUp />A bit up
        </Do>
        <Do run={() => move(at + 7)} off={at >= m.LINES - 4}>
          <ArrowDown />A bit down
        </Do>
        <Do run={() => move(m.LINES)} off={at >= m.LINES - 4}>
          <ChevronsDown />
          To the end
        </Do>
      </Row>
      <div className="lf-log">
        <svg viewBox="0 0 26 300" role="img" aria-label={`${list.length} hits in ${m.LINES} lines`}>
          {list.map((n) => (
            <path key={n} className="hit" d={`M4 ${(n / m.LINES) * 300}h18`} />
          ))}
          <rect x={1} y={(at / m.LINES) * 300 - 5} width={24} height={10} rx={3} />
        </svg>
        <ol aria-label={`Lines ${at - 4} to ${at + 4}`}>
          {range(9).map((i) => {
            const n = at - 4 + i,
              text = m.logbook[n - 1]
            return (
              <li key={n}>
                <button
                  aria-pressed={mark === n}
                  data-hit={text.includes(word) || undefined}
                  onClick={() => put(n)}
                >
                  <small>{n}</small>
                  <span>{text || ' '}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <Stats
        items={[
          ['Hits', list.length],
          ['Looks', looks],
        ]}
      />
      <Row>
        <Reset
          run={() => {
            go(5)
            count(0)
            put(0)
          }}
          off={!looks && !mark}
        />
      </Row>
      <Say>
        {said === 'reason'
          ? 'That’s it. The certificate has expired, so there were no prices. Everything below is only a consequence.'
          : said === 'follows'
            ? 'True, that’s red. But it’s red because something had already gone wrong further up.'
            : said === 'end'
              ? 'That only says that it was red. You knew that before.'
              : said === 'warning'
                ? 'A warning. It’s been there for weeks, also in all the green runs.'
                : said === 'near'
                  ? 'You’re very close.'
                  : said === 'fine'
                    ? 'That one was fine.'
                    : looks
                      ? 'Is the reason in here? Then tap the line. Otherwise, go on looking.'
                      : 'The end tells you that it’s red. The first red line tells you more.'}
      </Say>
    </>
  )
}

export function SickrobotSim({ set: _ }: { set: Sims['sickrobot'] }) {
  const [way, take] = useState<m.Way>('wait'),
    [drawer, put] = useState<m.Drawer[]>([]),
    [ill, last] = useState(120),
    [house, burn] = useState(false),
    r = m.detour(way, drawer, ill, house),
    both = [
      m.detour(way, drawer, Math.max(ill, 60), false),
      m.detour(way, drawer, Math.max(ill, 60), true),
    ]
  let t = 0
  const bars = r.steps.map((s) => ({ from: t, to: (t += s.len), name: s.name, tone: s.tone }))
  return (
    <>
      <Goal
        now={{
          worst: Math.max(...both.map((b) => b.minutes)),
          kept: Math.min(...both.map((b) => b.kept)),
        }}
      />
      <Pick
        label="What’s ill?"
        options={
          [
            ['robot', 'only the robot'],
            ['house', 'the house where the code lives, too'],
          ] as const
        }
        value={house ? 'house' : 'robot'}
        set={(v) => burn(v === 'house')}
      />
      <Pick
        label="How does the fix get up?"
        options={
          [
            ['wait', 'wait'],
            ['second', 'with a second robot'],
            ['hand', 'by hand'],
          ] as const
        }
        value={way}
        set={take}
      />
      <Picks
        label="In the drawer"
        items={[
          {
            key: 'recipe',
            name: 'The robot’s recipe also runs on a laptop',
            say: 'the same script, with the same tests',
          },
          {
            key: 'key',
            name: 'A sealed envelope with a key',
            say: 'whoever opens it rings a bell, and it’s written down',
          },
          { key: 'pair', name: 'By hand only in twos', say: 'one types, one reads along' },
          { key: 'second', name: 'A second robot in the same house' },
        ]}
        on={drawer}
        flip={(k) => put(flip(drawer, k))}
      />
      <Slide
        label="The robot will be back after"
        value={ill}
        set={last}
        min={30}
        max={240}
        step={30}
        show={ill + ' min'}
      />
      <Timeline
        label="Until the fix is up"
        rows={[{ name: 'The way up', bars }]}
        span={Math.max(60, r.minutes + 5)}
        unit="min"
      />
      <ul className="lf-kept" aria-label="Which safety checks are still there?">
        {(
          [
            ['tested', 'It was tested'],
            ['two', 'Two people have seen it'],
            ['same', 'Packed the same way as always'],
            ['noted', 'It’s written down who did it'],
          ] as const
        ).map(([k, name]) => (
          <li key={k} data-on={r.checks[k]}>
            {r.checks[k] ? '✓' : '✕'} {name}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['The fix is up after', r.minutes + ' min'],
          ['Safety checks', `${r.kept} of 4`],
        ]}
      />
      <Say>
        {way === 'wait'
          ? 'Safe, and slow. And you don’t know how long it’ll be. The guests stand at the turnstile.'
          : way === 'second'
            ? house
              ? 'The second robot lives in the same house. It’s just as ill as the first one.'
              : drawer.includes('second')
                ? 'Quick this time. But what if the whole house is ill?'
                : 'Setting up another robot in a hurry takes longer than waiting.'
            : r.kept < 2
              ? 'Somebody types what they remember, and nobody has tested it. That’s how the next bad day begins.'
              : r.kept < 4
                ? 'Much better. Something is still missing, though.'
                : 'By hand, and still as safe as with the robot. It works in both cases, since it doesn’t need the house.'}
      </Say>
    </>
  )
}

export function SignatureSim({ set: _ }: { set: Sims['signature'] }) {
  const [eyes, ask] = useState<m.Eyes>('committee'),
    [every, meet] = useState(7),
    [notes, keep] = useState(false),
    r = m.agree(eyes, every, notes),
    most = m.PER_DAY * 14
  return (
    <>
      <Goal now={{ wait: r.wait, risky: r.risky, proof: r.proof ? 1 : 0 }} />
      <Pick
        label="Who looks at a change?"
        options={
          [
            ['committee', 'a committee, at all of them'],
            ['colleague', 'a colleague, right away'],
            ['both', 'a colleague, plus experts for dangerous ones'],
          ] as const
        }
        value={eyes}
        set={ask}
      />
      <Slide
        label={eyes === 'both' ? 'The experts meet every' : 'The committee meets every'}
        value={every}
        set={meet}
        min={1}
        max={14}
        show={plural(every, 'day')}
        off={eyes === 'colleague'}
      />
      <Row>
        <Toggle on={notes} set={keep}>
          The robot writes down who has agreed
        </Toggle>
      </Row>
      <Stage h={150} label={`Up to ${r.pile} changes lie in front of the door.`}>
        {r.days.map((n, d) => (
          <g key={d} transform={`translate(${10 + d * 13.7} 126)`}>
            {n > 0 ? (
              range(n).map((i) => <path key={i} className="lf-sheet" d={`M0 ${(-i * 112) / most}h10`} />)
            ) : (
              <path className="lf-sheet quick" d="M0 0h10" />
            )}
            {eyes !== 'colleague' && (d + 1) % every === 0 && (
              <circle className="lf-meet" cx={5} cy={12} r={4} />
            )}
          </g>
        ))}
        <text className="lf-aside" x={390} y={12} textAnchor="end">
          {eyes === 'committee' ? 'the pile, day by day' : 'nothing piles up'}
        </text>
      </Stage>
      <Key
        items={[
          ['a finished change that waits', 'cool'],
          ...(eyes === 'colleague' ? [] : ([['a meeting', 'warm']] as const)),
        ]}
      />
      <Stats
        items={[
          [
            'A change waits',
            r.wait < 0.95 ? Math.round(r.wait * 24) + ' hours' : r.wait.toFixed(1) + ' days',
          ],
          [
            'Time for each',
            r.minutes < 1.95 ? r.minutes.toFixed(1) + ' min' : Math.round(r.minutes) + ' min',
          ],
          ['Mistakes found', r.found + ' of 100'],
          ['In dangerous ones', r.risky + ' of 100'],
          ['Can you show who agreed?', r.proof ? 'yes' : 'no'],
        ]}
      />
      <Say>
        {eyes === 'committee'
          ? every > 3
            ? `${r.pile} changes in one meeting, ${Math.max(1, Math.round(r.minutes))} minutes for each, and nobody in the room has written them. What can they see?`
            : 'More time for each of them. But the people in the room still don’t know the code.'
          : eyes === 'colleague'
            ? notes
              ? 'Quick, by somebody who knows the code, and written down. For money and logins, one pair of eyes isn’t much, though.'
              : 'Quick, and by somebody who knows the code. But if an auditor asks who has agreed, you can only shrug.'
            : r.wait > 1
              ? 'The dangerous ones still wait for quite a while. Could the experts look more often?'
              : 'Most changes ride at once. The few dangerous ones get the time that they deserve.'}
      </Say>
    </>
  )
}

export function WholelineSim({ set: _ }: { set: Sims['wholeline'] }) {
  const [parts, put] = useState<m.Part[]>(['sign']),
    [sent, send] = useState(0),
    r = m.whole(parts),
    stops = [...r.line.map((s) => s.key as string), 'top'],
    short: Record<string, string> = {
      style: 'Style',
      small: 'Small',
      big: 'Clicks',
      stage: 'Station',
      sign: 'Signature',
      cabin: 'First cabin',
      top: 'Summit',
    }
  const [, turn] = useClock(() => {
    if (sent >= 20) return false
    send(sent + 1)
  }, 90)
  const x = (i: number) => 24 + ((i + 1) * 346) / stops.length,
    y = (px: number) => 150 - (px - 24) * 0.27
  const placed = r.fate.slice(0, sent),
    seat = (at: string, k: number) => {
      const here = placed
        .filter((f) => (f.at === 'hurt' ? 'top' : f.at) === at)
        .findIndex((f) => f.change === k)
      const i = stops.indexOf(at),
        wide = at === 'top' ? 5 : 2
      return {
        x: x(i) - (at === 'top' ? 22 : 5) + (here % wide) * 11,
        y: y(x(i)) + 22 + Math.floor(here / wide) * 11,
      }
    }
  return (
    <>
      <Goal now={{ minutes: r.minutes, hurt: r.hurt, sent: sent >= 20 ? 1 : 0 }} />
      <Stage
        h={206}
        live
        label={`${sent} of 20 changes sent. ${plural(r.line.length, 'stop')} on the way.`}
      >
        <path className="lf-rope" d={`M24 150L370 ${y(370)}`} />
        <circle className="lf-stop" cx={24} cy={150} r={7} />
        <text className="lf-aside" x={8} y={134}>
          Laptop
        </text>
        {stops.map((s, i) => (
          <g key={s}>
            <circle className={'lf-stop ' + s} cx={x(i)} cy={y(x(i))} r={7} />
            <text
              className="lf-aside"
              x={x(i)}
              y={y(x(i)) - 14 - (stops.length > 4 && i % 2 ? 17 : 0)}
              textAnchor={i === stops.length - 1 ? 'end' : 'middle'}
            >
              {short[s]}
            </text>
          </g>
        ))}
        {placed.map((f) => {
          const p = seat(f.at === 'hurt' ? 'top' : f.at, f.change)
          return (
            <circle
              key={f.change}
              className={'lf-dot ' + (f.at === 'top' ? 'good' : f.at === 'hurt' ? 'bad' : 'caught')}
              cx={p.x}
              cy={p.y}
              r={4.4}
            />
          )
        })}
      </Stage>
      <Key
        items={[
          ['fine', 'good'],
          ['a mistake, stopped here', 'warm'],
          ['a mistake, and it’s up there', 'bad'],
        ]}
      />
      <Row>
        <Do
          main
          run={() => {
            send(0)
            turn(true)
          }}
        >
          <Send />
          Send twenty changes
        </Do>
      </Row>
      <Picks
        label="Your line"
        items={m.stations.map((s) => ({
          key: s.key,
          name: s.name,
          say:
            s.key === 'back'
              ? 'if the count is bad'
              : s.key === 'split'
                ? '16 minutes become 5'
                : s.min >= 60
                  ? `${s.min / 60} hours`
                  : `${s.min} min`,
        }))}
        on={parts}
        flip={(k) => {
          put(flip(parts, k))
          send(0)
          turn(false)
        }}
      />
      <Stats
        items={[
          ['Laptop to summit', r.minutes + ' min'],
          ['Way back', r.back + ' min'],
          ['Guests in trouble', r.hurt.toLocaleString('en-US')],
        ]}
      />
      <Say>
        {parts.includes('sign')
          ? 'Four hours of waiting, and the signature hasn’t found a single mistake.'
          : r.minutes > 30
            ? 'Careful, but slow. Which part takes the longest, and does it have to?'
            : r.hurt > 1000
              ? 'Quick. But some mistakes ride all the way up, and there, everybody gets them at once.'
              : r.hurt > 20
                ? 'Nearly there. The first cabin catches things that a test could have caught before.'
                : 'Each mistake gets off where it’s cheapest, and good changes are up before the coffee is cold.'}
      </Say>
    </>
  )
}
