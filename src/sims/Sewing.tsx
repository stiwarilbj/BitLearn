import { useState } from 'react'
import {
  ArrowRight,
  Bug,
  Check,
  ListChecks,
  Moon,
  Repeat,
  Scissors,
  Search,
  Shuffle,
  Waypoints,
  X,
} from 'lucide-react'
import { Do, Goal, listed, Pick, plural, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Beads, Facts, Scripts } from './Cast'
import { Plot } from './Rig'
import { Puppet, shade, Shifts } from '../read/Strings'
import type { Sims } from './model'
import * as m from './sewing'

const hours = (mins: number) => `${+(mins / 60).toFixed(1)} h`

// ——— Thirty costumes by Friday
export function CostumesSim({ set: _ }: { set: Sims['costumes'] }) {
  const [people, hire] = useState(4),
    [pairs, buy] = useState(1),
    [stencil, draw] = useState(false)
  const cut = stencil ? 5 : 10,
    r = m.sew(people, cut, pairs),
    limit = (m.costumes * cut) / pairs
  return (
    <>
      <Goal now={{ hours: r.time / 60, people }} />
      <Slide label="People who sew" value={people} min={1} max={30} set={hire} />
      <Pick
        label="Good pairs of scissors"
        value={pairs}
        set={buy}
        options={[
          [1, 'One'],
          [2, 'Two'],
          [3, 'Three'],
        ]}
      />
      <Toggle on={stencil} set={draw}>
        Cut with a stencil: 5 minutes instead of 10
      </Toggle>
      <Plot
        label={`How many times as quick as one person, for 1 to 30 people. With ${people}, it’s ${r.speedup} times.`}
        rows={[
          {
            name: 'if nobody had to wait',
            at: Array.from({ length: 30 }, (_, i) => i + 1),
            hue: 'dim',
            dash: true,
          },
          { name: 'times as quick', at: m.curve(cut, pairs), hue: 'cool', fill: true },
        ]}
        now={(people - 1) / 29}
        top={24}
        from="1 person"
        to="30 people"
        h={150}
      />
      <Shifts
        small
        label={`The first ${Math.min(people, 6)} of ${people}. Red is cutting, dashed is waiting for the scissors.`}
        rows={r.tracks.slice(0, 6).map((t) => ({ ...t, name: t.name, tone: '#9fc3ff' }))}
        end={Math.max(r.time, 60)}
        unit="min"
      />
      <Stats
        items={[
          ['30 costumes take', hours(r.time)],
          ['Times as quick', r.speedup],
          ['Waiting for scissors', hours(r.waits)],
        ]}
      />
      <Say>
        {r.time <= limit + 80 && people > 4 ? (
          <>
            All the cutting alone takes {hours(limit)}. No matter how many people you add, it can’t get
            any quicker than that. You need something else than more people.
          </>
        ) : r.waits > 120 ? (
          <>
            They spend {hours(r.waits)} looking at somebody else’s hands. The scissors are what everybody
            waits for.
          </>
        ) : (
          <>
            Nobody waits for long.{' '}
            {people === 1 ? 'But one person needs 30 hours.' : 'More people still help.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— The longest string decides
export function WorkspanSim({ set: _ }: { set: Sims['workspan'] }) {
  const [people, hire] = useState(3),
    [split, cut] = useState<string[]>([])
  const r = m.dress(split, people),
    best = Math.max(r.span, 30 + (r.work - 30) / people)
  return (
    <>
      <Goal now={{ time: r.time, people, cuts: split.length }} />
      <Slide label="People" value={people} min={1} max={6} set={hire} />
      <div className="ct-chain">
        {m.jobs.map((j) => {
          const on = split.includes(j.key),
            hot = r.chain.some((c) => c.startsWith(j.key))
          const body = (
            <>
              <b>{j.key}</b>
              <small>{on ? `2 × ${j.mins / 2} min` : `${j.mins} min`}</small>
            </>
          )
          return j.split ? (
            <button
              key={j.key}
              className={hot ? 'hot' : ''}
              aria-pressed={on}
              aria-label={`${j.key}, ${on ? 'in two halves' : 'in one piece'}`}
              onClick={() => cut(on ? split.filter((k) => k !== j.key) : [...split, j.key])}
            >
              <Scissors aria-hidden />
              {body}
            </button>
          ) : (
            <div key={j.key} className={(hot ? 'hot ' : '') + (j.after.length ? 'last' : 'first')}>
              {body}
            </div>
          )
        })}
      </div>
      <Shifts
        label={`Ready after ${r.time} minutes.`}
        rows={r.tracks}
        end={190}
        unit="min"
        mark={{ at: r.time, say: `Ready: ${r.time}` }}
      />
      <Stats
        items={[
          ['All work together', r.work + ' min'],
          ['Longest string', r.span + ' min'],
          ['Ready after', r.time + ' min'],
        ]}
      />
      <Say>
        {r.time === r.span ? (
          <>
            As quick as the longest string:{' '}
            {listed(
              r.chain.map((c) => c.toLowerCase()),
              'then',
            )}
            . More people won’t help now. Only cutting something on this string will.
          </>
        ) : r.time <= best ? (
          <b>
            Everybody has something to do all the time. With {plural(people, 'person', 'people')}, no
            plan in the world is quicker.
          </b>
        ) : split.length > 2 && people < 5 ? (
          <>
            More cuts don’t always help. With {split.length}, the pieces fit together worse, and somebody
            has nothing to do in the end.
          </>
        ) : (
          <>
            Only one person can measure and dress. If the rest were shared perfectly, {people} people
            would need {Math.round(best)} minutes. Red is the longest string.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Help your neighbor
const ways: [m.Way, string][] = [
  ['own', 'Everyone their own pile'],
  ['shared', 'One pile for all'],
  ['top', 'Help others, take from the top'],
  ['bottom', 'Help others, take from the bottom'],
]
const four = ['Ivo', 'Mara', 'Pim', 'Bo']
export function StealingSim({ set: _ }: { set: Sims['stealing'] }) {
  const [way, go] = useState<m.Way>('own'),
    [at, look] = useState(0)
  const r = m.share(way),
    now = r.film[Math.min(at, r.film.length - 1)],
    height = (n: number) => 5 + Math.sqrt(n) * 7
  const words = { sew: 'sews', fetch: 'fetches', wait: 'waits', idle: 'has nothing' }
  return (
    <>
      <Goal now={{ time: r.time, fetched: r.fetched }} />
      <Pick
        label="Who takes work from where?"
        value={way}
        set={(v) => {
          go(v)
          look(0)
        }}
        options={ways}
      />
      <Stage
        h={196}
        label={`Minute ${at + 1}. ${four.map((n, p) => `${n} ${words[now.doing[p]]} and has ${now.piles[p].reduce((a, b) => a + b, 0)} minutes of work on the pile.`).join(' ')}`}
      >
        {four.map((name, p) => {
          let y = 158
          const x = 14 + p * 97
          return (
            <g key={name}>
              {now.piles[p].map((n, i) => {
                const h = height(n)
                y -= h + 2
                return y < 4 ? null : (
                  <g key={i}>
                    <rect
                      x={x}
                      y={y}
                      width={82}
                      height={h}
                      rx={4}
                      fill={shade(name)}
                      stroke="#15171b"
                      strokeWidth={1.8}
                    />
                    {h > 13 && (
                      <text
                        x={x + 41}
                        y={y + h / 2 + 4.5}
                        textAnchor="middle"
                        fontSize={12}
                        fontWeight={700}
                        style={{ fill: '#15171b' }}
                      >
                        {n}
                      </text>
                    )}
                  </g>
                )
              })}
              <path d={`M${x - 4} 158h90`} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
              <text
                x={x + 41}
                y={176}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                style={{ fill: 'var(--ink)' }}
              >
                {way === 'shared' && !p ? 'All, ' + name : name}
              </text>
              <text
                x={x + 41}
                y={191}
                textAnchor="middle"
                fontSize={11.5}
                style={{ fill: now.doing[p] === 'sew' ? 'var(--soft)' : '#e2583c' }}
              >
                {words[now.doing[p]]}
              </text>
            </g>
          )
        })}
      </Stage>
      <Slide
        label="Look at minute"
        value={at}
        max={r.time - 1}
        set={look}
        show={`${at + 1} of ${r.time}`}
      />
      <Stats
        items={[
          ['Done after', r.time + ' min'],
          ['Fetched from a pile', r.fetched],
          ['Minutes with nothing to do', r.waited],
        ]}
      />
      <Say>
        {way === 'own' ? (
          <>
            Ivo has 64 minutes of work, and the others have 8. After 8 minutes, three people sit there
            and watch.
          </>
        ) : way === 'shared' ? (
          <>
            Nobody can run out of work. But only one of them can reach into the pile at a time, so they
            queue up there.
          </>
        ) : way === 'top' ? (
          <>
            Much better. But what’s on top are the small pieces that Ivo has just cut. They’re used up at
            once, and then you have to ask again.
          </>
        ) : (
          <b>
            At the bottom are the big, old pieces. Whoever takes one has something to do for a long time.
            And Ivo, who works at the top, is hardly disturbed.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Add it up like a tournament
const operations: [m.Op, string][] = [
  ['plus', 'Add'],
  ['most', 'The larger one'],
  ['minus', 'Subtract'],
  ['mean', 'Average'],
  ['join', 'Join letters'],
]
export function TournamentSim({ set: _ }: { set: Sims['tournament'] }) {
  const [op, use] = useState<m.Op>('plus'),
    [size, hire] = useState(0),
    [odd, note] = useState(0),
    [quick, rush] = useState(0)
  const people = [1, 2, 4, 8][size],
    r = m.tournament(op, people)
  const seen = (o: m.Op, p: number) => {
    const t = m.tournament(o, p)
    if (!t.same) note(1)
    if (t.time <= 4 && t.same) rush(1)
  }
  return (
    <>
      <Goal now={{ odd, quick }} />
      <Pick
        label="What happens when two meet?"
        value={op}
        set={(v) => {
          use(v)
          seen(v, people)
        }}
        options={operations}
      />
      <Slide
        label="People"
        value={size}
        max={3}
        set={(v) => {
          hire(v)
          seen(op, [1, 2, 4, 8][v])
        }}
        show={String(people)}
      />
      <Stage
        h={196}
        w={420}
        label={`A tournament with ${r.rounds.length - 1} rounds. The result is ${r.result}.`}
      >
        {r.rounds.map((line, k) =>
          line.map((x, i) => {
            const wide = 420 / line.length,
              cx = wide * (i + 0.5),
              y = 14 + k * 42
            return (
              <g key={k + '-' + i}>
                {k > 0 &&
                  [2 * i, 2 * i + 1].map((j) => (
                    <path
                      key={j}
                      d={`M${(420 / r.rounds[k - 1].length) * (j + 0.5)} ${y - 31}V${y - 20}H${cx}V${y - 11}`}
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth={1.6}
                      opacity={0.5}
                    />
                  ))}
                <rect
                  x={cx - Math.min(wide / 2 - 1.5, Math.max(12, String(x).length * 4.1 + 6))}
                  y={y - 11}
                  width={2 * Math.min(wide / 2 - 1.5, Math.max(12, String(x).length * 4.1 + 6))}
                  height={22}
                  rx={6}
                  fill={
                    k === r.rounds.length - 1
                      ? r.same
                        ? '#7fe5b4'
                        : '#ffa593'
                      : k
                        ? '#9fc3ff'
                        : '#fff4d1'
                  }
                  stroke="#15171b"
                  strokeWidth={1.6}
                />
                <text
                  x={cx}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize={k ? 11.5 : 11}
                  fontWeight={700}
                  style={{ fill: '#15171b' }}
                >
                  {x}
                </text>
              </g>
            )
          }),
        )}
      </Stage>
      <Stats
        items={[
          ['Tournament', r.result],
          ['One after the other', m.row(op)],
          ['Minutes', `${r.time}, not ${r.alone}`],
        ]}
      />
      <Say>
        {!r.same ? (
          <b>
            Two different results.{' '}
            {op === 'minus'
              ? '(9 − 4) − 3 isn’t 9 − (4 − 3)'
              : 'The average of two averages isn’t the average of all'}
            , so you can’t just put pieces of it together in any order.
          </b>
        ) : r.time <= 4 ? (
          <b>
            15 games in 4 rounds. With twice as many numbers, it would only be one more round, as long as
            there are enough people.
          </b>
        ) : people === 1 ? (
          <>One person needs 15 minutes, no matter in which order. Give them some help.</>
        ) : (
          <>
            In the first round, there are 8 games for {people} people. In the last one, there’s only one,
            and the others watch.
          </>
        )}
      </Say>
    </>
  )
}

// ——— How many hands do we need?
const waits: [number, string][] = [
  [0, 'Paint a picture'],
  [10, 'Read a file'],
  [90, 'Ask another service'],
]
export function PoolsizeSim({ set: _ }: { set: Sims['poolsize'] }) {
  const [at, size] = useState(3),
    [wait, kind] = useState(0),
    [limit, close] = useState(false)
  const threads = m.sizes[at],
    r = m.pool(threads, 10, wait, limit && wait ? 40 : Infinity),
    all = m.sizes.map((n) => m.pool(n, 10, wait, limit && wait ? 40 : Infinity))
  return (
    <>
      <Goal now={{ wait, busy: r.busy, line: r.line, limit: +limit }} />
      <Pick
        label="What does a job do, besides 10 ms of computing?"
        value={wait}
        set={kind}
        options={waits.map(([w, n]) => [w, w ? `${n}: waits ${w} ms` : `${n}: never waits`] as const)}
      />
      <Slide label="Threads" value={at} max={m.sizes.length - 1} set={size} show={String(threads)} />
      <Toggle on={limit} set={close}>
        The other side only takes 40 at once
      </Toggle>
      <Plot
        label={`Jobs per second for 1 to 256 threads. With ${threads}, it’s ${r.rate}.`}
        rows={[{ name: 'jobs per second', at: all.map((x) => x.rate), hue: 'cool', fill: true }]}
        now={at / (m.sizes.length - 1)}
        limit={{ at: 800, say: 'all 8 cores busy' }}
        top={900}
        from="1 thread"
        to="256 threads"
        h={150}
      />
      <Stats
        items={[
          ['Jobs per second', Math.round(r.rate)],
          ['Cores busy', Math.round(r.busy) + ' %'],
          ['A job stands in line for', (r.line < 10 ? r.line : Math.round(r.line)) + ' ms'],
          ['The rule of thumb says', r.guess],
        ]}
      />
      <Say>
        {limit && wait && r.line > 20 ? (
          <>
            Your cores aren’t the problem anymore. The other side takes 40 at once, and all other threads
            stand in line there. More of them don’t change that.
          </>
        ) : r.busy < 80 ? (
          <>
            Most threads are waiting for an answer, and the cores have little to do. There’s room for
            more.
          </>
        ) : r.line > 15 ? (
          <>The cores are busy. Every additional thread only makes the line in front of them longer.</>
        ) : (
          <b>That’s about right: the cores are busy, and hardly anybody has to wait for one.</b>
        )}
      </Say>
    </>
  )
}

// ——— Looking for the one bad night
const hunts: [m.Hunt, string, typeof Moon][] = [
  ['run', 'Run it 100 times', Moon],
  ['shake', 'Shake it 100 times', Shuffle],
  ['orders', 'Try orders with few switches', ListChecks],
  ['knots', 'Look for missing knots', Waypoints],
]
type Tale = Partial<Record<m.Hunt, m.Found>>
export function BadnightSim({ set: _ }: { set: Sims['badnight'] }) {
  const [bug, pick] = useState<m.Bug>('count'),
    [all, tell] = useState<Record<m.Bug, Tale>>({ count: {}, seat: {}, keys: {} })
  const tale = all[bug],
    spent = (t: Tale) => Math.min(...Object.values(t).flatMap((f) => (f.hit ? [f.first] : [])), Infinity)
  const best = (Object.keys(m.bugs) as m.Bug[]).map((b) => spent(all[b])),
    found = best.filter((n) => n < Infinity).length,
    sum = best.reduce((a, n) => a + (n < Infinity ? n : 0), 0)
  const run = (how: m.Hunt) => {
    const was = tale[how],
      more = how === 'run' || how === 'shake'
    if (was && (!more || was.hit)) return
    tell({ ...all, [bug]: { ...tale, [how]: m.hunt(bug, how, was?.runs ?? 0) } })
  }
  return (
    <>
      <Goal now={{ found, nights: sum }} />
      <Pick
        label="Which show?"
        value={bug}
        set={pick}
        options={(Object.keys(m.bugs) as m.Bug[]).map((b) => [b, m.bugs[b].name] as const)}
      />
      <pre className="ct-code">
        <code>{m.bugs[bug].code}</code>
      </pre>
      <div className="ct-hunt">
        {hunts.map(([how, name, Icon]) => {
          const f = tale[how]
          return (
            <button
              key={how}
              className={f ? (f.hit ? 'hit' : 'miss') : ''}
              onClick={() => run(how)}
              aria-label={name}
            >
              <Icon aria-hidden />
              <b>{name}</b>
              <span>
                {!f
                  ? 'not tried yet'
                  : f.hit
                    ? `found in night ${f.first.toLocaleString('en-US')}`
                    : how === 'knots'
                      ? 'nothing to complain about'
                      : `nothing in ${f.runs.toLocaleString('en-US')} nights`}
              </span>
            </button>
          )
        })}
      </div>
      <Stats
        items={[
          ['Bugs found', `${found} of 3`],
          ['Nights, with the best tool for each', sum || '–'],
        ]}
      />
      <Say>
        {tale.knots?.hit ? (
          <>
            One single night was enough, and it didn’t even go wrong: two threads use <code>guests</code>
            , and nothing ties them together.
          </>
        ) : tale.orders?.hit && bug === 'seat' ? (
          <>
            One switch at the right moment is enough: between looking and taking. Every single use has
            its crown here, so there are no missing knots to be found.
          </>
        ) : tale.orders?.hit ? (
          <>
            One switch at the right moment is enough. That’s why it pays to try orders with few switches
            first.
          </>
        ) : tale.shake ? (
          <>
            Shaking helps, but it’s luck. In a long program, the two threads have to be at the right
            place at the same moment.
          </>
        ) : tale.run ? (
          <>On a quiet computer, hardly anybody is ever interrupted. It may take thousands of nights.</>
        ) : (
          <>
            There’s a mistake in each of the three shows. <code>work</code> stands for everything that
            happens before.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Opening night
export function OpeningnightSim({ set: _ }: { set: Sims['openingnight'] }) {
  const [rule, choose] = useState<m.Repair>({ movers: 'none', pim: false }),
    [w, go] = useState(() => m.open({ movers: 'none', pim: false })),
    [way, walk] = useState<number[]>([]),
    [bad, keep] = useState<{ way: number[]; say: string } | null>(null),
    [replayed, play] = useState<string | null>(null),
    [proof, prove] = useState<{ total: number; good: number; say: string } | null>(null)
  const now = m.look(w, rule),
    lines = m.scripts(rule),
    stop = m.stopped(w),
    end = stop ? m.verdict(w) : '',
    fine = end === m.goodNight
  const begin = (r: m.Repair) => {
    choose(r)
    go(m.open(r))
    walk([])
  }
  const after = (next: m.World, path: number[]) => {
    go(next)
    walk(path)
    if (m.stopped(next) && m.verdict(next) !== m.goodNight) keep({ way: path, say: m.verdict(next) })
  }
  const change = (r: m.Repair) => {
    begin(r)
    play(null)
    prove(null)
  }
  const short = (s: string) => (s.includes('Stuck') ? 'Everybody waits for everybody' : s)
  return (
    <>
      <Goal
        now={{
          found: +!!bad,
          replayed: +(replayed === m.goodNight),
          wrong: proof ? proof.total - proof.good : 999,
        }}
      />
      <Pick
        label="The rule for Ivo and Mara"
        value={rule.movers}
        set={(v) => change({ ...rule, movers: v })}
        options={m.rules}
      />
      <Toggle on={rule.pim} set={(v) => change({ ...rule, pim: v })}>
        Pim keeps to the rule, too
      </Toggle>
      <Stage h={92} w={420} label={`${now.left} on the left shelf, ${now.right} on the right shelf.`}>
        {[now.left, now.right].map((n, s) => (
          <g key={s} transform={`translate(${s ? 230 : 20} 0)`}>
            <path d="M0 70H170" stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
            <text
              x={85}
              y={88}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              style={{ fill: 'var(--ink)' }}
            >
              {`${s ? 'right' : 'left'} = ${n}`}
            </text>
            {Array.from({ length: Math.max(0, n) }, (_, i) => (
              <Puppet
                key={i}
                who={['king', 'fox', 'dragon', 'king'][(i + s * 2) % 4]}
                x={24 + i * 42}
                y={26}
                k={0.42}
              />
            ))}
          </g>
        ))}
      </Stage>
      <Scripts
        go={(i) => after(m.move(w, i), [...way, i])}
        list={m.cast.map((name, i) => ({
          name,
          lines: lines[i],
          at: now.at[i],
          note: now.next[i],
          off: !m.may(w, i),
        }))}
      />
      <Beads names={m.cast} way={way} />
      <Row>
        <Do
          run={() => {
            play(null)
            begin(rule)
          }}
          off={!way.length}
        >
          <Moon /> Next night
        </Do>
        <Do
          run={() => {
            const next = m.again(rule, bad!.way)
            go(next)
            walk(bad!.way)
            play(m.verdict(next))
          }}
          off={!bad}
        >
          <Repeat /> The bad night again
        </Do>
        <Do
          run={() => {
            const o = m.nights(rule),
              good = o.outcomes.find((x) => x.text === m.goodNight)
            prove({
              total: Number(o.total),
              good: Number(good?.count ?? 0),
              say: short(
                o.outcomes.find((x) => x.text !== m.goodNight)?.text.replaceAll('\n', ', ') ?? '',
              ),
            })
          }}
        >
          <Search /> Try every night
        </Do>
      </Row>
      <Facts
        list={[
          {
            name: 'The bad night',
            say: bad ? short(bad.say) : 'not found yet',
            hue: bad ? 'bad' : 'dim',
          },
          {
            name: 'The same night, new rule',
            say: replayed === null ? 'not tried yet' : short(replayed),
            hue: replayed === null ? 'dim' : replayed === m.goodNight ? 'good' : 'bad',
          },
          {
            name: 'Every possible night',
            say: proof
              ? `${proof.good.toLocaleString('en-US')} of ${proof.total.toLocaleString('en-US')} are fine`
              : 'not tried yet',
            hue: proof ? (proof.good === proof.total ? 'good' : 'bad') : 'dim',
          },
        ]}
      />
      <Say>
        {proof && proof.good === proof.total ? (
          <b>
            <Check /> Not a single night goes wrong anymore. That’s not luck, you’ve tried them all.
          </b>
        ) : proof ? (
          <>
            <Bug /> There are still {(proof.total - proof.good).toLocaleString('en-US')} bad nights. For
            example: {proof.say}.
          </>
        ) : stop && !fine ? (
          <>
            <X /> {short(end)}. There are three puppets, so the curtain can’t go up. Write this night
            down, and change the rule.
          </>
        ) : stop ? (
          <>
            <ArrowRight /> Three puppets, curtain up. But was that the rule, or luck?
          </>
        ) : (
          <>
            Ivo carries a puppet to the right, Mara one to the left, and Pim counts. There are always
            three. Can you get Pim to count something else?
          </>
        )}
      </Say>
    </>
  )
}
