import { useMemo, useState } from 'react'
import { ArrowDownWideNarrow, Sparkles } from 'lucide-react'
import {
  ahead,
  blank,
  cols,
  drop,
  line,
  open,
  put,
  rollouts,
  rows,
  weigh,
  winner,
  type Board,
  type Rated,
  type Rule,
} from './games'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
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
import type { Sims } from './model'
import './ai.css'

export function Branches({ set }: { set: Sims['branches'] }) {
  const wide = set.wide ?? 3,
    deep = set.deep ?? 2
  const [leaves, write] = useState(set.leaves),
    [second, choose] = useState<Rule>(set.second ?? 'them'),
    [cut, skip] = useState(set.cut ?? false),
    [at, move] = useState(0)
  const w = useMemo(() => weigh(leaves, wide, deep, second, cut), [leaves, wide, deep, second, cut])
  const end = w.seen.length,
    done = at >= end
  const [on, turn] = useClock(() => {
    if (done) return false
    move(at + 1)
  }, 420)
  const n = wide ** deep,
    H = deep === 2 ? 232 : 270
  const place = (path: string) => {
    const level = path.length,
      first = [...path].reduce((s, d) => s * wide + +d, 0),
      each = 400 / wide ** level
    return [each * (first + 0.5), 32 + (level * (H - 76)) / deep] as const
  }
  // A number is known once the last end below it has been looked at.
  const known = (path: string) => {
    const last = w.seen.reduce((l, s, i) => (s.startsWith(path) ? i : l), -1)
    return last >= 0 && last < at
  }
  const paths = range(deep + 1).flatMap((level) =>
    range(wide ** level).map((i) => (level ? i.toString(wide).padStart(level, '0') : '')),
  )
  const gone = (path: string) =>
    done && w.cuts.some((c) => path.startsWith(c))
      ? true
      : w.cuts.some((c) => path.startsWith(c) && known(c.slice(0, -1)))
  const names = {
    you: 'You pick the highest',
    them: 'They pick the lowest',
    chance: 'Chance: the average',
  }
  const sort = () => {
    // The most promising moves first, on every level
    const go = (path: string): string[] => {
      if (path.length === deep) return [path]
      const kids = range(wide).map((k) => path + k)
      const mine = path.length % 2 === 0
      const full = weigh(leaves, wide, deep, second, false).values
      kids.sort((a, b) => (mine ? full[b] - full[a] : full[a] - full[b]))
      return kids.flatMap(go)
    }
    write(go('').map((p) => leaves[[...p].reduce((s, d) => s * wide + +d, 0)]))
    move(0)
  }
  return (
    <>
      <Goal
        now={{
          value: done ? w.value : NaN,
          best: done ? w.best : NaN,
          seen: done ? end : NaN,
          skipped: done ? n - end : NaN,
          edited: +(leaves.join() !== set.leaves.join()),
        }}
      />
      <Stage h={H} live label="A game tree. Choose a number at the bottom to raise it by one.">
        {paths.map((p) => {
          if (!p) return null
          const [x1, y1] = place(p.slice(0, -1)),
            [x2, y2] = place(p)
          const chosen = done && !!w.values[''] !== undefined && follows(w.values, p, wide, second)
          return (
            <path
              key={p}
              d={`M${x1} ${y1 + 14}L${x2} ${y2 - 14}`}
              className={'as-twig' + (chosen ? ' best' : '') + (gone(p) ? ' cut' : '')}
            />
          )
        })}
        {paths.map((p) => {
          const [x, y] = place(p),
            level = p.length,
            end_ = level === deep
          const rule: Rule = level % 2 ? second : 'you'
          const seen = w.seen.indexOf(p)
          if (end_) {
            const i = [...p].reduce((s, d) => s * wide + +d, 0)
            return (
              <Hit
                key={p}
                at={`translate(${x} ${y})`}
                label={`End ${i + 1}: worth ${leaves[i]}. Choose it to raise it by one.`}
                run={() => (
                  write(leaves.map((l, k) => (k === i ? (l + 1) % 10 : l))),
                  move(0),
                  turn(false)
                )}
              >
                <rect
                  x={-16}
                  y={-15}
                  width={32}
                  height={30}
                  rx={7}
                  className="sim-dot"
                  fill={gone(p) ? 'var(--shade)' : seen >= 0 && seen < at ? '#9fc3ff' : 'var(--bg)'}
                  opacity={gone(p) ? 0.5 : 1}
                />
                <text
                  y={5}
                  textAnchor="middle"
                  className={!gone(p) && seen >= 0 && seen < at ? 'on' : undefined}
                  opacity={gone(p) ? 0.5 : 1}
                >
                  {leaves[i]}
                </text>
              </Hit>
            )
          }
          return (
            <g key={p} transform={`translate(${x} ${y})`} opacity={gone(p) ? 0.4 : 1}>
              {rule === 'chance' ? (
                <circle r={17} className="sim-dot" fill="#cbb5ff" />
              ) : (
                <path
                  d={rule === 'you' ? 'M0-19L21 14H-21Z' : 'M0 19L21-14H-21Z'}
                  className="sim-dot"
                  strokeLinejoin="round"
                  fill={rule === 'you' ? '#ffcf4a' : '#ffa593'}
                />
              )}
              <text y={rule === 'you' ? 10 : rule === 'them' ? 1 : 5} textAnchor="middle" className="on">
                {known(p) ? w.values[p] : '?'}
              </text>
            </g>
          )
        })}
        <text x={4} y={16} className="small">
          {names.you}
        </text>
        <text x={4} y={place('0')[1] - 24} className="small halo">
          {names[second]}
        </text>
      </Stage>
      <Say>
        {done
          ? `The best move leads to ${w.value}. It looked at ${end} of ${plural(n, 'end')}${n - end ? ` and skipped ${n - end}` : ''}.`
          : at
            ? `End ${at} of at most ${n}.`
            : 'Tap a number at the bottom to change it, and then step through the tree.'}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={() => move(at + 1)}
        reset={() => (move(0), turn(false))}
        done={done}
        fresh={!at}
      />
      <Options
        set={set}
        items={[
          [
            'cut',
            <Row>
              <Toggle on={cut} set={(c) => (skip(c), move(0))}>
                Skip what can’t matter
              </Toggle>
              <Do run={sort}>
                <ArrowDownWideNarrow />
                Best moves first
              </Do>
            </Row>,
          ],
          [
            'second',
            <Pick
              label="Who decides after you"
              options={[
                ['them', 'An opponent'],
                ['chance', 'A roll of dice'],
                ['you', 'You again'],
              ]}
              value={second}
              set={(s) => (choose(s), move(0))}
            />,
          ],
        ]}
      />
    </>
  )
}
// Is this node on the way that both sides would choose?
function follows(values: Record<string, number>, path: string, wide: number, second: Rule) {
  for (let l = 1; l <= path.length; l++) {
    const up = path.slice(0, l - 1),
      rule: Rule = (l - 1) % 2 ? second : 'you'
    if (rule === 'chance') continue
    const first = range(wide).find((k) => values[up + k] === values[up])
    if (first !== +path[l - 1]) return false
  }
  return true
}

export function FourSim({ set }: { set: Sims['four'] }) {
  const [b, play] = useState<Board>(blank),
    [mind, think] = useState(set.mind ?? 'ahead'),
    [deep, dig] = useState(set.depth ?? 2),
    [plays, often] = useState(set.plays ?? 50),
    [show, reveal] = useState(set.show ?? true),
    [help, assist] = useState(6),
    [last, note] = useState<{ looked: number; at: number } | undefined>(undefined),
    [games, tally] = useState({ won: 0, lost: 0, tries: 1 })
  const count = b.filter(Boolean).length,
    won = winner(b),
    full = !open(b).length,
    over = !!won || full
  const rate = (now: Board, me: number): Rated =>
    mind === 'ahead' ? ahead(now, me, deep) : rollouts(now, me, plays, now.filter(Boolean).length + 1)
  // What the computer would make of your moves
  const view = useMemo(
    () => (show && !over ? rate(b, 1) : undefined),
    [b, mind, deep, plays, show, over],
  )
  const drop_ = (c: number) => {
    if (over || drop(b, c) < 0) return
    let next = put(b, c, 1)
    let w = winner(next)
    if (!w && open(next).length) {
      const r = rate(next, 2)
      note({ looked: r.looked, at: drop(next, r.pick) })
      next = put(next, r.pick, 2)
      w = winner(next)
    }
    if (w) tally({ ...games, won: games.won + +(w === 1), lost: games.lost + +(w === 2) })
    play(next)
  }
  const again = () => {
    if (count) tally({ ...games, tries: games.tries + 1 })
    play(blank())
    note(undefined)
  }
  const four = line(b),
    side = 46
  const words = (v: number) =>
    mind === 'random' ? v + '%' : v > 900 ? 'wins' : v < -900 ? 'loses' : (v > 0 ? '+' : '') + v
  return (
    <>
      <Goal
        now={{
          won: +(won === 1),
          lost: +(won === 2),
          moves: Math.ceil(count / 2),
          depth: mind === 'ahead' ? deep : 0,
          plays: mind === 'random' ? plays : 0,
          looked: last?.looked ?? 0,
          tries: games.tries,
        }}
      />
      <Stage
        w={side * cols}
        h={side * rows + 26}
        live
        label="A board for four in a row. You play yellow. Choose a column to drop a piece."
      >
        <rect
          y={24}
          width={side * cols}
          height={side * rows}
          rx={12}
          fill="#3f6fd8"
          className="as-edge"
        />
        {range(cols).map((c) => (
          <Hit
            key={c}
            at={`translate(${c * side} 0)`}
            label={`Column ${c + 1}${view?.scores[c] !== undefined ? ', rated ' + words(view.scores[c]!) : ''}`}
            run={() => drop_(c)}
          >
            <rect y={0} width={side} height={side * rows + 26} fill="transparent" />
            {view?.scores[c] !== undefined && (
              <text
                x={side / 2}
                y={16}
                textAnchor="middle"
                className="small"
                style={view.pick === c ? { fontWeight: 850 } : undefined}
              >
                {words(view.scores[c]!)}
              </text>
            )}
            {range(rows).map((y) => {
              const i = y * cols + c
              return (
                <circle
                  key={y}
                  cx={side / 2}
                  cy={24 + (rows - y - 0.5) * side}
                  r={17.5}
                  className={'as-coin' + (four?.includes(i) ? ' line' : last?.at === i ? ' last' : '')}
                  fill={b[i] === 1 ? '#ffcf4a' : b[i] === 2 ? '#ff8f77' : 'var(--bg)'}
                />
              )
            })}
          </Hit>
        ))}
      </Stage>
      <Say>
        {won === 1
          ? `You win after ${Math.ceil(count / 2)} moves.`
          : won === 2
            ? 'The computer has four in a row.'
            : full
              ? 'A draw. The board is full.'
              : last
                ? mind === 'ahead'
                  ? `It looked at ${last.looked.toLocaleString('en-US')} boards, ${plural(deep, 'move')} ahead.`
                  : `It played ${last.looked.toLocaleString('en-US')} random moves before it chose.`
                : 'You’re yellow, and you begin. The numbers rate your columns with the computer’s method.'}
      </Say>
      <Row>
        <Do main off={over} run={() => drop_(ahead(b, 1, help).pick)}>
          <Sparkles />
          Move for me, {help} ahead
        </Do>
        <Reset off={!count} run={again} name="New game" />
      </Row>
      <Stats
        items={[
          ['You won', games.won],
          ['It won', games.lost],
          ['Pieces', count],
        ]}
      />
      <Options
        set={set}
        items={[
          [
            'mind',
            <Pick
              label="How the computer decides"
              options={[
                ['ahead', 'Looks ahead'],
                ['random', 'Plays random games'],
              ]}
              value={mind}
              set={think}
            />,
          ],
          [
            mind === 'ahead' ? 'depth' : 'plays',
            mind === 'ahead' ? (
              <Slide label="Moves it looks ahead" value={deep} min={1} max={6} set={dig} />
            ) : (
              <Slide
                label="Random games per column"
                value={plays}
                min={5}
                max={200}
                step={5}
                set={often}
              />
            ),
          ],
          [
            'show',
            <Row>
              <Toggle on={show} set={reveal}>
                Rate my columns
              </Toggle>
            </Row>,
          ],
          [
            'help',
            <Row>
              <Count label="Your helper looks ahead" value={help} max={6} set={assist} />
            </Row>,
          ],
        ]}
      />
    </>
  )
}
