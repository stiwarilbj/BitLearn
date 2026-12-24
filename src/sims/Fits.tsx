import { useMemo, useState } from 'react'
import { Wrench } from 'lucide-react'
import {
  both,
  clash,
  exams,
  fill,
  lettersOf,
  maps,
  mend,
  neighbors,
  plain,
  row,
  shared,
  trouble,
  type News,
} from './fits'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  paint,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import type { Sims } from './model'
import './ai.css'

const news: [News, string, string][] = [
  ['none', 'Just try', 'It only checks the neighbors that already have a color.'],
  ['next', 'Tell the neighbors', 'Every new color is crossed out at the regions next to it.'],
  ['chain', 'Pass it on', 'When a region has just one color left, its neighbors hear about that, too.'],
]
const tints = ['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4']
const names = ['yellow', 'blue', 'red', 'green']
export function Regions({ set }: { set: Sims['regions'] }) {
  const [which, open] = useState(set.map ?? 0),
    [colors, allow] = useState(set.colors ?? 3),
    [way, tell] = useState<News>(set.news ?? 'none'),
    [few, sort] = useState(set.few ?? false),
    [hand, take] = useState(set.hand ?? false),
    [at, move] = useState(0)
  const map = maps[which],
    letters = useMemo(() => lettersOf(map), [map]),
    near = useMemo(() => neighbors(map), [map])
  const [mine, put] = useState<number[]>(() => letters.map(() => -1))
  const run = useMemo(
    () => fill(plain(colors, letters.length), near, way, few),
    [colors, letters, near, way, few],
  )
  const total = run.moves.length,
    done = at >= total,
    now = run.moves[at - 1]
  const shown = hand ? mine : (now?.paint.color ?? letters.map(() => -1))
  const left =
    !hand && way !== 'none' ? (now?.paint.left ?? plain(colors, letters.length).left) : undefined
  const bad = clash(shown, near),
    ready = shown.every((c) => c >= 0) && !bad
  const so = run.moves.slice(0, at)
  const [on, turn] = useClock(
    () => {
      if (done) return false
      move(Math.min(total, at + Math.ceil(total / 100)))
    },
    // A whole search takes six seconds at most, however many steps it has.
    Math.min(320, Math.max(60, 6000 / total)),
  )
  const again = () => (move(0), turn(false))
  const W = map[0].length,
    side = 400 / W
  const middle = letters.map((l) => {
    const spots = map.flatMap((r, y) => [...r].flatMap((c, x) => (c === l ? [[x, y]] : [])))
    const [mx, my] = [0, 1].map((k) => spots.reduce((s, p) => s + p[k], 0) / spots.length)
    const best = spots.reduce((a, b) =>
      Math.hypot(b[0] - mx, b[1] - my) < Math.hypot(a[0] - mx, a[1] - my) ? b : a,
    )
    return [(best[0] + 0.5) * side, (best[1] + 0.5) * side]
  })
  return (
    <>
      <Goal
        now={{
          colored: shown.filter((c) => c >= 0).length,
          clashes: bad,
          tries: done ? run.tries : NaN,
          backs: done ? run.backs : NaN,
          colors,
          done: +(ready && (hand || done)),
          impossible: +(!hand && done && !run.done),
        }}
      />
      <Stage h={side * map.length} live={hand} label={`A map with ${letters.length} regions.`}>
        {letters.map((l, i) => {
          const c = shown[i],
            here = !hand && now?.at === i
          const area = (
            <>
              {map.flatMap((r, y) =>
                [...r].map(
                  (k, x) =>
                    k === l && (
                      <rect
                        key={x + ',' + y}
                        x={x * side - 0.4}
                        y={y * side - 0.4}
                        width={side + 0.8}
                        height={side + 0.8}
                        fill={here && !now.ok ? '#e4572e' : c < 0 ? 'var(--shade)' : tints[c]}
                      />
                    ),
                ),
              )}
            </>
          )
          return hand ? (
            <Hit
              key={l}
              label={`Region ${l}: ${c < 0 ? 'no color' : names[c]}`}
              run={() => put(mine.map((m, k) => (k === i ? ((m + 2) % (colors + 1)) - 1 : m)))}
            >
              {area}
            </Hit>
          ) : (
            <g key={l}>{area}</g>
          )
        })}
        {map.flatMap((r, y) =>
          [...r].flatMap((c, x) => [
            r[x + 1] && r[x + 1] !== c && (
              <path
                key={`v${x},${y}`}
                d={`M${(x + 1) * side} ${y * side}v${side}`}
                className="as-border"
              />
            ),
            map[y + 1] && map[y + 1][x] !== c && (
              <path
                key={`h${x},${y}`}
                d={`M${x * side} ${(y + 1) * side}h${side}`}
                className="as-border"
              />
            ),
          ]),
        )}
        <rect width={400} height={side * map.length} rx={4} className="as-border" fill="none" />
        {letters.map((l, i) => (
          <g key={l} transform={`translate(${middle[i][0]} ${middle[i][1]})`} pointerEvents="none">
            <text y={left ? 0 : 5} textAnchor="middle" className={shown[i] >= 0 ? 'on' : undefined}>
              {l}
            </text>
            {left &&
              shown[i] < 0 &&
              left[i].map((c, k) => (
                <circle
                  key={c}
                  cx={(k - (left[i].length - 1) / 2) * 11}
                  cy={10}
                  r={4.5}
                  fill={tints[c]}
                  className="as-edge thin"
                />
              ))}
          </g>
        ))}
      </Stage>
      <Say>
        {hand
          ? ready
            ? `Every region has a color, and no two neighbors look the same.`
            : bad
              ? `${plural(bad, 'border')} with the same color on both sides.`
              : 'Tap a region to give it the next color.'
          : done
            ? run.done
              ? `Done after ${plural(run.tries, 'try', 'tries')}. It had to go back ${plural(run.backs, 'time')}.`
              : `Impossible with ${colors} colors. It took ${plural(run.tries, 'try', 'tries')} to be sure.`
            : now
              ? now.back
                ? `Dead end. It goes back to ${letters[now.at]} and takes the ${names[now.tried]} away.`
                : now.ok
                  ? `${letters[now.at]} becomes ${names[now.tried]}.`
                  : `${letters[now.at]} can’t be ${names[now.tried]}.`
              : news.find((x) => x[0] === way)![2]}
      </Say>
      {hand ? (
        <Row>
          <Reset off={mine.every((m) => m < 0)} run={() => put(letters.map(() => -1))} />
        </Row>
      ) : (
        <>
          <Transport
            on={on}
            turn={turn}
            step={() => move(at + 1)}
            reset={again}
            done={done}
            fresh={!at}
            play="Search"
          />
          <Stats
            items={[
              ['Tries', so.filter((m) => !m.back).length],
              ['Steps back', so.filter((m) => m.back).length],
              ['Colored', shown.filter((c) => c >= 0).length + ' of ' + letters.length],
            ]}
          />
        </>
      )}
      <Options
        set={set}
        items={[
          [
            'news',
            !hand && (
              <Pick
                label="After each color"
                options={news.map((x) => [x[0], x[1]] as const)}
                value={way}
                set={(w) => (tell(w), again())}
              />
            ),
          ],
          [
            'few',
            !hand && (
              <Row>
                <Toggle on={few} set={(f) => (sort(f), again())}>
                  Fewest options first
                </Toggle>
              </Row>
            ),
          ],
          [
            'colors',
            <Row>
              <Count
                label="Colors"
                value={colors}
                min={2}
                max={4}
                set={(c) => (allow(c), again(), put(letters.map(() => -1)))}
              />
            </Row>,
          ],
          [
            'hand',
            <Row>
              <Toggle on={hand} set={(h) => (take(h), again())}>
                Let me color it
              </Toggle>
            </Row>,
          ],
          [
            'map',
            <Pick
              label="Map"
              options={[
                [0, 'Eleven regions'],
                [1, 'Nine regions'],
              ]}
              value={which}
              set={(m) => (open(m), again(), put(lettersOf(maps[m]).map(() => -1)))}
            />,
          ],
        ]}
      />
    </>
  )
}

export function Exams({ set }: { set: Sims['exams'] }) {
  const [slots, allow] = useState(set.slots ?? 4),
    [rest, care] = useState(set.wish ?? false)
  const begin = () => ({ slot: exams.map((_, i) => (set.spread ? i % slots : 0)), seed: 3, moved: -1 })
  const [s, put] = useState(begin),
    [moves, count] = useState(0)
  const bad = both(s.slot),
    tight = row(s.slot)
  const [on, turn] = useClock(() => {
    if (!bad || moves >= 300) return false
    put(mend(s.slot, slots, s.seed))
    count(moves + 1)
  }, 420)
  const again = (n = slots) => {
    put({ ...begin(), slot: exams.map((_, i) => (set.spread ? i % n : 0)) })
    count(0)
    turn(false)
  }
  const wide = 400 / slots,
    lists = range(slots).map((k) => s.slot.flatMap((v, i) => (v === k ? [i] : [])))
  const high = 40 + 9 * 27
  const spot = (i: number) =>
    [s.slot[i] * wide + wide / 2, 46 + lists[s.slot[i]].indexOf(i) * 27] as const
  return (
    <>
      <Goal now={{ clashes: bad, slots, moves, wishes: tight, free: +(bad === 0) }} />
      <Stage h={high} live label={`${exams.length} exams in ${slots} time slots.`}>
        {range(slots).map((k) => (
          <g key={k}>
            <rect x={k * wide + 3} y={0} width={wide - 6} height={high - 2} rx={9} fill="var(--shade)" />
            <text x={(k + 0.5) * wide} y={19} textAnchor="middle" className="small">
              {['9:00', '11:00', '13:00', '15:00', '17:00'][k]}
            </text>
          </g>
        ))}
        {exams.map((name, i) => {
          const [x, y] = spot(i),
            hurt = trouble(s.slot, i)
          return (
            <Hit
              key={name}
              label={`${name} at slot ${s.slot[i] + 1}${hurt ? `, ${hurt} students have a clash` : ''}. Choose it to move it on.`}
              run={() => {
                put({ ...s, moved: i, slot: s.slot.map((v, k) => (k === i ? (v + 1) % slots : v)) })
                count(moves + 1)
              }}
            >
              <g className="as-chip" style={{ transform: `translate(${x}px, ${y}px)` }}>
                <rect
                  x={-wide / 2 + 7}
                  y={-12}
                  width={wide - 14}
                  height={24}
                  rx={7}
                  className={'sim-dot' + (s.moved === i ? ' as-new' : '')}
                  fill={hurt ? '#ffa593' : paint(i % 3 === 0 ? 2 : 2)}
                />
                <text y={4} textAnchor="middle" className="on small">
                  {name}
                  {hurt && slots < 5 ? ` ${hurt}` : ''}
                </text>
              </g>
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {bad
          ? `${plural(bad, 'student')} would have two exams at the same time.`
          : rest
            ? tight
              ? `No clashes. But ${plural(tight, 'student')} would have two exams in a row.`
              : 'No clashes, and nobody has two exams in a row.'
            : 'No clashes. Everyone can take all of their exams.'}
      </Say>
      <Row>
        <Do main off={!bad || on} run={() => (put(mend(s.slot, slots, s.seed)), count(moves + 1))}>
          <Wrench />
          Move the worst one
        </Do>
        <Do off={!bad && !on} run={() => turn(!on)}>
          {on ? 'Pause' : 'Keep going'}
        </Do>
        <Reset off={!moves} run={() => again()} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'slots',
            <Row>
              <Count
                label="Time slots"
                value={slots}
                min={2}
                max={5}
                set={(n) => (allow(n), again(n))}
              />
            </Row>,
          ],
          [
            'wish',
            <Row>
              <Toggle on={rest} set={care}>
                Count two in a row
              </Toggle>
            </Row>,
          ],
        ]}
      />
      <Stats
        items={[
          ['Moves', moves],
          ['Clashes', bad],
          ...(rest ? [['Two in a row', tight] as const] : []),
          ['Pairs with shared students', shared.length],
        ]}
      />
    </>
  )
}
