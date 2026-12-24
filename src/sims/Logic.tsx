import { useMemo, useState } from 'react'
import { Check, Eye, Footprints, Lightbulb, X } from 'lucide-react'
import {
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
  useClock,
} from './kit'
import {
  arrange,
  asks,
  count,
  fires,
  kits,
  laws,
  lay,
  lift,
  odds,
  patch,
  puzzles,
  read,
  reveal,
  same,
  wonder,
  worlds,
  type Kit,
  type Puzzle,
  type Said,
} from './logic'
import type { Sims } from './model'
import './ai.css'

export function Truth({ set }: { set: Sims['truth'] }) {
  const [text, write] = useState(set.known),
    [ask, wonder_] = useState(set.ask ?? '')
  const lines = text.split('\n').filter((l) => l.trim())
  const parse = (l: string): Said | string => {
    try {
      return read(l)
    } catch (e) {
      return (e as Error).message
    }
  }
  const all = lines.map(parse),
    q = ask.trim() ? parse(ask) : undefined
  const wrong = all.findIndex((s) => typeof s === 'string')
  const known = all.filter((s): s is Said => typeof s !== 'string')
  const w = worlds(known, typeof q === 'string' ? undefined : q),
    many = w.all.length > 4
  const broken = wrong >= 0 || typeof q === 'string' || many
  const verdicts = {
    yes: 'Yes, it follows. In every world that’s left, it’s true.',
    no: 'No, it can’t be. In every world that’s left, it’s false.',
    open: 'It’s open. It’s true in some of the worlds that are left and false in others.',
    clash: 'No world is left. These sentences contradict each other, so nothing can be said.',
  }
  return (
    <>
      <Goal
        now={{
          rows: w.rows.length,
          left: broken ? NaN : w.left,
          follows: broken || !q ? NaN : w.verdict === 'yes' ? 1 : w.verdict === 'no' ? 0 : -1,
          clash: broken ? NaN : +(w.verdict === 'clash'),
          sentences: lines.length,
        }}
      />
      <div className="as-pair">
        <label className="as-write">
          What we know, one sentence per line
          <textarea
            spellCheck={false}
            aria-label="What we know"
            rows={Math.max(3, text.split('\n').length)}
            value={text}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <label className="as-write">
          Does this follow?
          <input
            spellCheck={false}
            aria-label="Does this follow?"
            value={ask}
            onChange={(e) => wonder_(e.target.value)}
          />
          <small>Words: and, or, not, {'->'} for “if … then”, and brackets</small>
        </label>
      </div>
      {broken ? (
        <p className="sim-say sim-bad" role="status">
          {many
            ? 'Four different names at most, please. With each one, the table doubles.'
            : wrong >= 0
              ? `Line ${wrong + 1}: ${all[wrong]}.`
              : `The question: ${q}.`}
        </p>
      ) : (
        <>
          <div className="as-scroll">
            <table className="as-worlds">
              <thead>
                <tr>
                  {w.all.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                  <th>Possible?</th>
                  {q && <th>{ask}</th>}
                </tr>
              </thead>
              <tbody>
                {w.rows.map((r, i) => (
                  <tr key={i} className={r.out < 0 ? 'in' : 'out'}>
                    {w.all.map((n) => (
                      <td key={n} data-yes={r.w[n]}>
                        {r.w[n] ? 'yes' : 'no'}
                      </td>
                    ))}
                    <td>{r.out < 0 ? <Check /> : `no, line ${r.out + 1}`}</td>
                    {q && (
                      <td data-yes={r.out < 0 ? r.asked : undefined}>
                        {r.out < 0 ? (r.asked ? 'yes' : 'no') : ''}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Say>{!q ? `${plural(w.left, 'world')} of ${w.rows.length} left.` : verdicts[w.verdict]}</Say>
        </>
      )}
      <Row>
        <Reset
          off={text === set.known && ask === (set.ask ?? '')}
          run={() => (write(set.known), wonder_(set.ask ?? ''))}
          name="Back to the start"
        />
      </Row>
    </>
  )
}

export function RulesSim({ set }: { set: Sims['rules'] }) {
  const [kit, open] = useState<Kit>(set.kit ?? 'bike'),
    [text, write] = useState(kits[set.kit ?? 'bike'].text),
    [way, choose] = useState(set.way ?? 'forward')
  const list = useMemo(() => laws(text), [text])
  const base = asks(list),
    ends = [...new Set(list.map((l) => l.then))]
  const [facts, tell] = useState<string[]>([]),
    [new_, add] = useState<{ fact: string; by: number }[]>([]),
    [goal, aim] = useState(set.goal ?? ''),
    [told, answer] = useState<Record<string, boolean>>({})
  const aimAt = ends.includes(goal) ? goal : ends.at(-1)!
  const known = [...facts, ...new_.map((n) => n.fact)],
    next = fires(list, known)
  const back = useMemo(() => (aimAt ? wonder(list, aimAt, told) : { why: [] }), [list, aimAt, told])
  const clear = () => (tell([]), add([]), answer({}))
  const forward = way === 'forward'
  return (
    <>
      <Goal
        now={{
          known: known.length,
          fired: new_.length,
          asked: Object.keys(told).length,
          goal: back.answer === undefined ? NaN : +back.answer,
          reached: +new_.some((n) => n.fact === (set.goal ?? ends.at(-1))),
          rules: list.length,
        }}
      />
      <Options
        set={set}
        items={[
          [
            'kit',
            <Pick
              label="Topic"
              options={(Object.keys(kits) as Kit[]).map((k) => [k, kits[k].title] as const)}
              value={kit}
              set={(k) => (open(k), write(kits[k].text), clear())}
            />,
          ],
          [
            'way',
            <Pick
              label="Direction"
              options={[
                ['forward', 'From facts to conclusions'],
                ['back', 'From a question to facts'],
              ]}
              value={way}
              set={(w) => (choose(w), clear())}
            />,
          ],
        ]}
      />
      <label className="as-write">
        The rules. Change them if you like.
        <textarea
          spellCheck={false}
          aria-label="Rules"
          rows={text.split('\n').length}
          value={text}
          onChange={(e) => (write(e.target.value), add([]), answer({}))}
        />
      </label>
      {forward ? (
        <>
          <div className="as-facts" role="group" aria-label="What you can see">
            {base.map((f) => (
              <button
                key={f}
                className="sim-key"
                aria-pressed={facts.includes(f)}
                onClick={() => (
                  tell(facts.includes(f) ? facts.filter((x) => x !== f) : [...facts, f]),
                  add([])
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <ol className="as-chain" aria-label="Conclusions">
            {new_.map((n, i) => (
              <li key={i}>
                {list[n.by].ifs.join(' and ')} → <b>{n.fact}</b>
              </li>
            ))}
          </ol>
          <Say>
            {next >= 0
              ? `Rule ${next + 1} has everything it needs.`
              : new_.length
                ? `No rule has anything new to say. ${plural(new_.length, 'conclusion')} from ${plural(facts.length, 'fact')}.`
                : facts.length
                  ? 'These facts alone don’t set off any rule.'
                  : 'Choose what you can see.'}
          </Say>
          <Row>
            <Do main off={next < 0} run={() => add([...new_, { fact: list[next].then, by: next }])}>
              <Footprints />
              Use the next rule
            </Do>
            <Do
              off={next < 0}
              run={() => {
                const all = [...new_]
                for (let k = next; k >= 0; k = fires(list, [...facts, ...all.map((n) => n.fact)]))
                  all.push({ fact: list[k].then, by: k })
                add(all)
              }}
            >
              Until nothing changes
            </Do>
            <Reset off={!facts.length} run={clear} />
          </Row>
        </>
      ) : (
        <>
          <Pick
            label="Is it true that …"
            options={ends.map((e) => [e, e] as const)}
            value={aimAt}
            set={(g) => (aim(g), answer({}))}
          />
          <ol className="as-chain" aria-label="Reasons">
            {back.why.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
          {back.ask ? (
            <div className="sim-tray" role="status">
              <b>To find out, it has to ask: {back.ask}?</b>
              <Row>
                <Do main run={() => answer({ ...told, [back.ask!]: true })}>
                  <Check />
                  Yes
                </Do>
                <Do run={() => answer({ ...told, [back.ask!]: false })}>
                  <X />
                  No
                </Do>
              </Row>
            </div>
          ) : (
            <Say>
              {back.answer
                ? `Yes: ${aimAt}. It needed ${plural(Object.keys(told).length, 'question')} out of ${base.length}.`
                : `No rule leads to “${aimAt}”. It asked ${plural(Object.keys(told).length, 'question')}.`}
            </Say>
          )}
          <Row>
            <Reset off={!Object.keys(told).length} run={clear} />
          </Row>
        </>
      )}
    </>
  )
}

export function MinesSim({ set }: { set: Sims['mines'] }) {
  const first = 14
  const [seed, deal] = useState(set.seed ?? 3)
  const [mines, bury] = useState(() => lay(set.seed ?? 3, first)),
    [shown, dig] = useState(() => reveal(lay(set.seed ?? 3, first), [], first)),
    [chances, see] = useState(set.odds ?? false)
  const p = useMemo(() => odds(mines, shown), [mines, shown])
  const boom = shown.some((i) => mines.includes(i)),
    size = patch.side ** 2,
    opened = shown.filter((i) => !mines.includes(i)).length,
    won = !boom && opened === size - patch.mines
  const safe = p.flatMap((x, i) => (x === 0 ? [i] : [])),
    sure = p.filter((x) => x === 1).length
  const closed = p.flatMap((x, i) => (x === undefined ? [] : [[x, i]])),
    least = closed.length ? closed.reduce((a, b) => (b[0] < a[0] ? b : a)) : undefined
  const open = (i: number) => !boom && !won && dig(reveal(mines, shown, i))
  const start = (s: number) => {
    const m = lay(s, first)
    deal(s)
    bury(m)
    dig(reveal(m, [], first))
  }
  const side = 44
  return (
    <>
      <Goal
        now={{
          opened,
          boom: +boom,
          certain: safe.length,
          left: size - patch.mines - opened,
          odds: +chances,
          won: +won,
          least: least ? Math.round(100 * least[0]) : NaN,
        }}
      />
      <Stage
        w={side * patch.side}
        h={side * patch.side}
        columns={patch.side}
        live
        label="A field of 36 squares with six mines. Choose a square to open it."
      >
        {range(size).map((i) => {
          const x = (i % patch.side) * side,
            y = Math.floor(i / patch.side) * side,
            up = shown.includes(i),
            mine = mines.includes(i),
            n = count(mines, i),
            c = p[i]
          const known = chances && !up && c !== undefined
          return (
            <Hit
              key={i}
              cell={i}
              at={`translate(${x} ${y})`}
              label={`Row ${Math.floor(i / patch.side) + 1}, column ${(i % patch.side) + 1}: ${up ? (mine ? 'mine' : n + ' mines around') : 'closed' + (known ? `, ${Math.round(100 * c)}% mine` : '')}`}
              run={() => !up && open(i)}
            >
              <rect
                x={1.2}
                y={1.2}
                width={side - 2.4}
                height={side - 2.4}
                rx={7}
                className={up ? undefined : 'as-edge thin'}
                fill={
                  up
                    ? mine
                      ? '#ffa593'
                      : 'var(--shade)'
                    : known
                      ? c === 0
                        ? '#7fe5b4'
                        : c === 1
                          ? '#ff8f77'
                          : `color-mix(in srgb, #ffcf4a ${Math.round(30 + 60 * c)}%, #fff)`
                      : '#c3cbd8'
                }
              />
              {up && mine && <circle cx={side / 2} cy={side / 2} r={10} fill="#15171b" />}
              {up && !mine && !!n && (
                <text
                  x={side / 2}
                  y={side / 2 + 7}
                  textAnchor="middle"
                  className={`as-num n${Math.min(n, 4)}`}
                >
                  {n}
                </text>
              )}
              {!up && (boom || won) && mine && (
                <circle cx={side / 2} cy={side / 2} r={8} fill="#15171b" opacity={0.55} />
              )}
              {known && !boom && !won && (
                <text x={side / 2} y={side / 2 + 4.5} textAnchor="middle" className="on small">
                  {Math.round(100 * c)}%
                </text>
              )}
            </Hit>
          )
        })}
      </Stage>
      <Say>
        {boom
          ? 'That was a mine.'
          : won
            ? 'Every safe square is open.'
            : safe.length
              ? `${plural(safe.length, 'closed square is', 'closed squares are')} safe for certain, and ${plural(sure, 'is', 'are')} surely ${sure === 1 ? 'a mine' : 'mines'}.`
              : `Nothing is certain anymore. The best bet is a square with a risk of ${Math.round(100 * least![0])}%.`}
      </Say>
      <Row>
        <Do main off={!safe.length || boom || won} run={() => open(safe[0])}>
          <Lightbulb />
          Open one that’s safe
        </Do>
        <Do off={!!safe.length || boom || won} run={() => open(least![1])}>
          Take the best bet
        </Do>
        <Do run={() => start(seed + 1)}>New field</Do>
        <Reset off={false} run={() => start(seed)} name="Same field again" />
      </Row>
      <Options
        set={set}
        items={[
          [
            'odds',
            <Row>
              <Toggle on={chances} set={see}>
                Show the chance of a mine
              </Toggle>
            </Row>,
          ],
        ]}
      />
      <Stats
        items={[
          ['Safe squares left', size - patch.mines - opened],
          ['Mines', patch.mines],
        ]}
      />
    </>
  )
}

export function BlocksSim({ set }: { set: Sims['blocks'] }) {
  const [name, open] = useState<Puzzle>(set.puzzle ?? 'trap'),
    puzzle = puzzles[name]
  const [p, put] = useState<string[]>(puzzles[set.puzzle ?? 'trap'].from),
    [moves, count] = useState(0),
    [held, hold] = useState<number>(),
    [film, plan] = useState<string[][]>([]),
    [hint, guide] = useState(set.hint ?? true)
  const best = useMemo(() => arrange(puzzle.from, puzzle.to, false), [puzzle])
  const now = useMemo(() => arrange(p, puzzle.to, hint), [p, puzzle, hint])
  const done = same(p, puzzle.to)
  const [on, turn] = useClock(() => {
    if (!film.length) return false
    put(film[0])
    plan(film.slice(1))
    count(moves + 1)
  }, 650)
  const again = (n = name) => {
    put(puzzles[n].from)
    count(0)
    hold(undefined)
    plan([])
    turn(false)
  }
  const tap = (i: number) => {
    if (held === undefined) return p[i] && hold(i)
    if (held !== i) {
      put(lift(p, held, i))
      count(moves + 1)
    }
    hold(undefined)
  }
  const block = (c: string, x: number, y: number, up = false, small = false) => {
    const s = small ? 24 : 40
    return (
      <g
        key={c + small}
        className="as-tile"
        style={{ transform: `translate(${x}px, ${y - (up ? 16 : 0)}px)` }}
      >
        <rect
          x={-s / 2}
          y={-s}
          width={s}
          height={s}
          rx={small ? 5 : 8}
          fill={paint(c.charCodeAt(0) - 65)}
          className="as-edge"
        />
        <text y={small ? -7 : -13} textAnchor="middle" className="on">
          {c}
        </text>
      </g>
    )
  }
  return (
    <>
      <Goal now={{ moves, best: best.way.length - 1, done: +done, opened: now.opened }} />
      <Stage
        h={222}
        live
        label={`Blocks on a table. From the bottom up: ${p.map((s) => s || 'empty').join(', ')}.`}
      >
        <path d="M8 196H296" className="as-ink thick" />
        {range(3).map((i) => (
          <Hit
            key={i}
            label={`Place ${i + 1}: ${p[i] || 'empty'}${held === undefined ? '' : held === i ? ', lifted' : ', put it here'}`}
            on={held === i}
            run={() => tap(i)}
          >
            <rect x={12 + i * 96} y={6} width={88} height={188} rx={10} fill="var(--shade)" />
            <text x={56 + i * 96} y={214} textAnchor="middle" className="small">
              Place {i + 1}
            </text>
          </Hit>
        ))}
        <g pointerEvents="none">
          {p.flatMap((s, i) =>
            [...s].map((c, k) => block(c, 56 + i * 96, 194 - k * 42, held === i && k === s.length - 1)),
          )}
        </g>
        <text x={352} y={24} textAnchor="middle" className="small">
          Goal
        </text>
        <path d="M322 140h60" className="as-ink" />
        {[...puzzle.to.find(Boolean)!].map((c, k) => block(c, 352, 139 - k * 25, false, true))}
      </Stage>
      <Say>
        {done
          ? `Done in ${plural(moves, 'move')}. The shortest plan has ${best.way.length - 1}.`
          : held !== undefined
            ? `${p[held].at(-1)} is in the air. Tap the place where it should go.`
            : 'Tap a pile to lift its top block, and then the place for it.'}
      </Say>
      <Row>
        <Do
          main
          off={done || on}
          run={() => {
            plan(now.way.slice(1).map((s) => s.p))
            hold(undefined)
            turn(true)
          }}
        >
          <Eye />
          Plan the rest
        </Do>
        <Reset off={!moves && held === undefined} run={() => again()} />
      </Row>
      <Options
        set={set}
        items={[
          [
            'hint',
            <Row>
              <Toggle on={hint} set={guide}>
                Plan with a guess
              </Toggle>
            </Row>,
          ],
          [
            'puzzle',
            <Pick
              label="Puzzle"
              options={[
                ['swap', 'Two blocks'],
                ['trap', 'Three blocks'],
                ['tower', 'Turn a tower over'],
                ['sort', 'Two piles into one'],
              ]}
              value={name}
              set={(n) => (open(n), again(n))}
            />,
          ],
        ]}
      />
      <Stats
        items={[
          ['Moves', moves],
          ['Still needed', now.way.length - 1],
          ['States the planner opened', now.opened],
        ]}
      />
    </>
  )
}
