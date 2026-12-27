import { useMemo, useState } from 'react'
import { Bell, Undo2 } from 'lucide-react'
import { Do, Goal, Hit, Pick, plural, range, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Bars, Plot } from './Rig'
import { Part } from './Reef'
import { Facts, Movers } from './Cast'
import { shade, Shifts } from '../read/Strings'
import type { Sims } from './model'
import * as m from './cues'

// ——— Are we there yet?
const often = (s: number) => (s < 60 ? s + ' s' : s / 60 + ' min')
export function CueSim({ set: _ }: { set: Sims['cue'] }) {
  const [at, set] = useState(6),
    [bell, hang] = useState(false)
  const gap = m.gaps[at],
    now = bell ? m.called : m.asking(gap),
    X = (looks: number) => 46 + (Math.log10(Math.max(1, looks)) / 4.2) * 340,
    Y = (late: number) => 168 - ((Math.log10(Math.max(0.01, late)) + 2) / 4.4) * 148
  return (
    <>
      <Goal now={{ late: now.late, looks: now.looks }} />
      <Stage
        h={206}
        label={`Looking every ${often(gap)}: ${now.looks} looks, and ${now.late} seconds late on average.`}
      >
        <path
          d="M46 14V168H392"
          stroke="var(--ink)"
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={'M' + m.gaps.map((g) => `${X(m.asking(g).looks)} ${Y(m.asking(g).late)}`).join('L')}
          stroke="#ffa593"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          opacity={bell ? 0.35 : 1}
        />
        {!bell &&
          m.gaps.map((g) => (
            <circle
              key={g}
              cx={X(m.asking(g).looks)}
              cy={Y(m.asking(g).late)}
              r={3.4}
              fill="var(--ink)"
            />
          ))}
        <circle
          cx={X(now.looks)}
          cy={Y(now.late)}
          r={10}
          fill={bell ? '#7fe5b4' : '#ffcf4a'}
          stroke="#15171b"
          strokeWidth={2.8}
        />
        <text x={120} y={24} fontSize={12.5} fontWeight={700}>
          ↑ later
        </text>
        <text x={390} y={186} textAnchor="end" fontSize={12.5} fontWeight={700}>
          more looks →
        </text>
        <text x={64} y={186} fontSize={12.5}>
          one
        </text>
        <text x={X(12000)} y={186} textAnchor="middle" fontSize={12.5} style={{ display: 'none' }}>
          12,000
        </text>
      </Stage>
      <Slide
        label="Look at the curtain every"
        value={at}
        max={m.gaps.length - 1}
        set={(v) => (set(v), hang(false))}
        show={often(gap)}
      />
      <Row>
        <Toggle on={bell} set={hang}>
          <Bell /> Let Bo ring a bell instead
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Looks in 20 minutes', now.looks.toLocaleString('en-US')],
          ['Late, on average', now.late < 0.05 ? 'hardly at all' : often(+now.late.toFixed(2))],
        ]}
      />
      <Say>
        {bell ? (
          <b>
            One look, and right on time. The bell isn’t on the line at all, because it doesn’t ask. It
            gets told.
          </b>
        ) : gap <= 1 ? (
          <>
            You notice it right away. But you’ve looked {now.looks.toLocaleString('en-US')} times, and
            all but one of them were for nothing.
          </>
        ) : gap >= 30 ? (
          <>
            Relaxed, but the show has long begun when you notice. Move along the line: what you win on
            one side, you lose on the other.
          </>
        ) : (
          <>Every point on the line is a compromise. Is there one that’s good at both?</>
        )}
      </Say>
    </>
  )
}

// ——— Wake up and look again
const doing = {
  out: 'on the way',
  asleep: 'asleep',
  woken: 'awake, wants the crown',
  in: 'has the crown',
  done: 'done',
}
export function WakeupSim({ set: _ }: { set: Sims['wakeup'] }) {
  const [loop, write] = useState(false),
    [way, go] = useState<number[]>([]),
    [fell, note] = useState(false)
  const b = way.reduce((s, i) => m.play(s, i, loop), m.box())
  const step = (i: number) => {
    const next = m.play(b, i, loop)
    go([...way, i])
    if (next.empty.length) note(true)
  }
  const end = b.who.every((w) => w === 'done')
  return (
    <>
      <Goal
        now={{ empty: +fell, loop: +loop, again: b.again, served: end && !b.empty.length ? 1 : 0 }}
      />
      <Pick
        label="What does somebody do when they wake up?"
        options={[
          ['if', 'if the box is empty: sleep'],
          ['while', 'while the box is empty: sleep'],
        ]}
        value={loop ? 'while' : 'if'}
        set={(v) => {
          write(v === 'while')
          go([])
        }}
      />
      <Stage h={132} label={`${plural(b.moons, 'moon')} in the box.`}>
        <rect
          x={140}
          y={42}
          width={120}
          height={78}
          rx={10}
          fill="#cbb5ff"
          stroke="#15171b"
          strokeWidth={3}
        />
        <rect x={152} y={54} width={96} height={54} rx={6} fill="#15171b" />
        {range(b.moons).map((i) => (
          <g key={i} transform={`translate(${200 + (i - (b.moons - 1) / 2) * 40} 81)`}>
            <circle r={16} fill="#ffcf4a" stroke="#15171b" strokeWidth={2} />
            <circle cx={6} cy={-4} r={12} fill="#15171b" />
          </g>
        ))}
        {!b.moons && (
          <text
            x={200}
            y={86}
            textAnchor="middle"
            fontSize={14}
            fontWeight={700}
            style={{ fill: '#fff' }}
          >
            empty
          </text>
        )}
        {m.names.map((n, i) => {
          const x = i ? 330 : 70
          return (
            <g key={n} opacity={b.who[i] === 'done' && !b.empty.includes(n) ? 0.55 : 1}>
              <circle cx={x} cy={72} r={24} fill={shade(n)} stroke="#15171b" strokeWidth={2.8} />
              <text
                x={x}
                y={77}
                textAnchor="middle"
                fontSize={14}
                fontWeight={700}
                style={{ fill: '#15171b' }}
              >
                {n}
              </text>
              <text x={x} y={114} textAnchor="middle" fontSize={12.5} fontWeight={700}>
                {b.empty.includes(n)
                  ? 'grabbed nothing!'
                  : b.who[i] === 'done'
                    ? 'has a moon'
                    : b.who[i] === 'asleep'
                      ? 'z z z'
                      : b.who[i] === 'woken'
                        ? 'awake'
                        : ''}
              </text>
            </g>
          )
        })}
      </Stage>
      <Movers
        go={step}
        list={[
          ...m.names.map((name, i) => ({
            name,
            next:
              b.who[i] === 'out'
                ? 'Look into the box'
                : b.who[i] === 'woken'
                  ? loop
                    ? 'Look again'
                    : 'Reach in'
                  : doing[b.who[i]],
            off: !m.canGo(b, i),
          })),
          {
            name: 'Bo',
            next: b.put < 2 ? 'Put in a moon, and call' : 'No more moons',
            off: !m.canGo(b, 2),
          },
        ]}
      />
      <Row>
        <Do run={() => go(way.slice(0, -1))} off={!way.length}>
          <Undo2 /> Back
        </Do>
        <Reset run={() => go([])} off={!way.length} />
      </Row>
      <Say>
        {b.empty.length ? (
          <>
            <b>{b.empty[0]} was called, and still, the box is empty.</b> Between the call and the crown,
            somebody else came in. The call only means that there <i>was</i> a moon.
          </>
        ) : b.again && end ? (
          <b>
            Somebody was quicker, but this time, nobody reached into an empty box. Being called is a
            hint, not a promise.
          </b>
        ) : (
          b.log || (
            <>
              Ivo and Mara both want a moon. Whoever finds the box empty goes to sleep. Bo brings two
              moons, one at a time.
            </>
          )
        )}
      </Say>
    </>
  )
}

// ——— The call that nobody heard
export function LostcallSim({ set: _ }: { set: Sims['lostcall'] }) {
  const [care, choose] = useState<m.Care>('call'),
    [spot, look] = useState<[number, number]>([2, 5])
  const night = m.night(care),
    red = night.flat().filter((x) => !x).length,
    [call, lies] = spot,
    ok = night[call][lies]
  return (
    <>
      <Goal now={{ red }} />
      <Pick
        label="What does Ivo do before lying down?"
        options={[
          ['call', 'Just lies down'],
          ['board', 'Reads the board first'],
          ['both', 'Reads with the crown on'],
        ]}
        value={care}
        set={choose}
      />
      <Stage
        h={236}
        w={400}
        label={`${red} of 81 combinations end with Ivo asleep forever.`}
        columns={9}
      >
        {night.map((row, c) =>
          row.map((x, l) => (
            <Hit
              key={c * 9 + l}
              cell={c * 9 + l}
              label={`Bo calls at ${c}:30, Ivo comes at ${l}:00: ${x ? 'wakes up' : 'sleeps forever'}`}
              run={() => look([c, l])}
            >
              <rect
                x={92 + l * 32}
                y={6 + c * 21}
                width={29}
                height={18}
                rx={4}
                fill={x ? '#7fe5b4' : '#ffa593'}
                stroke={c === call && l === lies ? 'var(--ink)' : 'none'}
                strokeWidth={3}
              />
            </Hit>
          )),
        )}
        {[0, 4, 8].map((k) => (
          <g key={k}>
            <text x={106 + k * 32} y={211} textAnchor="middle" fontSize={12}>
              {k}
            </text>
            <text x={84} y={20 + k * 21} textAnchor="end" fontSize={12}>
              {k}
            </text>
          </g>
        ))}
        <text x={236} y={230} textAnchor="middle" fontSize={12.5} fontWeight={700}>
          Ivo comes at minute …
        </text>
        <text
          transform="translate(52 100) rotate(-90)"
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
        >
          Bo calls at minute …
        </text>
      </Stage>
      <Shifts
        label={`Ivo comes at minute ${lies}, Bo calls at ${call} and a half.`}
        rows={[
          {
            name: 'Ivo',
            bars:
              care !== 'call' && call < lies
                ? [{ from: lies, to: 11, kind: 'hot' as const, say: 'plays' }]
                : [
                    ...(care === 'both' ? [] : [{ from: lies, to: lies + 1, say: '' }]),
                    {
                      from: care === 'both' ? lies : lies + 1,
                      to: ok ? call + 0.5 : 11,
                      kind: ok ? ('wait' as const) : ('bad' as const),
                      say: ok ? 'asleep' : 'asleep forever',
                    },
                    ...(ok ? [{ from: call + 0.5, to: 11, kind: 'hot' as const, say: 'plays' }] : []),
                  ].filter((b) => b.to > b.from),
          },
        ]}
        end={11}
        mark={{ at: call + 0.5, say: 'Bo calls' }}
      />
      <Stats
        items={[
          ['Sleeps forever', `${red} of 81`],
          ['Here', ok ? 'wakes up' : 'sleeps forever'],
        ]}
      />
      <Say>
        {care === 'call' ? (
          <>
            A call leaves nothing behind. If Bo calls before Ivo is asleep, it’s gone, and that’s more
            than half of all squares.
          </>
        ) : care === 'board' ? (
          <>
            Much better: Bo also writes “ready” on the board. But there’s still a red line. That’s the
            minute between reading and falling asleep.
          </>
        ) : (
          <b>
            No red squares left. While Ivo reads and lies down, nobody can call, because Bo would need
            the crown for that.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Three lanterns for five puppets
export function LanternsSim({ set: _ }: { set: Sims['lanterns'] }) {
  const [b, put] = useState(m.bowl()),
    [bounded, count] = useState(false),
    [most, note] = useState(0)
  const go = (n: m.Bowl) => {
    put(n)
    note(Math.max(most, n.on.length))
  }
  return (
    <>
      <Goal now={{ most, bounded: +bounded, refused: b.refused }} />
      <Stage
        h={168}
        label={`${plural(b.left, 'lantern')} in the bowl, ${b.on.length} on stage, ${b.line.length} in line.`}
      >
        <rect
          x={150}
          y={8}
          width={242}
          height={104}
          rx={10}
          fill="#1d2440"
          stroke="#15171b"
          strokeWidth={2.8}
        />
        {b.on.map((i, k) => {
          const x = 180 + k * 46
          return (
            <g key={i}>
              <circle cx={x} cy={62} r={30} fill="#ffcf4a" opacity={0.28} />
              <circle
                cx={x}
                cy={72}
                r={19}
                fill={shade(m.crowd[i])}
                stroke="#15171b"
                strokeWidth={2.4}
              />
              <text
                x={x}
                y={77}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                style={{ fill: '#15171b' }}
              >
                {m.crowd[i]}
              </text>
              <path d={`M${x - 7} 36h14l3 12h-20z`} fill="#ffcf4a" stroke="#15171b" strokeWidth={2} />
            </g>
          )
        })}
        <path
          d="M22 58H126C124 100 96 108 74 108S24 100 22 58Z"
          fill="#8fe3ee"
          stroke="#15171b"
          strokeWidth={2.8}
        />
        {range(Math.min(6, b.left)).map((k) => (
          <path
            key={k}
            d={`M${34 + (k % 4) * 23} ${k > 3 ? 18 : 40}h14l3 12h-20z`}
            fill="#ffcf4a"
            stroke="#15171b"
            strokeWidth={2}
          />
        ))}
        <text
          x={74}
          y={88}
          textAnchor="middle"
          fontSize={18}
          fontWeight={800}
          style={{ fill: '#15171b' }}
        >
          {b.left}
        </text>
        <text x={22} y={146} fontSize={13} fontWeight={700}>
          In line:
        </text>
        {b.line.map((i, k) => (
          <g key={i}>
            <circle
              cx={98 + k * 44}
              cy={142}
              r={17}
              fill={shade(m.crowd[i])}
              stroke="#15171b"
              strokeWidth={2.2}
            />
            <text
              x={98 + k * 44}
              y={147}
              textAnchor="middle"
              fontSize={11.5}
              fontWeight={700}
              style={{ fill: '#15171b' }}
            >
              {m.crowd[i]}
            </text>
          </g>
        ))}
      </Stage>
      <Movers
        go={(i) => go(b.on.includes(i) ? m.back(b, i) : m.take(b, i))}
        list={m.crowd.map((name, i) => ({
          name,
          next: b.on.includes(i)
            ? 'Put the lantern back'
            : b.line.includes(i)
              ? 'Waits'
              : 'Ask for a lantern',
          off: b.line.includes(i),
        }))}
      />
      <Row>
        <Do run={() => go(m.extra(b, bounded))}>Put in a lantern that nobody took</Do>
        <Toggle on={bounded} set={(v) => (count(v), put(m.bowl()))}>
          Bo counts along
        </Toggle>
      </Row>
      <Say>
        {b.refused ? (
          <b>
            “We only have three. Where does that one come from?” The bowl notices, and the mistake shows
            up where it’s made.
          </b>
        ) : b.on.length > 3 ? (
          <>
            <b>{b.on.length} on stage, although there should be three.</b> A bowl doesn’t know who took
            what. Everyone can put one in, and it only counts.
          </>
        ) : b.line.length ? (
          <>
            The bowl is empty, so {b.line.length === 1 ? 'one person waits' : 'they wait in line'}. As
            soon as somebody puts a lantern back, the next one goes on stage.
          </>
        ) : (
          <>Take a lantern, go on stage, put it back. Nobody has to know how many are already there.</>
        )}
      </Say>
    </>
  )
}

// ——— The shelf between two rooms
const spreads = [0, 25, 50, 75, 100]
export function BetweenroomsSim({ set: _ }: { set: Sims['betweenrooms'] }) {
  const [at, set] = useState(0),
    [spread, vary] = useState(4)
  const size = m.sizes[at],
    s = spreads[spread],
    all = useMemo(() => m.sizes.map((z) => m.pace(z, s)), [s]),
    r = useMemo(() => m.rooms(size, s), [size, s]),
    [now, tick] = useState(20),
    on = r.film[now]
  return (
    <>
      <Goal now={{ size, pace: all[at], spread: s }} />
      <Stage h={104} label={`A shelf with ${plural(size, 'place')}, ${on} of them taken.`}>
        <rect
          x={6}
          y={18}
          width={74}
          height={62}
          rx={9}
          fill="#9fc3ff"
          stroke="#15171b"
          strokeWidth={2.6}
        />
        <text
          x={43}
          y={54}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          style={{ fill: '#15171b' }}
        >
          Workshop
        </text>
        <rect
          x={320}
          y={18}
          width={74}
          height={62}
          rx={9}
          fill="#7fe5b4"
          stroke="#15171b"
          strokeWidth={2.6}
        />
        <text
          x={357}
          y={54}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          style={{ fill: '#15171b' }}
        >
          Stage
        </text>
        <path d="M84 49H96M304 49H316" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
        {range(size).map((k) => {
          const w = Math.min(34, 200 / size - 2)
          return (
            <rect
              key={k}
              x={200 + (k - size / 2) * (w + 2)}
              y={32}
              width={w}
              height={34}
              rx={4}
              fill={size - k <= on ? '#ffcf4a' : 'none'}
              stroke={size - k <= on ? '#15171b' : 'var(--soft)'}
              strokeWidth={2.2}
            />
          )
        })}
        <text x={200} y={92} textAnchor="middle" fontSize={12.5}>
          {on} of {size} after {100 + now} minutes
        </text>
      </Stage>
      <Slide label="Look at minute" value={now} max={59} set={tick} show={String(100 + now)} />
      <Slide
        label="Places on the shelf"
        value={at}
        max={m.sizes.length - 1}
        set={set}
        show={String(size)}
      />
      <Slide
        label="How much the times vary"
        value={spread}
        max={4}
        set={vary}
        show={['not at all', 'a little', 'some', 'a lot', 'wildly'][spread]}
      />
      <Part name="Puppets per evening, compared with an endless shelf">
        <Bars
          label="Pace for each size of the shelf"
          rows={m.sizes.map((z, i) => ({
            name: plural(z, 'place'),
            part: all[i] / 100,
            say: all[i] + '%',
            hue: i === at ? 'warm' : 'dim',
          }))}
        />
      </Part>
      <Say>
        {s === 0 ? (
          <>
            If every puppet takes exactly two minutes, one place is enough. Sadly, nothing in life takes
            exactly two minutes.
          </>
        ) : all[at] >= 95 && size <= 8 ? (
          <b>
            That’s nearly as good as an endless shelf. More places would hardly help, and the puppets
            would only lie around longer.
          </b>
        ) : size === 20 ? (
          <>
            It can’t get much better. But now, a puppet may lie on the shelf for a long time before
            anybody plays with it.
          </>
        ) : (
          <>
            If something takes longer in one room, the other room soon has to wait too. The stage stands
            idle for {r.idle.toFixed(1)} minutes per puppet.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Nobody starts before everyone is here
export function CurtainSim({ set: _ }: { set: Sims['curtain'] }) {
  const [who, give] = useState(m.chores.map((c) => c.who))
  const a = m.act(who),
    last = a.rows.filter((r) => !r.bars.some((b) => b.kind === 'wait')).map((r) => r.name)
  return (
    <>
      <Goal now={{ open: a.open }} />
      <Shifts
        label={`The curtain opens after ${a.open} minutes.`}
        rows={a.rows}
        unit="min"
        end={Math.max(24, a.open + 3)}
        mark={{ at: a.open, say: 'Curtain' }}
      />
      <div
        className="ct-chores"
        role="group"
        aria-label="Seven jobs. Tap one to hand it to the next person."
      >
        {m.chores.map((c, i) => (
          <button
            key={c.name}
            style={{ background: shade(['Ivo', 'Mara', 'Pim'][who[i]]) }}
            aria-label={`${c.name}, ${c.minutes} minutes: hand on`}
            onClick={() => give(who.map((w, k) => (k === i ? (w + 1) % 3 : w)))}
          >
            <b>{c.name}</b>
            <small>{c.minutes} min</small>
          </button>
        ))}
      </div>
      <Stats
        items={[
          ['The curtain opens after', a.open + ' min'],
          ['Everyone together waits', a.waits + ' min'],
        ]}
      />
      <Say>
        {a.open === 10 ? (
          <b>
            30 minutes of work for three people: earlier than after 10 minutes isn’t possible. Nobody
            waits for anybody.
          </b>
        ) : (
          <>
            {last.join(' and ')} {last.length > 1 ? 'are' : 'is'} the last to finish, and everybody else
            waits. It doesn’t help at all to make one of the others quicker.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: change the scenery in the dark
export function ScenechangeSim({ set: _ }: { set: Sims['scenechange'] }) {
  const [on, turn] = useState(m.signals.map(() => false))
  const c = m.change(on),
    s = useMemo(() => m.season(on), [on]),
    cues = on.filter(Boolean).length
  return (
    <>
      <Goal now={{ crashed: s.crashed, late: s.late, cues }} />
      <Shifts
        label={
          c.stuck ? 'Everybody waits for everybody.' : `The new scene is ready after ${c.time} seconds.`
        }
        rows={c.rows}
        unit="s"
        end={40}
        mark={{ at: 30, say: 'Lights on' }}
      />
      <Part name="Which cues do you give?">
        <div className="ct-cues">
          {m.signals.map((x, i) => (
            <Toggle key={x.say} on={on[i]} set={(v) => turn(on.map((o, k) => (k === i ? v : o)))}>
              {x.say}
            </Toggle>
          ))}
        </div>
      </Part>
      <Part name="100 evenings on which everything takes a little more or less time">
        <Bars
          label="How the evenings go"
          rows={[
            {
              name: 'Went well',
              part: (100 - Math.max(s.crashed, s.late)) / 100,
              say: String(100 - Math.max(s.crashed, s.late)),
              hue: 'good',
            },
            { name: 'Crashed', part: s.crashed / 100, say: String(s.crashed), hue: 'bad' },
            { name: 'Too late', part: s.late / 100, say: String(s.late), hue: 'warm' },
          ]}
        />
      </Part>
      <Say>
        {c.stuck ? (
          <>
            <b>Nothing moves.</b> The king waits for the throne, the throne for the castle, the castle
            for the forest, and the forest for the king.
          </>
        ) : c.crashes.length ? (
          <>{c.crashes[0]} Who should have waited for whom?</>
        ) : s.crashed ? (
          <>
            <b>Fine today, but only by luck.</b> On {s.crashed} of 100 evenings, somebody is a bit
            slower, and it crashes. If something has to wait, say so.
          </>
        ) : s.late ? (
          <>Nothing crashes, but you have cues that nobody needs, and they cost time.</>
        ) : cues > 4 ? (
          <>It works, but at least one cue is there for nothing. Which one does nobody need?</>
        ) : (
          <b>Four cues, 100 good evenings. Everybody waits for what they need, and for nothing else.</b>
        )}
      </Say>
    </>
  )
}
