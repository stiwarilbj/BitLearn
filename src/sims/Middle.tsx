import { useMemo, useState } from 'react'
import { Goal, Pick, plural, Reset, Row, Say, Stats, Toggle, Transport, useClock } from './kit'
import { Boxes, Field, Lines, Part, Pile, Result, Side, Source, TapBoxes, TapTree, Tree } from './Reef'
import type { Sims } from './model'
import * as m from './drafts'

// ——— Three names per line
export function ThreenamesSim({ set: _ }: { set: Sims['threenames'] }) {
  const [text, write] = useState('(fog + gap) * (turns - 1)'),
    [at, go] = useState(0),
    [look, tap] = useState(-1)
  const x = useMemo(() => m.threes(text), [text]),
    ok = typeof x !== 'string',
    list = ok ? x.list : [],
    done = at >= list.length,
    waits = m.waiting(list, at),
    hot = look >= 0 ? look : at - 1
  const step = () => {
      tap(-1)
      if (at < list.length) go(at + 1)
      return at + 1 < list.length
    },
    [on, turn] = useClock(step, 800)
  const back = () => {
    turn(false)
    go(0)
    tap(-1)
  }
  return (
    <>
      <Goal now={{ wide: ok && done ? x.wide : 0 }} />
      <Part
        name={Object.entries(m.things)
          .map(([n, v]) => `${n} is ${v}`)
          .join(', ')}
      >
        <Field
          label="Your value"
          value={text}
          max={46}
          set={(s) => {
            back()
            write(s)
          }}
        />
      </Part>
      {ok ? (
        <>
          <TapTree
            t={x.tree}
            label="The tree"
            hot={(d) => hot >= 0 && d.knot.id === list[hot]?.id}
            look={(d) => (list.slice(0, at).some((l) => l.id === d.knot.id) ? 'done' : undefined)}
            tap={(_, k) => tap(list.findIndex((l) => l.id === k.id))}
            name={(k) => `Look at ${k.name}`}
          />
          <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
          <Side wide={190}>
            <Part name="The draft">
              <Lines
                label="The draft"
                list={list.slice(0, at).map((l) => ({ say: l.say, note: String(l.value) }))}
                hot={hot}
              />
            </Part>
            <Part name="Notes that are still needed">
              <Pile
                label="Notes in use"
                list={waits.map((w) => `${w} = ${list.find((l) => l.to === w)!.value}`)}
                empty="none"
              />
            </Part>
          </Side>
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}.</>
        ) : !list.length ? (
          <>There’s nothing to calculate yet.</>
        ) : done ? (
          <b>
            {plural(list.length, 'line')}, and at most {plural(x.wide, 'note')} at the same time.
          </b>
        ) : at ? (
          <>One sign, one line. The result gets a name, so that somebody can use it later.</>
        ) : (
          <>Every sign in the tree becomes one line. Step, and watch who’s next.</>
        )}
      </Say>
    </>
  )
}

// Flat code with its jumps drawn as arcs on the left
function Jumps({
  list,
  at,
  cuts,
  cut,
}: {
  list: m.Flat[]
  at?: number
  cuts?: number[]
  cut?: (i: number) => void
}) {
  const h = 24,
    ways = list.flatMap((l, i) => (l.to === undefined ? [] : [{ from: i, to: l.to }])),
    y = (i: number) => i * h + h / 2,
    deep = (w: { from: number; to: number }) => Math.min(46, 12 + Math.abs(w.from - w.to) * 6)
  return (
    <div className="rf-jumps">
      <svg viewBox={`0 0 56 ${list.length * h}`} width={56} height={list.length * h} aria-hidden="true">
        {ways.map((w) => (
          <g key={w.from} className={(w.to <= w.from ? 'back' : '') + (w.from === at ? ' hot' : '')}>
            <path
              d={`M54 ${y(w.from)}C${54 - deep(w) * 1.3} ${y(w.from)} ${54 - deep(w) * 1.3} ${y(w.to)} 49 ${y(w.to)}`}
            />
            <path className="tip" d={`M55 ${y(w.to)}l-7 -4v8z`} />
          </g>
        ))}
      </svg>
      <ol>
        {list.map((l, i) => (
          <li key={i} className={(i === at ? 'hot ' : '') + (cuts?.includes(i) ? 'cut' : '')}>
            {cut && i > 0 && (
              <button
                aria-label={`Cut above line ${i + 1}`}
                aria-pressed={cuts?.includes(i)}
                onClick={() => cut(i)}
              />
            )}
            <span>{i + 1}</span>
            <b>{l.label}</b>
            <code>{l.say}</code>
          </li>
        ))}
      </ol>
    </div>
  )
}

// ——— Jumps instead of brackets
const countdown = 'let turns = 3\nwhile turns > 0 {\n  flash(turns)\n  turns = turns - 1\n}'
export function OnlyjumpsSim({ set: _ }: { set: Sims['onlyjumps'] }) {
  const [text, write] = useState(countdown),
    [at, go] = useState(0)
  const x = useMemo(() => {
    const p = m.main(text)
    if (typeof p === 'string') return p
    const list = m.flat(p.fn)
    return { list, stops: m.ride(p.fn, list) }
  }, [text])
  const ok = typeof x !== 'string',
    stops = ok ? x.stops : [],
    done = at >= stops.length,
    past = stops.slice(0, at),
    jumps = past.filter((s) => s.jumped).length,
    did = past.flatMap((s) => s.did),
    now = stops[at - 1],
    flashes = did.filter((d) => 'flash' in d).length
  const step = () => {
      if (at < stops.length) go(at + 1)
      return at + 1 < stops.length
    },
    [on, turn] = useClock(step, 260)
  const back = () => {
    turn(false)
    go(0)
  }
  return (
    <>
      <Goal now={{ jumps: ok && done ? jumps : 0, flashes: ok && done ? flashes : 0 }} />
      <Source
        code={text}
        set={(s) => {
          back()
          write(s)
        }}
        lit={now && ok ? [x.list[now.at].line] : []}
      />
      {ok ? (
        <>
          <Part name="The same program without brackets">
            <Jumps list={x.list} at={now?.at} />
          </Part>
          <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
          <Result did={did} name="The lamp" />
          <Stats
            items={[
              ['Lines run', String(at)],
              ['Jumps made', String(jumps)],
              ['Flashes', String(flashes)],
            ]}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : now?.jumped ? (
          <>
            Line {now.at + 1} jumps to line {x.list[now.at].to! + 1}.
          </>
        ) : done ? (
          <b>
            {plural(jumps, 'jump')} for {plural(flashes, 'flash', 'flashes')}. The lamp doesn’t know that
            there ever were any brackets.
          </b>
        ) : (
          <>Each bracket has become a jump. Arrows that go up are the loops.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            back()
            write(countdown)
          }}
          off={text === countdown}
          name="Old text"
        />
      </Row>
    </>
  )
}

// ——— One way in, one way out
export function CutblocksSim({ set: _ }: { set: Sims['cutblocks'] }) {
  const [which, choose] = useState(0),
    [all, put] = useState<number[][]>(m.slabs.map(() => []))
  const list = useMemo(() => m.slab(which), [which]),
    cuts = all[which],
    x = m.sliced(list, cuts),
    right = m.slabs.filter((_, i) => m.sliced(m.slab(i), all[i]).exact).length
  return (
    <>
      <Goal now={{ right }} />
      <Pick
        label="Program"
        options={m.slabs.map((s, i) => [i, s.name] as const)}
        value={which}
        set={choose}
      />
      <Part name="Tap between two lines to cut">
        <Jumps
          list={list}
          cuts={cuts}
          cut={(i) =>
            put(
              all.map((c, k) =>
                k !== which ? c : c.includes(i) ? c.filter((n) => n !== i) : [...c, i],
              ),
            )
          }
        />
      </Part>
      <Part name="Your map">
        <Boxes
          boxes={x.boxes}
          label="The map of your blocks"
          look={() => (x.exact ? 'good' : undefined)}
        />
      </Part>
      <Say>
        {x.exact ? (
          <b>
            {plural(x.boxes.length, 'block')}. Whoever enters one of them at the top comes out at the
            bottom.
          </b>
        ) : x.into.length ? (
          <>
            Somebody jumps to line {x.into[0] + 1}, and lands in the middle of a block. That’s a second
            way in.
          </>
        ) : x.after.length ? (
          <>Line {x.after[0]} can jump away, and the block goes on behind it. That’s a second way out.</>
        ) : (
          <>
            The cut above line {x.needless[0] + 1} isn’t needed. Nobody jumps in or out there, so these
            lines can stay together.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Nobody gets past this one
export function NowayaroundSim({ set: _ }: { set: Sims['nowayaround'] }) {
  const [which, choose] = useState(0),
    [open, set] = useState(false),
    [shut, close] = useState(''),
    [did, note] = useState({ cut: 0, weaker: false })
  const boxes = useMemo(() => m.house(which, open), [which, open]),
    dark = shut ? m.lost(boxes, shut) : [],
    [from, to] = m.houses[which].way
  const tap = (n: string) => {
    if (n === shut) return close('')
    close(n)
    const gone = m.lost(boxes, n).length,
      before = m.lost(m.house(which, false), n).length
    note({
      cut: n === boxes[0].name ? did.cut : Math.max(did.cut, gone),
      weaker: did.weaker || (open && gone < before),
    })
  }
  return (
    <>
      <Goal now={{ cut: did.cut, weaker: +did.weaker }} />
      <Pick
        label="Map"
        options={m.houses.map((h, i) => [i, h.name] as const)}
        value={which}
        set={(i) => {
          choose(i)
          close('')
        }}
      />
      <Row>
        <Toggle
          on={open}
          set={(o) => {
            set(o)
            close('')
          }}
        >
          Secret passage from {from} to {to}
        </Toggle>
      </Row>
      <Side>
        <Part name="Tap a block to close it">
          <TapBoxes
            boxes={boxes}
            label="The map"
            look={(b) => (b.name === shut ? 'bad' : dark.includes(b.name) ? 'gone' : 'good')}
            tap={tap}
            name={(n) => `${n === shut ? 'Open' : 'Close'} ${n}`}
            on={(n) => n === shut}
          />
        </Part>
        <Part name="Who stands above whom">
          <Tree
            t={m.gates(boxes)}
            label="Tree of the blocks nobody gets past"
            hot={(d) => d.name === shut}
            look={(d) => (dark.includes(d.name) ? 'gone' : undefined)}
          />
        </Part>
      </Side>
      <Say>
        {!shut ? (
          <>Everything can be reached. What if one block were locked?</>
        ) : dark.length ? (
          <b>
            Without {shut}, nobody gets to {dark.join(', ')} anymore. In the tree, they’re all below it.
          </b>
        ) : (
          <b>{shut} is closed, and everybody finds another way. Nobody depends on it.</b>
        )}
      </Say>
    </>
  )
}

// ——— A new name for every value
export function NewnamesSim({ set: _ }: { set: Sims['newnames'] }) {
  const [text, write] = useState(m.oldNames),
    [at, tap] = useState(1),
    [did, note] = useState({ straight: 0, meet: false })
  const x = useMemo(() => m.named(text), [text]),
    ok = typeof x !== 'string',
    rows = ok ? x.rows : [],
    now = rows[Math.min(at, rows.length - 1)],
    who = now?.to ?? now?.reads[0]
  if (ok && !x.phis && x.most[1] > did.straight) note({ ...did, straight: x.most[1] })
  if (ok && x.phis && !did.meet) note({ ...did, meet: true })
  const hue = (r: m.Named['rows'][number]) =>
    who && r.to === who ? 'good' : who && r.reads.includes(who) ? 'warm' : undefined
  const uses = rows.filter((r) => who && r.reads.includes(who)).length
  return (
    <>
      <Goal now={{ straight: did.straight, meet: +did.meet }} />
      <Source code={text} set={write} />
      {ok ? (
        <Side>
          <Part name="The draft">
            <Lines
              label="With the old names"
              list={rows.map((r, i) => ({
                say: r.old || '\u00a0',
                note: i === 0 || rows[i - 1].block !== r.block ? r.block : undefined,
                name: `old line ${i + 1}`,
              }))}
              hot={at}
              tap={tap}
            />
          </Part>
          <Part name="With new names. Tap a line.">
            <Lines
              label="With new names"
              list={rows.map((r, i) => ({
                say: r.now,
                hue: hue(r),
                note: i === 0 || rows[i - 1].block !== r.block ? r.block : undefined,
                name: `line ${i + 1}`,
              }))}
              tap={tap}
            />
          </Part>
        </Side>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : who ? (
          <>
            <b>{m.shown(who)}</b> is made in exactly one line, the green one, and{' '}
            {uses ? `used in ${plural(uses, 'yellow line')}` : 'nobody uses it'}.{' '}
            {x.phis > 0 && 'Where two roads meet, φ takes the version from the road you came on.'}
          </>
        ) : (
          <>This line neither makes nor uses a name.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.oldNames)} off={text === m.oldNames} name="Old text" />
      </Row>
    </>
  )
}

// ——— Where two values meet
export function WheremeetSim({ set: _ }: { set: Sims['wheremeet'] }) {
  const { boxes, w } = useMemo(m.cross, []),
    [places, put] = useState<string[]>([]),
    [wave, go] = useState(0),
    [did, note] = useState({ chain: false, quiet: false })
  const all = m.meets(w, places),
    waves = Math.max(0, ...all.map((a) => a.wave)),
    seen = all.filter((a) => a.wave <= wave),
    last = seen.filter((a) => a.wave === wave)
  const tap = (n: string) => {
    const next = places.includes(n) ? places.filter((p) => p !== n) : [...places, n]
    put(next)
    go(0)
    if (next.length === 1 && n !== 'B0' && !m.meets(w, next).length) note({ ...did, quiet: true })
  }
  const step = () => {
    const n = Math.min(waves, wave + 1)
    go(n)
    if (places.length === 1 && n === 2) note({ ...did, chain: true })
    return n < waves
  }
  const [on, turn] = useClock(step, 900)
  const drawn = boxes.map((b) => ({
    ...b,
    lines: [
      ...(seen.some((s) => s.at === b.name) ? ['fog = φ(…)'] : []),
      ...(places.includes(b.name) || b.name === 'B0' ? ['fog = …'] : []),
    ],
  }))
  return (
    <>
      <Goal now={{ chain: +did.chain, quiet: +did.quiet }} />
      <Part name="Tap a block to write a new fog there. B0 has one from the start.">
        <TapBoxes
          boxes={drawn}
          label="The map"
          look={(b) =>
            last.some((l) => l.at === b.name)
              ? 'warm'
              : seen.some((l) => l.at === b.name)
                ? 'violet'
                : places.includes(b.name) || b.name === 'B0'
                  ? 'good'
                  : undefined
          }
          tap={tap}
          name={(n) => `${places.includes(n) ? 'Take back' : 'Write'} fog in ${n}`}
          on={(n) => places.includes(n)}
        />
      </Part>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={() => {
          turn(false)
          go(0)
        }}
        done={wave >= waves}
        fresh={!wave}
      />
      <Say>
        {!places.length ? (
          <>So far, there’s only one fog, and everybody means the same.</>
        ) : !all.length ? (
          <b>No road leads from here to a place where an older fog arrives, too. No φ needed.</b>
        ) : wave >= waves ? (
          <b>
            Done, with {plural(all.length, 'φ', 'φ')}:{' '}
            {all.map((a) => `${a.at} because of ${a.from}`).join(', ')}.
          </b>
        ) : wave ? (
          <>
            {last.map((l) => l.at).join(' and ')} makes a new version, too. So that one can meet others
            again.
          </>
        ) : (
          <>There are two versions now. Step, and see where they run into each other.</>
        )}
      </Say>
    </>
  )
}

// ——— A pile, or cups with names
export function PileorcupsSim({ set: _ }: { set: Sims['pileorcups'] }) {
  const [text, write] = useState('fog * 2 + gap'),
    [at, go] = useState(0),
    [did, note] = useState<{ tall?: number; flat: boolean }>({ flat: false })
  const x = useMemo(() => m.duel(text), [text]),
    ok = typeof x !== 'string',
    n = ok ? x.pile.code.length : 0,
    k = ok ? x.cups.code.length : 0,
    // Both finish at the same moment, so that you can compare what they’re busy with.
    calc = ok ? x.pile.code.map((c) => !/^(get|push)/.test(c)) : [],
    other = calc.slice(0, at).filter(Boolean).length,
    high = ok ? Math.max(...x.pile.high) : 0
  if (ok && high >= 4 && did.tall !== x.value && /fog/.test(text)) note({ tall: x.value, flat: false })
  if (ok && did.tall === x.value && high <= 2 && k >= 3 && !did.flat) note({ ...did, flat: true })
  const step = () => {
      if (at < n) go(at + 1)
      return at + 1 < n
    },
    [on, turn] = useClock(step, 600)
  const back = () => {
    turn(false)
    go(0)
  }
  return (
    <>
      <Goal now={{ tall: +(did.tall !== undefined), flat: +did.flat }} />
      <Part
        name={Object.entries(m.things)
          .map(([a, v]) => `${a} is ${v}`)
          .join(', ')}
      >
        <Field
          label="Your value"
          value={text}
          max={46}
          set={(s) => {
            back()
            write(s)
          }}
        />
      </Part>
      {ok ? (
        <>
          <Side>
            <Part name="With a pile">
              <Lines
                label="Code for a pile"
                list={x.pile.code.map((say) => ({ say, note: /^(get|push)/.test(say) ? '2 B' : '1 B' }))}
                hot={at - 1}
              />
            </Part>
            <Part name="With cups">
              <Lines
                label="Code for cups"
                list={x.cups.code.map((say) => ({ say, note: '4 B' }))}
                hot={other - 1}
              />
            </Part>
          </Side>
          <Transport on={on} turn={turn} step={step} reset={back} done={at >= n} fresh={!at} />
          <Side>
            <Part name="On the pile">
              <Pile label="The pile" list={at ? x.pile.piles[at - 1] : []} hue="warm" empty="empty" />
            </Part>
            <Part name="In the cups">
              <Pile
                label="The cups"
                list={other ? x.cups.cups[other - 1].map(([a, v]) => `${a}: ${v}`) : []}
                hue="cool"
                empty="empty"
              />
            </Part>
          </Side>
          <Stats
            items={[
              ['Commands', `${n} and ${k}`],
              ['Bytes', `${x.pile.bytes} and ${x.cups.bytes}`],
              ['Pile, at its highest', String(high)],
              ['Result', String(x.value)],
            ]}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}.</>
        ) : did.flat ? (
          <b>Same result, but the pile stays low. Whoever writes to the left needs less room.</b>
        ) : at >= n ? (
          <>
            Many small commands on the left, a few big ones on the right. In bytes, they’re closer than
            you’d think.
          </>
        ) : (
          <>The pile has no names. Every command takes what’s on top and puts its result back there.</>
        )}
      </Say>
    </>
  )
}

// ——— Draw this map
const seed = 'let fog = 4\nflash(fog)\n'
export function DrawmapSim({ set: _ }: { set: Sims['drawmap'] }) {
  const [text, write] = useState(seed),
    [which, choose] = useState(0),
    [got, put] = useState<number[]>([])
  const p = useMemo(() => m.main(text), [text]),
    ok = typeof p !== 'string',
    mine = ok ? m.shape(p.fn) : [],
    want = m.plan(which),
    same = ok && m.alike(mine, want)
  if (same && !got.includes(which)) put([...got, which])
  return (
    <>
      <Goal now={{ maps: got.length }} />
      <Pick
        label="Map to draw"
        options={m.wishes.map((w, i) => [i, (got.includes(i) ? '✓ ' : '') + w.name] as const)}
        value={which}
        set={choose}
      />
      <Source code={text} set={write} />
      <Side>
        <Part name="This is what it should look like">
          <Boxes
            boxes={want
              .map((b) => ({ ...b, name: '\u00a0' + b.name.slice(1) + '\u00a0' }))
              .map((b) => ({
                ...b,
                to: b.to.map((t) => ({ to: '\u00a0' + t.to.slice(1) + '\u00a0' })),
              }))}
            label="The map you want"
          />
        </Part>
        <Part name="This is what your program looks like">
          {ok && (
            <Boxes
              boxes={mine}
              label="The map of your program"
              look={() => (same ? 'good' : undefined)}
            />
          )}
        </Part>
      </Side>
      <Say>
        {!ok ? (
          <>{p}</>
        ) : same ? (
          <b>The same map. What’s in the blocks doesn’t matter, only the roads do.</b>
        ) : mine.length < want.length ? (
          <>
            Your map has {plural(mine.length, 'block')}, and you want {want.length}. Something has to be
            decided.
          </>
        ) : mine.length > want.length ? (
          <>
            Your map has {plural(mine.length, 'block')}, and you want only {want.length}. That’s one
            decision too many.
          </>
        ) : (
          <>The number of blocks is right. The roads aren’t.</>
        )}
      </Say>
    </>
  )
}
