import { useState } from 'react'
import { Undo2 } from 'lucide-react'
import { Do, Goal, Pick, plural, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, Crowd, flip, Grid, Head, Log, Picks, short } from './Rig'
import type { Sims } from './model'
import * as m from './defense'

// ——— Not so fast
export function LimitsSim({ set: _ }: { set: Sims['limits'] }) {
  const [kind, choose] = useState<m.Limiter>('window'),
    [limit, allow] = useState(20),
    [size, big] = useState(20),
    [who, look] = useState(0),
    run = (p: number) => m.limiter(kind, m.arrivals(p), limit, size),
    now = run(who),
    asked = m.arrivals(who),
    worst = Math.max(...range(3).map((p) => run(p).peak)),
    x = (t: number) => 14 + t * 6.3
  return (
    <>
      <Goal now={{ steady: run(0).refused, worst }} />
      <Pick
        label="How does the shop count?"
        options={[
          ['window', 'Start over every 30 seconds'],
          ['bucket', 'A bucket of tokens'],
        ]}
        value={kind}
        set={choose}
      />
      <Slide label="Allowed in 30 seconds" value={limit} set={allow} min={10} max={90} step={5} />
      <Slide
        label="The bucket holds"
        value={size}
        set={big}
        min={1}
        max={40}
        show={plural(size, 'token')}
        off={kind === 'window'}
      />
      <Pick
        label="Who’s coming?"
        options={m.patterns.map(
          (p, i) =>
            [
              i,
              ['A steady partner', 'One who does it all at once', 'One who knows when you start over'][
                i
              ] ?? p,
            ] as const,
        )}
        value={who}
        set={look}
      />
      <Stage h={156} label={`${now.passed} requests get through, ${now.refused} are refused.`}>
        {asked.map((n, t) => (
          <g key={t}>
            {range(Math.min(n, 20)).map((k) => (
              <rect
                key={k}
                x={x(t)}
                y={100 - k * 4.6}
                width={5}
                height={3.8}
                rx={1}
                fill={k < now.ok[t] ? '#1f9d63' : '#ff8f77'}
              />
            ))}
          </g>
        ))}
        <path className="rg-axis" d="M12 106H394" />
        {kind === 'window' && (
          <path d="M203 8V112" stroke="#8a93a3" strokeWidth={2} strokeDasharray="4 5" />
        )}
        <path
          d={now.levels
            .map(
              (l, t) =>
                `${t ? 'L' : 'M'}${x(t) + 2.5} ${(140 - (l / Math.max(limit, size, 1)) * 26).toFixed(1)}`,
            )
            .join('')}
          fill="none"
          stroke="#3f7de8"
          strokeWidth={2.6}
        />
        <text className="rg-ink soft start" x={12} y={153}>
          blue: tokens left
        </text>
        <text className="rg-ink soft" x={362} y={153}>
          60 seconds
        </text>
      </Stage>
      <Stats
        items={[
          ['Refused', n0(now.refused)],
          ['Most in two seconds', n0(now.peak)],
          ['The worst of all three', n0(worst)],
        ]}
      />
      <Say>
        <b>
          {who === 2 && kind === 'window'
            ? `Just before and just after the bell. ${now.peak} in two seconds, and no rule was broken.`
            : who === 0 && now.refused
              ? 'The steady partner has done nothing wrong, and still gets refused.'
              : kind === 'bucket'
                ? 'Each request takes a token, and new ones keep dripping in. Nobody can save up more than the bucket holds.'
                : 'Every 30 seconds, everyone starts from zero.'}
        </b>
      </Say>
    </>
  )
}

// ——— Customers or robots?
export function RobotsSim({ set: _ }: { set: Sims['robots'] }) {
  const [on, set] = useState<m.Sign[]>(['fast']),
    [need, ask] = useState(1),
    [then, choose] = useState<m.Then>('block'),
    now = m.gate(on, need, then)
  return (
    <>
      <Goal now={{ lost: now.lost, robots: now.robots }} />
      <Picks
        label="What makes someone suspicious?"
        items={m.signs}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Slide label="Signs until something happens" value={need} set={ask} min={1} max={4} />
      <Pick
        label="And then?"
        options={[
          ['block', 'Lock them out'],
          ['puzzle', 'Show a puzzle'],
          ['account', 'Ask for an account with a phone number'],
        ]}
        value={then}
        set={choose}
      />
      <Grid
        label="Who gets in?"
        head={['Visitors', 'Signs', 'Come', 'Get in']}
        rows={now.list.map((v) => ({
          key: v.name,
          cells: [v.name, String(v.points), n0(v.count), n0(v.in)],
          hue: v.person
            ? v.in < v.count * 0.9
              ? ('warm' as const)
              : ('good' as const)
            : v.in > 100
              ? ('bad' as const)
              : ('good' as const),
        }))}
      />
      <Stats
        items={[
          ['Honest visitors lost', n0(now.lost)],
          ['Robots inside', n0(now.robots)],
        ]}
      />
      <Say>
        <b>
          {then === 'block'
            ? now.lost > 50
              ? 'The simple robots are out. So are the school and the person with the screen reader.'
              : 'Nobody honest is lost, and the clever robots walk right in. They look like Ana.'
            : then === 'puzzle'
              ? 'Robots solve four in ten. Honest people give up in three of ten.'
              : now.robots < 100
                ? 'You no longer have to guess who’s a robot. You ask for something that a thousand robots can’t have a thousand times.'
                : 'Whoever shows no signs isn’t asked at all.'}
        </b>
      </Say>
    </>
  )
}

// ——— Something isn’t right
export function IntruderSim({ set: _ }: { set: Sims['intruder'] }) {
  const levels = [5, 1, 0.5, 0.1],
    [level, tune] = useState(1),
    [focus, aim] = useState(false),
    [second, again] = useState(false),
    now = m.alarm({ wrong: levels[level], focus, second }),
    part = Math.round(now.right)
  return (
    <>
      <Goal now={{ right: now.right, missed: now.missed, total: now.total }} />
      <Pick
        label="Wrong about honest people"
        options={levels.map(
          (l, i) => [i, l < 1 ? (l === 0.5 ? '1 in 200' : '1 in 1,000') : `1 in ${100 / l}`] as const,
        )}
        value={level}
        set={tune}
      />
      <Row>
        <Toggle on={focus} set={aim}>
          Only look at new devices
        </Toggle>
        <Toggle on={second} set={again}>
          A second, different check on each alarm
        </Toggle>
      </Row>
      <Crowd
        label={`Of 100 alarms, ${part} are real`}
        groups={[
          ['bad', part, 'a real thief'],
          ['dim', 100 - part, 'nothing at all'],
        ]}
      />
      <Stats
        items={[
          ['Sign-ins it looks at', short(now.events)],
          ['Alarms a day', n0(now.total)],
          ['Real ones', n0(now.found)],
          ['Thieves missed', `${n0(now.missed)} of 100`],
        ]}
      />
      <Say>
        <b>
          {now.right < 5
            ? `The detector is right 99 percent of the time, and of 100 alarms, ${part || 'fewer than one'} ${part === 1 ? 'is' : 'are'} real.`
            : now.right < 50
              ? 'Better. But you’re still getting up for nothing most of the time.'
              : `Now ${part} of 100 alarms are real. People will start to believe them again.`}
        </b>{' '}
        {now.total > 1000 ? `Two minutes each, that’s ${n0(now.total / 30)} hours a day.` : ''}
      </Say>
    </>
  )
}

// ——— Lock it, but keep the traces
export function ContainSim({ set: _ }: { set: Sims['contain'] }) {
  const [done, act] = useState<m.Step[]>([]),
    now = m.contain(done),
    label = (k: m.Step) => m.steps.find((s) => s.key === k)!.name
  return (
    <>
      <Goal now={{ lost: now.lost, traces: now.traces, clean: +now.clean, steps: done.length }} />
      <Head>A thief is on server 3, right now. What do you do, one after the other?</Head>
      <Row>
        {m.steps.map((s) => (
          <Do key={s.key} run={() => act([...done, s.key])} off={done.includes(s.key)}>
            {s.name}
          </Do>
        ))}
      </Row>
      <Row>
        <Do run={() => act(done.slice(0, -1))} off={!done.length}>
          <Undo2 /> Undo
        </Do>
      </Row>
      <Log
        label="What you’ve done"
        items={
          done.length
            ? done.map((k, i) => ({
                at: String(i + 1),
                say:
                  label(k) +
                  '. ' +
                  (k === 'copy' && done.slice(0, i).includes('off')
                    ? 'The memory is already empty. Only the disk is left.'
                    : k === 'pass' && now.heard
                      ? 'The thief is still listening, and reads the new ones along with you.'
                      : m.steps.find((s) => s.key === k)!.say),
                hue:
                  (k === 'copy' && done.slice(0, i).includes('off')) || (k === 'pass' && now.heard)
                    ? ('bad' as const)
                    : ('good' as const),
              }))
            : [
                {
                  at: '3:20',
                  say: 'Server 3 sends customer data to an address nobody knows.',
                  hue: 'bad' as const,
                },
              ]
        }
      />
      <Bars
        label="So far"
        rows={[
          {
            name: 'Customers copied',
            part: Math.min(1, now.lost / 12000),
            say: n0(now.lost),
            hue: now.lost > 2000 ? 'bad' : 'warm',
          },
          { name: 'Traces kept', part: now.traces / 3, say: `${now.traces} of 3`, hue: 'good' },
        ]}
      />
      <Say>
        <b>
          {!done.length
            ? 'It’s tempting to just switch it off.'
            : !now.cut
              ? 'The line is still open. Each step costs you another 2,000 customers.'
              : now.clean
                ? now.traces === 3
                  ? 'The thief is out, you know what happened, and the shop runs on a clean server.'
                  : 'The shop runs again. But how did the thief get in? You’ve thrown away the answer.'
                : 'The line is cut. Now nobody has to hurry any more.'}
        </b>
      </Say>
    </>
  )
}

// ——— What you don’t have
export function ForgetSim({ set: _ }: { set: Sims['forget'] }) {
  const [on, set] = useState<m.Field[]>(m.fields.map((f) => f.key)),
    [months, keep] = useState(60),
    [zip3, cut] = useState(false),
    now = m.keepOnly(on, months, zip3)
  return (
    <>
      <Goal now={{ works: +now.works, harm: now.harm, crowd: now.crowd }} />
      <Picks
        label="What does Curtain ask for?"
        items={m.fields.map((f) => ({ key: f.key, name: f.name, cost: f.need }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Slide
        label="Kept for"
        value={months}
        set={keep}
        min={3}
        max={60}
        step={3}
        show={plural(months, 'month')}
      />
      <Row>
        <Toggle on={zip3} set={cut}>
          Only the first three digits of the ZIP code
        </Toggle>
      </Row>
      <Bars
        label="If it’s stolen tonight"
        rows={[
          { name: 'People on the list', part: now.people / 840000, say: n0(now.people), hue: 'cool' },
          {
            name: 'What it would cost',
            part: Math.min(1, now.harm / 4e6),
            say: now.harm > 1e6 ? '$' + (now.harm / 1e6).toFixed(0) + ' million' : '$' + n0(now.harm),
            hue: now.harm > 1e6 ? 'bad' : 'good',
          },
        ]}
      />
      <Stats
        items={[
          [
            'Without the mail address, as many people fit one line',
            now.crowd <= 1
              ? 'just one'
              : now.crowd > 1e8
                ? 'anyone'
                : 'about ' + n0(Math.round(now.crowd)),
          ],
        ]}
      />
      <Say>
        <b>
          {!now.works
            ? 'Without an address, there’s nowhere to send the ticket.'
            : on.includes('card')
              ? 'The card numbers cost the most, and you don’t even need them.'
              : now.crowd <= 1
                ? 'No name, and still just one person fits. Three harmless facts are as good as a name.'
                : now.harm < 1e5
                  ? 'Hardly worth stealing. And the shop works just as well.'
                  : 'Better. How long do you really need it?'}
        </b>
      </Say>
    </>
  )
}

// ——— Pay someone to break in
export function BountySim({ set: _ }: { set: Sims['bounty'] }) {
  const [pay, offer] = useState(0),
    [scope, open] = useState(0.4),
    [answer, wait] = useState(60),
    now = m.bounty(pay, scope, answer)
  return (
    <>
      <Goal now={{ total: now.cost + now.damage, found: now.found }} />
      <Slide
        label="For each gap, you pay"
        value={pay}
        set={offer}
        min={0}
        max={8000}
        step={250}
        show={pay ? '$' + n0(pay) : 'a thank-you'}
      />
      <Slide
        label="You reply within"
        value={answer}
        set={wait}
        min={1}
        max={90}
        show={plural(answer, 'day')}
      />
      <Pick
        label="Where may they look?"
        options={[
          ['0.4', 'Only the start page'],
          ['1', 'Everywhere we have a door'],
        ]}
        value={String(scope)}
        set={(v) => open(+v)}
      />
      <Crowd
        label={`${n0(now.found)} of 24 gaps found`}
        groups={[
          ['good', Math.round(now.found), 'gaps found by friendly people'],
          ['bad', 24 - Math.round(now.found), 'gaps still open'],
        ]}
      />
      <Bars
        label="A year in dollars"
        rows={[
          { name: 'Rewards and reading', part: now.cost / 130000, say: '$' + n0(now.cost), hue: 'cool' },
          {
            name: 'Damage from the rest',
            part: now.damage / 130000,
            say: '$' + n0(now.damage),
            hue: 'bad',
          },
        ]}
      />
      <Stats
        items={[
          ['People looking', n0(now.hunters)],
          ['Letters without a gap', n0(now.noise)],
          ['Together', '$' + n0(now.cost + now.damage)],
        ]}
      />
      <Say>
        <b>
          {!pay
            ? 'The gaps are there either way. You just don’t hear about them.'
            : answer > 30
              ? 'You pay well, but you don’t answer. People stop writing, and some of them tell the whole world instead.'
              : pay > 4000
                ? 'The mailbox is overflowing. For that much money, everyone tries their luck.'
                : now.cost + now.damage < 68500
                  ? 'Paying strangers is cheaper than not knowing.'
                  : 'There’s more to be found for the same money.'}
        </b>
      </Say>
    </>
  )
}

// ——— The weekend break-in
export function BreakinSim({ set: _ }: { set: Sims['breakin'] }) {
  const [on, set] = useState<m.Card[]>([]),
    now = m.weekend(on),
    hours = on.reduce((n, k) => n + m.cards.find((c) => c.key === k)!.hours, 0),
    x = (h: number) => 14 + (Math.min(96, h) / 96) * 372,
    time = (h: number) => {
      const t = 2 + h,
        d = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed'][Math.floor(t / 24)],
        k = Math.floor(t % 24)
      return `${d}, ${k % 12 || 12} ${k < 12 ? 'am' : 'pm'}`
    }
  return (
    <>
      <Goal now={{ affected: now.affected, told: now.told, hours }} />
      <Picks
        label="What did you prepare on a quiet day?"
        items={m.cards.map((c) => ({
          key: c.key,
          name: c.name,
          say: c.say,
          cost: c.hours ? c.hours + ' h' : 'a switch',
        }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Stage
        h={92}
        label={`Noticed ${time(now.noticed)}, out ${time(now.out)}, customers told ${time(now.told)}.`}
      >
        <path className="rg-axis" d="M14 46H388" />
        <rect
          x={x(0)}
          y={36}
          width={x(now.out) - x(0)}
          height={20}
          rx={4}
          fill="#ff8f77"
          stroke="#15171b"
          strokeWidth={1.8}
        />
        <rect
          x={x(now.out)}
          y={36}
          width={x(now.told) - x(now.out)}
          height={20}
          rx={4}
          fill="#ffcf4a"
          stroke="#15171b"
          strokeWidth={1.8}
        />
        <text className="rg-ink soft start" x={14} y={26}>
          Saturday, 2 am
        </text>
        {range(4).map((d) => (
          <text key={d} className="rg-ink soft" x={x(22 + d * 24)} y={78}>
            {['Sunday', 'Monday', 'Tuesday', 'Wednesday'][d]}
          </text>
        ))}
        {range(4).map((d) => (
          <path key={d} d={`M${x(22 + d * 24)} 60v6`} stroke="#8a93a3" strokeWidth={2} />
        ))}
      </Stage>
      <Stats
        items={[
          ['Noticed', time(now.noticed)],
          ['The thief is out', time(now.out)],
          ['Customers told', time(now.told)],
          ['Letters to send', n0(now.affected)],
        ]}
      />
      <Say>
        <b>
          {!now.known
            ? 'Nobody knows which customers it was. So you have to write to all of them.'
            : now.affected < 30000
              ? `You know exactly who’s affected, and they know it, too. That took ${plural(hours, 'hour')} on a quiet day.`
              : 'You know who’s affected. There are a lot of them.'}
        </b>
      </Say>
    </>
  )
}
