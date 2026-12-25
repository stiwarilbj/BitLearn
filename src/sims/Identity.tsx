import { useState } from 'react'
import { KeyRound, StepForward } from 'lucide-react'
import {
  Do,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { n0 } from './Gear'
import { Bars, Crowd, flip, Grid, Log, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './identity'

// ——— How long does guessing take?
export function CrackingSim({ set: _ }: { set: Sims['cracking'] }) {
  const [length, long] = useState(8),
    [set, choose] = useState(2)
  const top = 24,
    time = (s: number, l: number) =>
      Math.max(0, Math.log10(m.secondsToGuess(s, l, m.speeds[2].rate)) + 3),
    years = m.secondsToGuess(set, length, m.speeds[2].rate) / 31557600,
    unit = set === 3 ? 'word' : 'character'
  return (
    <>
      <Goal now={{ years, symbols: +(set === 2), length }} />
      <Pick
        label="Made of"
        options={m.sets.map((s, i) => [i, s.name] as const)}
        value={set}
        set={choose}
      />
      <Slide label="Length" value={length} set={long} min={3} max={24} show={plural(length, unit)} />
      <Plot
        label={`Time to guess for lengths from 3 to 24. With ${plural(length, unit)}, it takes ${m.span(years * 31557600)}.`}
        rows={m.sets.map((s, i) => ({
          name: s.name,
          hue: (['cool', 'warm', 'bad', 'good'] as const)[i],
          at: range(22).map((l) => Math.min(top, time(i, l + 3))),
          dash: i !== set,
        }))}
        top={top}
        limit={{ at: Math.log10(100 * 31557600) + 3, say: '100 years' }}
        now={(length - 3) / 21}
        from="3 long"
        to="24 long"
        unit="Time for the fastest thief, each line ten times longer"
        h={170}
        bare
      />
      <Bars
        label="How long a thief needs"
        rows={m.speeds.map((s) => {
          const t = m.secondsToGuess(set, length, s.rate)
          return {
            name: s.name,
            part: Math.min(1, Math.max(0.01, (Math.log10(t) + 1) / 14)),
            say: m.span(t),
            hue: t > 3e9 ? ('good' as const) : t > 3e7 ? ('warm' as const) : ('bad' as const),
          }
        })}
      />
      <Say>
        <b>
          {years >= 100
            ? 'That’s enough, even if the list gets stolen.'
            : years < 1
              ? 'With a stolen list and a fast lock, it’s gone within a year.'
              : 'It’s getting somewhere.'}
        </b>{' '}
        {set === 2
          ? 'Now make it longer, and leave out the symbols.'
          : 'One more in length helps more than any strange symbol. This only counts for passwords made by chance.'}
      </Say>
    </>
  )
}

// ——— Never write it down
export function SaltedSim({ set: _ }: { set: Sims['salted'] }) {
  const [keep, choose] = useState<m.Keep>('plain'),
    [cost, work] = useState(8),
    now = m.thief(keep, cost)
  return (
    <>
      <Goal now={{ years: now.seconds / 31557600, signIn: now.signIn, twins: +now.twins }} />
      <Pick
        label="What does the shop store?"
        options={[
          ['plain', 'The password'],
          ['print', 'A fingerprint'],
          ['salt', 'With salt'],
          ['slow', 'With salt, and slowly'],
        ]}
        value={keep}
        set={choose}
      />
      <Slide
        label="Work per password"
        value={cost}
        set={work}
        min={4}
        max={16}
        show={'2 to the ' + cost}
        off={keep !== 'slow'}
      />
      <Grid
        label="The stolen list"
        head={['Name', 'What the thief reads']}
        rows={m.users.map((u, i) => ({
          key: u.name,
          cells: [u.name, <code key="c">{m.stored(keep, i)}</code>],
          hue:
            keep === 'plain'
              ? ('bad' as const)
              : now.twins && u.word === 'sunshine'
                ? ('warm' as const)
                : undefined,
        }))}
      />
      <Stats
        items={[
          ['To try a million common passwords on a million accounts', m.span(now.seconds)],
          ['Your sign-in takes', now.signIn < 1 ? 'no time' : n0(now.signIn) + ' ms'],
        ]}
      />
      <Say>
        <b>
          {keep === 'plain'
            ? 'The thief just reads.'
            : keep === 'print'
              ? 'Ana and Cleo have the same fingerprint, so they have the same password.'
              : keep === 'salt'
                ? 'The same password looks different for everyone. Now each account has to be cracked on its own.'
                : now.signIn > 300
                  ? 'Safe, but people are waiting at the sign-in.'
                  : 'You wait a quarter of a second at most. The thief waits a million times a million.'}
        </b>{' '}
        {keep === 'salt' ? 'But computers are so fast that this doesn’t stop them.' : ''}
      </Say>
    </>
  )
}

// ——— The same key everywhere
export function StuffingSim({ set: _ }: { set: Sims['stuffing'] }) {
  const [reuse, same] = useState(40),
    [power, more] = useState(0),
    [on, set] = useState<m.Guard[]>([]),
    robots = 10 ** power,
    now = m.stuffing(reuse, robots, on)
  return (
    <>
      <Goal now={{ robots, opened: now.opened, annoyed: now.annoyed, reuse }} />
      <Slide
        label="People who use the same password"
        value={reuse}
        set={same}
        min={5}
        max={80}
        step={5}
        show={reuse + '%'}
      />
      <Slide label="The thief’s computers" value={power} set={more} min={0} max={5} show={n0(robots)} />
      <Stage
        h={104}
        label={`${n0(robots)} computers try ${n0(now.tries)} passwords in one night and open ${n0(now.opened)} accounts.`}
      >
        {range(Math.min(60, 1 + power * 12)).map((i) => (
          <g key={i} transform={`translate(${12 + (i % 12) * 15} ${10 + Math.floor(i / 12) * 18})`}>
            <rect className="rg-shape dim" width={11} height={10} rx={3} strokeWidth={1.2} />
            <path d="M3 5h.1M8 5h.1" stroke="#15171b" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        ))}
        <path className="rg-axis" d="M206 50h44M242 43l9 7l-9 7" />
        <rect className="rg-shape cool" x={268} y={14} width={116} height={72} rx={12} />
        <text className="rg-ink dark" x={326} y={44}>
          {n0(now.opened)}
        </text>
        <text className="rg-ink dark" x={326} y={64} style={{ fontWeight: 500 }}>
          accounts open
        </text>
      </Stage>
      <Picks label="What does the shop do?" items={m.guards} on={on} flip={(k) => set(flip(on, k))} />
      <Crowd
        label={`${n0(now.annoyed)} of 100 honest customers are annoyed`}
        groups={[
          ['warm', Math.round(now.annoyed), 'annoyed customers'],
          ['good', 100 - Math.round(now.annoyed), 'didn’t notice anything'],
        ]}
      />
      <Say>
        <b>
          {n0(now.tries)} tries, and {n0(now.opened)} accounts are open.
        </b>{' '}
        {on.includes('limit') && robots > 100
          ? 'The limit counts each address on its own, and the thief has thousands.'
          : on.includes('puzzle')
            ? 'Robots are quite good at traffic lights by now. Your customers hate them.'
            : on.length
              ? ''
              : 'Nobody guessed anything. The passwords were right.'}
      </Say>
    </>
  )
}

// ——— Six digits that expire
const secret = 'curtain-and-ana-only',
  noon = 1798286400
export function OnetimeSim({ set: _ }: { set: Sims['onetime'] }) {
  const [t, move] = useState(7),
    [off, wrong] = useState(0),
    [wide, allow] = useState(0)
  const [on, turn] = useClock(() => {
    move((x) => (x + 1) % 600)
  }, 500)
  const mine = m.code(secret, noon + t + off),
    theirs = m.code(secret, noon + t),
    ok = m.accepts(secret, noon + t, mine, wide),
    left = 30 - ((((t + off) % 30) + 30) % 30),
    a = (left / 30) * Math.PI * 2,
    steps = Math.floor((noon + t + off) / 30) - Math.floor((noon + t) / 30)
  return (
    <>
      <Goal now={{ off: Math.abs(off), wide, ok: +ok, steps: Math.abs(steps) }} />
      <Stage h={166} label={`The phone shows ${mine}. The server expects ${theirs}.`}>
        <rect className="rg-shape dim" x={46} y={6} width={104} height={152} rx={16} />
        <rect
          x={54}
          y={20}
          width={88}
          height={122}
          rx={6}
          fill="#fff"
          stroke="#15171b"
          strokeWidth={1.4}
        />
        <text className="rg-ink dark" x={98} y={62} style={{ fontSize: 20, letterSpacing: 1 }}>
          {mine.slice(0, 3)} {mine.slice(3)}
        </text>
        <circle cx={98} cy={102} r={18} fill="#eef1f6" stroke="#15171b" strokeWidth={1.4} />
        {left < 30 ? (
          <path
            d={`M98 102V84A18 18 0 ${a > Math.PI ? 1 : 0} 1 ${98 + 18 * Math.sin(a)} ${102 - 18 * Math.cos(a)}Z`}
            fill={left < 6 ? '#ffa593' : '#9fc3ff'}
          />
        ) : (
          <circle cx={98} cy={102} r={18} fill="#9fc3ff" />
        )}
        <text className="rg-ink dark" x={98} y={106.5}>
          {left}
        </text>
        <path className="rg-axis" d="M166 76h58" strokeDasharray="5 6" />
        <text className="rg-ink soft" x={195} y={66}>
          no contact
        </text>
        {range(3).map((i) => (
          <rect
            key={i}
            className="rg-shape cool"
            x={240}
            y={22 + i * 40}
            width={124}
            height={34}
            rx={7}
          />
        ))}
        <text className="rg-ink dark" x={302} y={84} style={{ fontSize: 20, letterSpacing: 1 }}>
          {theirs.slice(0, 3)} {theirs.slice(3)}
        </text>
        <text className="rg-ink dark" x={302} y={44}>
          the server
        </text>
        <text className="rg-ink dark" x={302} y={124}>
          {ok ? 'lets you in' : 'refuses'}
        </text>
      </Stage>
      <Transport
        on={on}
        turn={turn}
        step={() => move((t + 5) % 600)}
        reset={() => (move(7), turn(false))}
        done={false}
        fresh={t === 7}
        play="Let time run"
      />
      <Slide
        label="Your phone’s clock is off by"
        value={off}
        set={wrong}
        min={-90}
        max={90}
        show={(off > 0 ? '+' : '') + off + ' s'}
      />
      <Slide
        label="Codes before and after also count"
        value={wide}
        set={allow}
        min={0}
        max={3}
        show={wide ? wide + ' each' : 'no'}
      />
      <Say>
        <b>
          {ok
            ? steps
              ? `The phone is ${plural(Math.abs(steps), 'code')} ${steps > 0 ? 'ahead' : 'behind'}, and it still counts.`
              : 'Both have calculated the same six digits.'
            : 'The two clocks don’t agree, so the codes don’t either.'}
        </b>{' '}
        {wide > 1
          ? `A thief now has ${wide * 2 + 1} codes that work at any moment.`
          : 'All they share is a secret and the time.'}
      </Say>
    </>
  )
}

// ——— A key nobody can phish
export function BoundSim({ set: _ }: { set: Sims['bound'] }) {
  const [way, choose] = useState<m.Way>('word'),
    [fake, go] = useState(false),
    [at, step] = useState(1),
    now = m.visit(way, fake),
    done = at >= now.rows.length
  const change =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v)
      step(1)
    }
  return (
    <>
      <Goal
        now={{ fake: +fake, done: +done, stolen: +(done && now.stolen), into: +(done && now.into) }}
      />
      <Pick
        label="How do you sign in?"
        options={[
          ['word', 'Password'],
          ['digits', 'Password and six digits'],
          ['key', 'Passkey'],
        ]}
        value={way}
        set={change(choose)}
      />
      <Row>
        <Toggle on={fake} set={change(go)}>
          You followed a link in a mail
        </Toggle>
      </Row>
      <Stage h={132} label={`A sign-in page at ${fake ? 'curta1n.example, a fake' : 'curtain.example'}`}>
        <rect
          x={60}
          y={6}
          width={280}
          height={120}
          rx={10}
          fill="#fff"
          stroke="#15171b"
          strokeWidth={2.2}
        />
        <path d="M60 36h280" stroke="#15171b" strokeWidth={1.6} />
        <rect x={74} y={13} width={252} height={17} rx={8} fill="#eef1f6" />
        <text
          className="rg-ink dark"
          x={200}
          y={26}
          style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}
        >
          https://curta
          <tspan fill={fake && done ? '#d43c14' : undefined} fontWeight={fake && done ? 900 : undefined}>
            {fake ? '1' : 'i'}
          </tspan>
          n.example
        </text>
        <text className="rg-ink dark" x={200} y={60} style={{ fontSize: 17, fontWeight: 760 }}>
          Curtain
        </text>
        <rect
          x={130}
          y={70}
          width={140}
          height={18}
          rx={5}
          fill="none"
          stroke="#8a93a3"
          strokeWidth={1.4}
        />
        <text className="rg-ink dark" x={200} y={83} style={{ fontSize: 11, fontWeight: 500 }}>
          {way === 'key' ? 'touch your key' : way === 'digits' ? '•••••••• and 482 913' : '••••••••'}
        </text>
        <rect
          x={160}
          y={96}
          width={80}
          height={20}
          rx={6}
          fill="#ffcf4a"
          stroke="#15171b"
          strokeWidth={1.4}
        />
        <text className="rg-ink dark" x={200} y={110} style={{ fontSize: 11.5 }}>
          Sign in
        </text>
      </Stage>
      <Row>
        <Do run={() => step(at + 1)} off={done} main>
          {way === 'key' ? <KeyRound /> : <StepForward />}
          {done ? 'That’s it' : 'Go on'}
        </Do>
        <Reset run={() => step(1)} off={at === 1} />
      </Row>
      <Log
        label="What happens"
        items={now.rows.slice(0, at).map((r) => ({ at: r.who, say: r.say, hue: r.hue }))}
      />
      <Say>
        {!done ? (
          'Go on, and watch who learns what.'
        ) : now.stolen ? (
          <b>
            The thief is in your account.
            {way === 'digits' ? ' The six digits didn’t help, because you typed them yourself.' : ''}
          </b>
        ) : fake ? (
          <b>You fell for it. Your key didn’t.</b>
        ) : (
          <b>All good. Now follow the link in the mail.</b>
        )}
      </Say>
    </>
  )
}

// ——— Still you?
export function SignedinSim({ set: _ }: { set: Sims['signedin'] }) {
  const [days, last] = useState(30),
    [kind, choose] = useState<m.Pass>('ticket'),
    [again, ask] = useState(false),
    now = m.session(days, kind, again),
    hours = (h: number) =>
      h > 47 ? plural(Math.round(h / 24), 'day') : h % 1 ? h.toFixed(1) + ' hours' : plural(h, 'hour'),
    x = (h: number) => 10 + (Math.min(720, h) / 720) * 380,
    stolen = Math.min(days * 24 * 0.4, 288)
  return (
    <>
      <Goal now={{ signIns: now.signIns, thief: now.thief, money: now.money, lookups: now.lookups }} />
      <Slide
        label="A sign-in is good for"
        value={days}
        set={last}
        min={1}
        max={30}
        show={plural(days, 'day')}
      />
      <Pick
        label="What does your phone carry?"
        options={[
          ['list', 'A number on a list'],
          ['ticket', 'A sealed ticket'],
          ['pair', 'A ticket for 15 minutes, and a number'],
        ]}
        value={kind}
        set={choose}
      />
      <Row>
        <Toggle on={again} set={ask}>
          Ask again before anything costs money
        </Toggle>
      </Row>
      <Stage h={88} label={`The phone is stolen. The thief can use it for ${hours(now.thief)}.`}>
        <rect
          x={10}
          y={26}
          width={x(days * 24) - 10}
          height={26}
          rx={6}
          fill="#7fe5b4"
          stroke="#15171b"
          strokeWidth={2}
        />
        <rect
          x={x(stolen)}
          y={26}
          width={Math.max(5, (now.thief / 720) * 380)}
          height={26}
          fill="#ff8f77"
          stroke="#15171b"
          strokeWidth={2}
          rx={2}
        />
        <path className="rg-axis" d="M10 60H392" />
        <text className="rg-ink" x={Math.max(50, Math.min(330, x(stolen) + 4))} y={18}>
          phone stolen
        </text>
        <text className="rg-ink soft start" x={10} y={78}>
          sign-in
        </text>
        <text className="rg-ink soft" x={368} y={78}>
          30 days
        </text>
      </Stage>
      <Stats
        items={[
          ['You sign in', plural(now.signIns, 'time') + ' a month'],
          ['The thief is in for', hours(now.thief)],
          ['And can spend money for', now.money ? hours(now.money) : 'not at all'],
          ['Looking things up', now.lookups + ' times an hour'],
        ]}
      />
      <Say>
        <b>After two hours, you notice it and tap “sign out everywhere”.</b>{' '}
        {kind === 'ticket'
          ? 'But the ticket is sealed and valid. No one looks at a list, so nobody finds out.'
          : kind === 'list'
            ? 'The number is crossed off, and that’s it. The price: each click looks at the list.'
            : 'The number is crossed off. The last ticket runs out by itself after a few minutes.'}
      </Say>
    </>
  )
}

// ——— Sign in with somebody else
export function ConsentSim({ set: _ }: { set: Sims['consent'] }) {
  const [on, ask] = useState<m.Right[]>(m.rights.map((r) => r.key)),
    [spy, let_] = useState(false),
    [proof, need] = useState(false),
    [at, step] = useState(0)
  const stolen = spy && !proof && at >= 6,
    x = [60, 200, 340],
    done = at >= m.hops.length
  const change =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v)
      step(0)
    }
  return (
    <>
      <Goal
        now={{
          done: +done,
          spy: +spy,
          stolen: +stolen,
          extra: on.filter((k) => !m.rights.find((r) => r.key === k)!.need).length,
        }}
      />
      <Picks
        label="What does Curtain ask for?"
        items={m.rights.map((r) => ({
          key: r.key,
          name: r.name,
          cost: r.need ? 'needed' : 'not needed',
        }))}
        on={on}
        flip={(k) => change(ask)(flip(on, k))}
      />
      <Row>
        <Toggle on={spy} set={change(let_)}>
          Somebody reads the code on its way
        </Toggle>
        <Toggle on={proof} set={change(need)}>
          The code only works with Curtain’s own secret
        </Toggle>
      </Row>
      <Stage
        h={188}
        label={at ? m.hops[Math.min(at, 7) - 1].say : 'Three parties: you, Curtain and Postbox'}
      >
        {['You', 'Curtain', 'Postbox'].map((n, i) => (
          <g key={n}>
            <path className="rg-axis" d={`M${x[i]} 30V182`} />
            <rect
              className={'rg-shape ' + ['warm', 'cool', 'violet'][i]}
              x={x[i] - 42}
              y={4}
              width={84}
              height={26}
              rx={8}
            />
            <text className="rg-ink dark" x={x[i]} y={21.5}>
              {n}
            </text>
          </g>
        ))}
        {m.hops.slice(0, at).map((h, i) => {
          const a = x[h.from],
            b = x[h.to],
            y = 48 + i * 20,
            d = Math.sign(b - a)
          return (
            <g key={i}>
              <path
                d={`M${a} ${y}H${b - d * 4}M${b - d * 11} ${y - 5}l${d * 8} 5l${-d * 8} 5`}
                fill="none"
                stroke={i === at - 1 ? '#3f7de8' : '#8a93a3'}
                strokeWidth={i === at - 1 ? 3 : 2}
              />
              {spy && i === 4 && <circle className="rg-shape bad" cx={270} cy={y} r={7} />}
            </g>
          )
        })}
      </Stage>
      <Row>
        <Do run={() => step(at + 1)} off={done} main>
          <StepForward />
          {done ? 'You’re in' : 'Next step'}
        </Do>
        <Reset run={() => step(0)} off={!at} />
      </Row>
      <Say>
        <b>
          {at
            ? `${at}. ${m.hops[at - 1].say}`
            : 'Curtain would like to know who you are, and Postbox knows.'}
        </b>{' '}
        {stolen
          ? 'But the one who read the code was faster, and now holds the token.'
          : spy && proof && at >= 6
            ? 'The one who read the code can’t do anything with it.'
            : done
              ? `Curtain knows ${
                  on.length
                    ? m.rights
                        .filter((r) => on.includes(r.key))
                        .map((r) => r.name.toLowerCase())
                        .join(', ')
                    : 'nothing at all'
                }. It never had your password.`
              : ''}
      </Say>
    </>
  )
}

// ——— I lost my phone
export function RecoverySim({ set: _ }: { set: Sims['recovery'] }) {
  const [on, set] = useState<m.Help[]>(['birth']),
    now = m.desk(on)
  return (
    <>
      <Goal now={{ fakes: now.fakes, mean: now.mean }} />
      <Picks
        label="What does the help desk do?"
        items={m.helps}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Bars
        label="A month at the help desk"
        rows={[
          {
            name: 'Honest people who call',
            part: now.asks / 100,
            say: now.asks + ' of 100',
            hue: 'cool',
          },
          {
            name: 'Hours until they’re back',
            part: Math.min(1, now.hours / 50),
            say: now.hours < 10 ? now.hours.toFixed(1) : n0(now.hours),
            hue: now.hours > 24 ? 'warm' : 'good',
          },
          {
            name: 'Thieves who get in',
            part: now.fakes / 5,
            say: `${now.fakes.toFixed(1)} of 5`,
            hue: now.fakes > 0.5 ? 'bad' : 'good',
          },
        ]}
      />
      <Say>
        <b>
          {now.fakes > 3
            ? 'The front door has three locks, and this window is open.'
            : now.fakes > 0.5
              ? 'Better. But one in a few still talks their way in.'
              : `Nearly every thief fails. People wait ${now.mean.toFixed(1)} hours on average, counting those who help themselves.`}
        </b>{' '}
        {on.includes('wait')
          ? 'Two days are a long time without your account.'
          : on.includes('birth')
            ? 'Birthdays are on the internet, together with the first pet’s name.'
            : ''}
      </Say>
    </>
  )
}
