import { useMemo, useState } from 'react'
import {
  Count,
  Do,
  Goal,
  Hit,
  listed,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars, type Hue } from './Rig'
import { Lines, Part, Result, Side, Source } from './Reef'
import type { Sims } from './model'
import * as m from './heap'

const big = (n: number) => n.toLocaleString('en-US')
const paints: Hue[] = ['warm', 'cool', 'good', 'violet', 'bad']

// ——— Somebody else has that one
export function PuttogetherSim({ set: _ }: { set: Sims['puttogether'] }) {
  const [files, take] = useState(['main']),
    [trim, cut] = useState(false),
    [open, look] = useState('main')
  const x = useMemo(() => m.link(files, trim), [files, trim]),
    ok = !x.missing.length && !x.twice.length,
    shown = x.laid.find((p) => p.name === open) ?? x.laid[0],
    hue = (f: string) => paints[m.units.findIndex((u) => u.file === f) % 5]
  return (
    <>
      <Goal now={{ missing: x.missing.length, twice: x.twice.length, size: ok ? x.size : 99 }} />
      <Part name="Files to put in">
        <Row>
          {m.units.slice(1).map((u) => (
            <Toggle
              key={u.file}
              on={files.includes(u.file)}
              set={() =>
                take(files.includes(u.file) ? files.filter((f) => f !== u.file) : [...files, u.file])
              }
            >
              {u.file}
            </Toggle>
          ))}
        </Row>
      </Part>
      <Toggle on={trim} set={cut}>
        Leave out what nobody calls
      </Toggle>
      <Part name="The finished program. Tap a function to look inside.">
        <div className="rf-shelf" role="group" aria-label="The finished program">
          {x.laid.map((p, i) => (
            <button
              key={p.file + p.name + i}
              className={hue(p.file) + (p === shown ? ' on' : '')}
              style={{ flexGrow: p.size }}
              aria-pressed={p === shown}
              onClick={() => look(p.name)}
            >
              <small>{p.at}</small>
              <b>{p.name}</b>
            </button>
          ))}
        </div>
      </Part>
      <Side>
        <Part name={`Inside of ${shown.name}, from ${shown.file}`}>
          <Lines
            label={`Inside of ${shown.name}`}
            list={Array.from({ length: shown.size }, (_, i) => {
              const a = shown.asks.find((q) => q.at === i),
                to = a && x.holes.find((h) => h.from === shown.name && h.name === a.name)?.to
              return {
                say: a ? `call ${to === undefined ? '????' : to}` : i === shown.size - 1 ? 'back' : '…',
                note: a ? a.name : shown.at + i,
                hue: a ? (to === undefined ? 'bad' : 'good') : undefined,
              }
            })}
          />
        </Part>
        <div className="rf-col">
          <Part name="Who asks for whom?">
            <Lines
              label="Holes to fill"
              list={x.holes.map((h) => ({
                say: `${h.from} calls ${h.name}`,
                note: h.to === undefined ? 'nobody has it' : `lives at ${h.to}`,
                hue: h.to === undefined ? 'bad' : undefined,
              }))}
            />
          </Part>
          <Stats
            items={[
              ['Size', plural(x.size, 'word')],
              ['Never called', x.idle.join(', ') || 'none'],
            ]}
          />
        </div>
      </Side>
      <Say>
        {x.missing.length ? (
          <b>“unresolved symbol {x.missing[0]}”: somebody calls it, and it’s in none of the files.</b>
        ) : x.twice.length ? (
          <b>“{x.twice[0]} is already defined”: two files have one. Which one is meant?</b>
        ) : x.idle.length && !trim ? (
          <>
            All holes are filled. But {x.idle.join(' and ')} came along, and nobody ever calls{' '}
            {x.idle.length > 1 ? 'them' : 'it'}.
          </>
        ) : (
          <b>All holes are filled, and there’s nothing in there that isn’t needed: {x.size} words.</b>
        )}
      </Say>
    </>
  )
}

// ——— A machine that doesn’t exist
export function GluewordsSim({ set: _ }: { set: Sims['gluewords'] }) {
  const [glues, glue] = useState<m.Glue[]>([])
  const x = useMemo(() => m.glued(glues), [glues]),
    first = useMemo(() => m.glued([]), []),
    say = (n: string) => n.split('+').join(' · ')
  return (
    <>
      <Goal now={{ fresh: glues.length, beats: x.beats }} />
      <Side>
        <Part name="The words of the machine, and how often each is fetched">
          <Lines
            label="The program"
            list={x.list.map((w) => ({
              say: w.say,
              note: `${w.times}×`,
              hue: w.parts > 1 ? 'good' : undefined,
            }))}
          />
        </Part>
        <div className="rf-col">
          <Part name="These two often follow each other. Glue them?">
            <div className="rf-glue">
              {x.pairs.slice(0, 5).map((p) => (
                <Do
                  key={p.glue.join('|')}
                  run={() => glue([...glues, p.glue])}
                  label={`Glue ${say(p.glue[0])} and ${say(p.glue[1])}`}
                >
                  {say(p.glue[0])} <i>+</i> {say(p.glue[1])} <small>{p.times}×</small>
                </Do>
              ))}
            </div>
          </Part>
          <Row>
            <Do run={() => glue(glues.slice(0, -1))} off={!glues.length}>
              Undo the last one
            </Do>
            <Reset run={() => glue([])} off={!glues.length} />
          </Row>
        </div>
      </Side>
      <Bars
        label="Beats"
        rows={[
          { name: 'At first', part: 1, say: big(first.beats), hue: 'dim' },
          {
            name: 'Now',
            part: x.beats / first.beats,
            say: big(x.beats),
            hue: 'good',
            limit: 2300 / first.beats,
          },
          {
            name: 'of which: fetching',
            part: (x.fetches * m.fetchCost) / first.beats,
            say: big(x.fetches * m.fetchCost),
            hue: 'warm',
          },
        ]}
      />
      <Result did={x.did} name="What the program says" />
      <Say>
        {!glues.length ? (
          <>
            For each word, the machine has to fetch it and find out what it means. That takes four beats,
            and the work itself only one.
          </>
        ) : x.beats <= 2300 ? (
          <b>
            {plural(glues.length, 'new word')}, and the same program needs {big(first.beats - x.beats)}{' '}
            beats less. Its result hasn’t changed.
          </b>
        ) : (
          <>
            The work is the same. But {big(first.fetches - x.fetches)} times, nobody had to ask what
            comes next.
          </>
        )}
      </Say>
    </>
  )
}

// ——— What nobody can reach
export function StringpullSim({ set: _ }: { set: Sims['stringpull'] }) {
  const [cut, snip] = useState<string[]>([]),
    [at, go] = useState(0),
    [best, note] = useState({ room: 0, cuts: 0, plan: 0 })
  const x = useMemo(() => m.follow(cut), [cut]),
    end = x.trail.length - 1,
    now = x.trail[Math.min(at, end)],
    done = at >= end
  const step = () => {
      go(Math.min(end, at + 1))
      return at + 1 < end
    },
    [on, turn] = useClock(step, 420)
  const back = () => {
    turn(false)
    go(0)
  }
  if (done && at > 0) {
    const plan = +!x.gone.includes('plan')
    if (cut.length === 1 && plan && x.room > best.room) note({ room: x.room, cuts: 1, plan })
  }
  const spot = (n: string) => {
    const t = m.things.find((t) => t.name === n)!
    return [34 + t.x * 68, 34 + t.y * 62]
  }
  return (
    <>
      <Goal now={best} />
      <svg
        className="rf-strings"
        viewBox="0 0 342 194"
        role="group"
        aria-label="Boxes and strings. Tap a string to cut it."
      >
        {m.strings.map(([a, b]) => {
          const k = `${a}>${b}`,
            [x1, y1] = spot(a),
            [x2, y2] = spot(b),
            both = m.strings.some(([c, d]) => c === b && d === a),
            bend = both ? (a < b ? -34 : 34) : 0,
            mx = (x1 + x2) / 2,
            my = (y1 + y2) / 2 + bend,
            off = cut.includes(k),
            // The arrow stops at the edge of the box.
            near = Math.hypot(x2 - mx, y2 - my) || 1,
            ex = x2 - ((x2 - mx) / near) * 25,
            ey = y2 - ((y2 - my) / near) * 19
          return (
            <Hit
              key={k}
              label={`${off ? 'Tie' : 'Cut'} the string from ${a} to ${b}`}
              on={off}
              run={() => {
                back()
                snip(off ? cut.filter((c) => c !== k) : [...cut, k])
              }}
            >
              <g className={'tie' + (off ? ' off' : now.seen.includes(a) ? ' lit' : '')}>
                <path d={`M${x1} ${y1}Q${mx} ${my} ${ex} ${ey}`} />
                <circle cx={ex} cy={ey} r={3.5} />
                <circle
                  className="knife"
                  cx={(x1 + 2 * mx + x2) / 4}
                  cy={(y1 + 2 * my + y2) / 4}
                  r={9}
                />
                <text x={(x1 + 2 * mx + x2) / 4} y={(y1 + 2 * my + y2) / 4 + 4}>
                  {off ? '+' : '×'}
                </text>
              </g>
            </Hit>
          )
        })}
        {m.things.map((t) => {
          const [cx, cy] = spot(t.name),
            look = now.swept.includes(t.name)
              ? 'gone'
              : now.now === t.name
                ? 'now'
                : now.seen.includes(t.name)
                  ? 'good'
                  : now.todo.includes(t.name)
                    ? 'todo'
                    : ''
          return (
            <g key={t.name} className={'box ' + look}>
              <rect x={cx - 24} y={cy - 17} width={48} height={34} rx={t.name === 'door' ? 17 : 6} />
              <text x={cx} y={cy + (t.size ? 0 : 4)}>
                {t.name}
              </text>
              {t.size > 0 && (
                <text className="size" x={cx} y={cy + 12}>
                  {t.size}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
      <Side>
        <Part name="Still to visit">
          <p className="rf-chips">
            {now.todo.map((t) => (
              <span key={t}>{t}</span>
            ))}
            {!now.todo.length && <em>nobody</em>}
          </p>
        </Part>
        <Part name="Thrown away">
          <p className="rf-chips">
            {now.swept.map((t) => (
              <span key={t}>{t}</span>
            ))}
            {!now.swept.length && <em>nothing yet</em>}
          </p>
        </Part>
      </Side>
      <Row>
        <Reset
          run={() => {
            back()
            snip([])
          }}
          off={!cut.length}
          name="Tie them all again"
        />
      </Row>
      <Say>
        {!at ? (
          <>
            The small number says how much room a box takes. Cut a string, and then follow all of them
            from the door.
          </>
        ) : now.todo.length ? (
          <>Whoever is reached gets a mark. Whatever hangs on it comes onto the list.</>
        ) : !done ? (
          <b>The list is empty. Whoever has no mark now can’t be reached by anyone.</b>
        ) : x.room ? (
          <b>
            {listed(x.gone)}: gone, and that’s {x.room} places free.
            {x.gone.includes('old') &&
              x.gone.includes('copy') &&
              ' “old” and “copy” still held each other, but it didn’t help them.'}
          </b>
        ) : (
          <>Everything can be reached, so everything stays.</>
        )}
      </Say>
    </>
  )
}

// ——— The young ones don’t stay long
export function NurserysizeSim({ set: _ }: { set: Sims['nurserysize'] }) {
  const [young, grow] = useState(80),
    [size, build] = useState(8),
    [stay, wait] = useState(1),
    [at, go] = useState(60)
  const x = useMemo(() => m.raise(young, size, stay), [young, size, stay]),
    all = useMemo(() => m.together(young), [young]),
    f = x.film[at],
    most = Math.max(...x.naps.map((n) => n.beats), ...all.naps.map((n) => n.beats))
  const strip = (naps: m.Nap[], label: string) => (
    <svg
      className="rf-naps"
      viewBox="0 0 400 62"
      role="img"
      aria-label={`${label}: ${plural(naps.length, 'pause')}`}
    >
      <path className="floor" d="M0 60H400" />
      {naps.map((n, i) => (
        <rect
          key={i}
          className={n.kind}
          x={n.at - 1}
          y={60 - (n.beats / most) * 56}
          width={n.kind === 'large' ? 5 : 3}
          height={(n.beats / most) * 56}
        />
      ))}
      <path className="now" d={`M${at} 0V60`} />
    </svg>
  )
  return (
    <>
      <Goal now={{ beats: x.beats, longest: x.longest, young }} />
      <Slide
        label="Thrown away early"
        value={young}
        min={50}
        max={95}
        step={5}
        set={grow}
        show={`${young}%`}
      />
      <Slide label="Places in the nursery" value={size} min={4} max={48} step={4} set={build} />
      <Pick
        label="Moves out after"
        options={[1, 2, 3].map(
          (n) => [n, n === 1 ? '1 cleaning' : `${n} cleanings`] as [number, string],
        )}
        value={stay}
        set={wait}
      />
      <Slide label="Look at box number" value={at} min={0} max={m.houses - 1} set={go} />
      <Side>
        <Part name="Nursery">
          <p
            className="rf-beds"
            role="img"
            aria-label={`${f.crib} of ${size} places taken, ${f.alive} still needed`}
          >
            {Array.from({ length: size }, (_, i) => (
              <i key={i} className={i < f.alive ? 'good' : i < f.crib ? 'bad' : ''} />
            ))}
          </p>
        </Part>
        <Part name="The old ones">
          <p
            className="rf-beds"
            role="img"
            aria-label={`${f.old} old ones, ${f.dead} of them not needed anymore`}
          >
            {Array.from({ length: 64 }, (_, i) => (
              <i key={i} className={i < f.old - f.dead ? 'good' : i < f.old ? 'bad' : ''} />
            ))}
          </p>
        </Part>
      </Side>
      <Part name="Pauses with a nursery (blue: only the nursery, red: everything)">
        {strip(x.naps, 'With a nursery')}
      </Part>
      <Part name="Pauses if everything lies together">{strip(all.naps, 'All together')}</Part>
      <Stats
        items={[
          ['All pauses', plural(x.beats, 'beat')],
          ['Without nursery', plural(all.beats, 'beat')],
          ['Longest pause', plural(x.longest, 'beat')],
          ['Longest without', plural(all.longest, 'beat')],
        ]}
      />
      <Say>
        {x.beats > all.beats ? (
          <b>
            That’s more work than without a nursery.{' '}
            {size < 16
              ? 'It’s so small that it’s full before anyone has had time to become useless.'
              : 'Too many of them stay alive, and each one has to be carried.'}
          </b>
        ) : x.longest > 95 ? (
          <>
            Less work than without a nursery. But there’s still a long pause when the old ones are
            searched.
          </>
        ) : (
          <b>Less work, and no long pause. When the nursery is cleaned, most of it is empty already.</b>
        )}
      </Say>
    </>
  )
}

// ——— Count who’s holding on
export function HoldingonSim({ set: _ }: { set: Sims['holdingon'] }) {
  const [text, write] = useState(m.holdText),
    [at, go] = useState(0),
    [seen, note] = useState({ leak: 0, rescued: 0 })
  const x = useMemo(() => m.hold(text), [text]),
    looks = 'looks' in x ? x.looks : [],
    end = looks.length - 1,
    l = looks[Math.min(at, end)]
  const step = () => {
      go(Math.min(end, at + 1))
      return at + 1 < end
    },
    [on, turn] = useClock(step, 700)
  const back = () => {
    turn(false)
    go(0)
  }
  const done = !!l && at >= end,
    gone = l ? m.lost(l) : [],
    ring = m.ringed(looks)
  if (done && at > 0) {
    if (gone.length > seen.leak) note({ ...seen, leak: gone.length })
    if (ring && l.boxes.every((b) => b.gone) && !seen.rescued) note({ ...seen, rescued: 1 })
  }
  const place = (i: number) => [50 + (i % 3) * 110, 50 + Math.floor(i / 3) * 122]
  return (
    <>
      <Goal now={seen} />
      <Side wide={230}>
        <div className="rf-col">
          <Source
            code={text}
            lang="js"
            name="Lines with boxes"
            lit={l && l.line >= 0 ? [l.line] : undefined}
            set={(s) => {
              back()
              write(s)
            }}
          />
          <Transport on={on} turn={turn} step={step} reset={back} done={!l || at >= end} fresh={!at} />
          <Row>
            <Do run={() => go(end)} off={!l || at >= end}>
              To the end
            </Do>
            <Reset
              run={() => {
                back()
                write(m.holdText)
              }}
              off={text === m.holdText}
              name="Old text"
            />
          </Row>
        </div>
        {l ? (
          <svg
            className="rf-hold"
            viewBox={`0 0 320 ${l.boxes.length > 3 ? 252 : 130}`}
            role="img"
            aria-label={
              l.boxes.map((b) => `${b.name}: ${b.gone ? 'gone' : b.count}`).join(', ') || 'No boxes yet'
            }
          >
            {l.ties
              .filter((t) => !/^\d+$/.test(t.from))
              .map((t, i, all) => {
                const [cx, cy] = place(t.to),
                  // Several names on the same box stand below each other.
                  up = all.slice(0, i).filter((q) => q.to === t.to).length,
                  y = cy + 42 + 21 * up
                return (
                  <g key={t.from} className="name">
                    <path d={`M${cx} ${y - 9}V${up ? y - 12 : cy + 16}`} />
                    <rect x={cx - 27} y={y - 9} width={54} height={18} rx={9} />
                    <text x={cx} y={y + 4}>
                      {t.from}
                    </text>
                  </g>
                )
              })}
            {l.ties
              .filter((t) => /^\d+$/.test(t.from))
              .map((t, i) => {
                const [x1, y1] = place(+t.from),
                  [x2, y2] = place(t.to),
                  side = Math.sign(x2 - x1) || 1,
                  // To the right above the boxes, and back below them
                  up = +t.from < t.to ? -1 : 1,
                  a = [x1 + side * 14, y1 + up * 16],
                  b = [x2 - side * 14, y2 + up * 16],
                  mx = (a[0] + b[0]) / 2,
                  my = (a[1] + b[1]) / 2 + up * 28
                return (
                  <g key={i} className={'tie' + (t.weak ? ' weak' : '')}>
                    <path d={`M${a}Q${mx} ${my} ${b}`} />
                    <circle cx={b[0]} cy={b[1]} r={3.5} />
                    <text x={mx} y={my + (up < 0 ? 8 : 0)}>
                      {t.how}
                    </text>
                  </g>
                )
              })}
            {l.boxes.map((b) => {
              const [cx, cy] = place(b.id),
                bad = gone.includes(b)
              return (
                <g key={b.id} className={'box' + (b.gone ? ' gone' : bad ? ' bad' : '')}>
                  <rect x={cx - 26} y={cy - 16} width={52} height={32} rx={6} />
                  <text x={cx} y={cy + 6} className="count">
                    {b.gone ? '×' : b.count}
                  </text>
                </g>
              )
            })}
          </svg>
        ) : null}
      </Side>
      <Say>
        {'wrong' in x ? (
          <>{x.wrong}</>
        ) : done && gone.length ? (
          <b>
            {plural(gone.length, 'box', 'boxes')} left, and no name leads there. They only hold each
            other, so the number never gets to 0.
          </b>
        ) : done && l.boxes.every((b) => b.gone) ? (
          <b>
            All boxes are gone, each one right when the last hand let go.
            {ring && ' And that although they pointed at each other: a weak string isn’t counted.'}
          </b>
        ) : l.freed.length ? (
          <>
            0 hands: {plural(l.freed.length, 'box', 'boxes')} thrown away on the spot. Whatever was
            inside lets go as well.
          </>
        ) : (
          <>
            The number in a box says how many hands are on it: names below it, and strings from other
            boxes.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Which bark is it?
export function BarknoteSim({ set: _ }: { set: Sims['barknote'] }) {
  const [row, sort] = useState<m.Animal[]>(m.herd),
    [memo, take] = useState<m.Memo>('none'),
    [seen, note] = useState({ sorted: 0, crowded: 0 })
  const x = useMemo(() => m.barked(row, memo), [row, memo]),
    none = m.barked(row, 'none').beats
  if (memo === 'one' && x.kinds >= 3 && x.searches <= 3 && !seen.sorted) note({ ...seen, sorted: 1 })
  if (memo === 'four' && x.kinds >= 5 && !seen.crowded) note({ ...seen, crowded: 1 })
  const last = x.calls.at(-1)!
  return (
    <>
      <Goal now={seen} />
      <Pick
        label="At this line, remember"
        options={[
          ['none', 'nothing'],
          ['one', 'the last kind'],
          ['four', 'up to four kinds'],
        ]}
        value={memo}
        set={take}
      />
      <Part name="for each animal: animal.speak(). Tap one to swap it.">
        <ol className="rf-herd" aria-label="Animals in a row">
          {x.calls.map((c, i) => (
            <li key={i} className={c.hit ? 'hit' : 'miss'}>
              <button
                aria-label={`Animal ${i + 1}: ${c.a}`}
                onClick={() =>
                  sort(
                    row.map((a, k) =>
                      k === i ? m.animals[(m.animals.indexOf(a) + 1) % m.animals.length] : a,
                    ),
                  )
                }
              >
                <b>{c.a}</b>
                <small>{m.barks[c.a]}</small>
                <em>{c.beats}</em>
              </button>
            </li>
          ))}
        </ol>
      </Part>
      <Row>
        <Do run={() => sort([...row].sort())}>Sort them</Do>
        <Reset run={() => sort(m.herd)} off={row.join() === m.herd.join()} name="Old row" />
      </Row>
      <Bars
        label="Beats"
        rows={[
          { name: 'Always search', part: none / 160, say: String(none), hue: 'dim' },
          {
            name: 'With a note',
            part: x.beats / 160,
            say: String(x.beats),
            hue: memo === 'none' ? 'dim' : x.beats < none ? 'good' : 'bad',
          },
        ]}
      />
      <Stats
        items={[
          ['Kinds', String(x.kinds)],
          ['Searches', String(x.searches)],
          ['On the note at the end', last.lost ? 'given up' : last.known.join(', ') || 'nothing'],
        ]}
      />
      <Say>
        {memo === 'none' ? (
          <>
            For each animal, the program looks in the dog book, the cat book and so on for “speak”. That
            takes {m.searchCost} beats.
          </>
        ) : last.lost ? (
          <b>
            More than four kinds have come by. The note is thrown away, and from then on, it’s searched
            each time.
          </b>
        ) : x.beats < none ? (
          <b>
            {plural(x.searches, 'search', 'searches')} for {row.length} animals. For the rest, a look at
            the note was enough.
          </b>
        ) : (
          <>
            The next one is always another kind. So the note is wrong each time, and looking at it costs
            extra.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Only the busy parts
const tierHue: Record<m.Tier, Hue> = { read: 'dim', quick: 'cool', best: 'good' }
export function BusyonesSim({ set: _ }: { set: Sims['busyones'] }) {
  const [quick, a] = useState(Infinity),
    [best, b] = useState(Infinity),
    [what, open] = useState<keyof typeof m.lengths>('page')
  const x = useMemo(() => m.busy(quick, best, m.lengths[what]), [quick, best, what]),
    page = m.busy(quick, best, 1).beats,
    game = m.busy(quick, best, 200).beats,
    most = Math.max(...x.rows.map((r) => r.beats)),
    name = (n: number) => (n === Infinity ? 'never' : n === 0 ? 'right away' : `${big(n)} calls`)
  return (
    <>
      <Goal now={{ page, game }} />
      <Pick
        label="Compile quickly after"
        options={m.marks.map((n) => [n, name(n)] as [number, string])}
        value={quick}
        set={a}
      />
      <Pick
        label="Compile thoroughly after"
        options={m.marks.map((n) => [n, name(n)] as [number, string])}
        value={best}
        set={b}
      />
      <Pick
        label="Look at"
        options={[
          ['page', 'a page, open for a moment'],
          ['game', 'a game, running for an hour'],
        ]}
        value={what}
        set={open}
      />
      <Part name="Where do the beats go?">
        <div className="rf-tiers" role="group" aria-label="Beats for each function">
          {x.rows.map((r) => (
            <p key={r.name}>
              <span>
                <code>{r.name}</code>
                <small>{plural(r.calls, 'call')}</small>
              </span>
              <i>
                {r.parts.flatMap((p) => [
                  p.compile > 0 && (
                    <b
                      key={p.tier + 'c'}
                      className="make"
                      style={{ width: `${(p.compile / most) * 100}%` }}
                    />
                  ),
                  <b
                    key={p.tier}
                    className={tierHue[p.tier]}
                    style={{ width: `${(p.run / most) * 100}%` }}
                  />,
                ])}
              </i>
              <em>{big(r.beats)}</em>
            </p>
          ))}
        </div>
      </Part>
      <p className="rf-key">
        <span className="make">compiling</span>
        <span className="dim">read out word by word</span>
        <span className="cool">quickly compiled</span>
        <span className="good">thoroughly compiled</span>
      </p>
      <Bars
        label="All beats"
        rows={[
          {
            name: 'The page',
            part: page / 160000,
            say: big(page),
            hue: page <= 44000 ? 'good' : 'warm',
            limit: 44000 / 160000,
          },
          {
            name: 'The game',
            part: game / 10000000,
            say: big(game),
            hue: game <= 1900000 ? 'good' : 'warm',
            limit: 0.19,
          },
        ]}
      />
      <Say>
        {page <= 44000 && game <= 1900000 ? (
          <b>
            Both are happy. What’s called once isn’t worth the effort, and what’s called all the time
            gets everything.
          </b>
        ) : best === 0 ? (
          <>
            Everything is compiled thoroughly before it runs even once. The game likes it. Whoever opens
            the page has to wait.
          </>
        ) : best === Infinity ? (
          <>
            For the page, that may be fine. But in the game, “draw_fog” runs 200,000 times and never gets
            really quick.
          </>
        ) : (
          <>
            Better. Look at the busiest function: how long is it slow before somebody takes care of it?
          </>
        )}
      </Say>
    </>
  )
}

// ——— A bet you can lose
export function BethouseSim({ set: _ }: { set: Sims['bethouse'] }) {
  const [bet, put] = useState<m.Bet>('none'),
    [guard, watch] = useState(true),
    [tries, dare] = useState(3),
    [g, invite] = useState(m.guests)
  const x = useMemo(() => m.wager(bet, guard, tries, g), [bet, guard, tries, g]),
    same = JSON.stringify(g) === JSON.stringify(m.guests)
  return (
    <>
      <Goal now={{ right: +(same && !x.wrong), beats: x.beats }} />
      <Pick
        label="Bet that it’s always"
        options={[
          ['none', 'no bet'],
          ['whole', 'a whole number'],
          ['number', 'any number'],
        ]}
        value={bet}
        set={put}
      />
      <Toggle on={guard} set={watch}>
        Look at the door each time
      </Toggle>
      <Count label="Bets before it gives up" value={tries} set={dare} min={1} max={9} />
      <Part name="Who comes: 5,000 calls from left to right">
        <svg
          className="rf-bets"
          viewBox="0 0 500 64"
          role="img"
          aria-label={`${plural(x.losses, 'lost bet')}, ${big(x.slow)} slow calls`}
        >
          {x.film.map((f, i) => (
            <rect
              key={i}
              className={f.how}
              x={f.from / 10}
              y={24}
              width={Math.max(0.6, (f.to - f.from) / 10)}
              height={26}
            />
          ))}
          {g.first > 0 &&
            Array.from(
              { length: Math.min(60, Math.ceil((m.rounds - g.first) / g.every / 5)) },
              (_, i) => (
                <circle
                  key={i}
                  className="decimal"
                  cx={(g.first + i * g.every * 5) / 10}
                  cy={11}
                  r={2.6}
                />
              ),
            )}
          {g.text > 0 && (
            <g className="text">
              <circle cx={g.text / 10} cy={11} r={6} />
              <path d={`M${g.text / 10} 18v34`} />
            </g>
          )}
        </svg>
      </Part>
      <p className="rf-key">
        <span className="warm">slow, but ready for everything</span>
        <span className="good">fast, on a bet</span>
        <span className="cool">decimals</span>
        <span className="bad">a text</span>
      </p>
      <Row>
        <Slide
          label="First decimal at"
          value={g.first}
          min={0}
          max={4900}
          step={100}
          set={(n) => invite({ ...g, first: n })}
          show={g.first ? big(g.first) : 'never'}
        />
        <Slide
          label="The text at"
          value={g.text}
          min={0}
          max={4900}
          step={100}
          set={(n) => invite({ ...g, text: n })}
          show={g.text ? big(g.text) : 'never'}
        />
      </Row>
      <Bars
        label="Beats"
        rows={[
          { name: 'No bet', part: 1, say: big(m.rounds * m.prices.slow), hue: 'dim' },
          {
            name: 'Now',
            part: x.beats / (m.rounds * m.prices.slow),
            say: big(x.beats),
            hue: x.wrong ? 'bad' : 'good',
            limit: 18000 / 60000,
          },
        ]}
      />
      <Stats
        items={[
          ['Bets lost', String(x.losses)],
          ['Slow calls', big(x.slow)],
          ['Wrong results', String(x.wrong)],
        ]}
      />
      <Row>
        <Reset run={() => invite(m.guests)} off={same} name="Old guests" />
      </Row>
      <Say>
        {x.wrong ? (
          <b>
            {plural(x.wrong, 'wrong result')}, and nobody noticed. Without a look at the door, a bet is
            just reckless.
          </b>
        ) : bet === 'none' ? (
          <>
            Each time, the program first finds out what it’s been given. That’s always right, and always
            slow.
          </>
        ) : x.losses >= tries ? (
          <>
            Lost {plural(x.losses, 'time')}, and then it gave up. From there on, everything is slow
            again.
          </>
        ) : !x.losses ? (
          <b>The bet was never lost. That’s how it goes with most programs.</b>
        ) : (
          <b>
            Lost {plural(x.losses, 'time')}. It went back to the slow way, watched for a while, and made
            a new bet.
          </b>
        )}
      </Say>
    </>
  )
}
