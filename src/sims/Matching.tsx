import { useMemo, useState } from 'react'
import {
  Do,
  Goal,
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
import { Bars } from './Rig'
import { Board, Field, Lines, Part, Result, Side, Source, Tree } from './Reef'
import type { Knot } from '../read/plan'
import type { Sims } from './model'
import * as m from './kinds'

// ——— Before it runs, or while it runs?
export function WhenknownSim({ set: _ }: { set: Sims['whenknown'] }) {
  const [text, write] = useState(m.nightText),
    [n, wait] = useState(1),
    [did, note] = useState({ crash: false, careful: false })
  const x = useMemo(() => m.nights(text, n), [text, n]),
    crashed = x.rows.find((r) => r.strict.error)
  if (!x.bad && crashed && !did.crash) note({ ...did, crash: true })
  if (!x.bad && x.before && n === 10 && !crashed && !did.careful) note({ ...did, careful: true })
  return (
    <>
      <Goal now={{ crash: +did.crash, careful: +did.careful }} />
      <Source code={text} set={write} wrong={x.before?.line} />
      <Slide
        label="Nights at sea"
        value={n}
        min={1}
        max={10}
        step={1}
        show={plural(n, 'night')}
        set={wait}
      />
      <Part name="Checked before the first night, like Minnow or Java">
        <Lines
          label="What the check says"
          list={[
            x.bad
              ? { say: x.bad, hue: 'bad' }
              : x.before
                ? { say: `Line ${x.before.line}: ${x.before.say}. Nobody goes to sea.`, hue: 'bad' }
                : { say: 'Everything fits. Off you go.', hue: 'good' },
          ]}
        />
      </Part>
      <Part name="Checked while it runs">
        <Board
          label="What happens each night"
          cols={['like Python', 'like JavaScript']}
          rows={x.rows.map((r, i) => `night ${i + 1}, fog ${r.fog}`)}
          cell={(i, j) => {
            const r = x.rows[i][j ? 'loose' : 'strict'],
              light = r.did.reduce((s, d) => s + ('flash' in d ? d.flash : 0), 0)
            return r.error
              ? { say: 'stops', hue: 'bad' }
              : r.odd.length
                ? { say: `goes on, light ${light}`, hue: 'warm' }
                : { say: `light ${light}`, hue: 'good' }
          }}
        />
      </Part>
      <Say>
        {x.bad ? (
          <>This isn’t a program yet.</>
        ) : crashed ? (
          <>
            <b>In night {x.rows.indexOf(crashed) + 1}, the mistake wakes up.</b>{' '}
            {x.rows.find((r) => r.loose.odd.length)
              ? `The careless one goes on: ${x.rows.find((r) => r.loose.odd.length)!.loose.odd[0]}.`
              : ''}
          </>
        ) : x.before && n === 10 ? (
          <b>
            Ten quiet nights, and the check still says no. It doesn’t know how much fog there’ll be, so
            it has to be careful.
          </b>
        ) : x.before ? (
          <>So far, nothing has happened. The check saw it before the first night.</>
        ) : (
          <>Here, everything fits, no matter how much fog there is.</>
        )}
      </Say>
    </>
  )
}

// ——— Types climb up the tree
export function ClimbtypesSim({ set: _ }: { set: Sims['climbtypes'] }) {
  const [text, write] = useState('fog + 1 > size(gaps)'),
    [at, go] = useState(0)
  const x = useMemo(() => m.climb(text), [text]),
    ok = typeof x !== 'string',
    stop = ok && x.trouble ? x.order.findIndex((k) => k.id === x.trouble!.id) : -1,
    end = ok ? (stop >= 0 ? stop + 1 : x.order.length) : 0,
    done = ok && at >= end,
    known = new Set(ok ? x.order.slice(0, at).map((k) => k.id) : []),
    top = ok ? x.types.get(x.tree.id!) : undefined
  const sub = (k: Knot): Knot => ({
    ...k,
    sub: known.has(k.id)
      ? k.id === (ok && x.trouble?.id)
        ? '?!'
        : ok
          ? String(x.types.get(k.id!))
          : ''
      : ' ',
    kids: k.kids.map(sub),
  })
  const step = () => {
      if (at < end) go(at + 1)
      return at + 1 < end
    },
    [on, turn] = useClock(step, 600)
  return (
    <>
      <Goal
        now={{
          bool: +(done && ok && !x.trouble && top === 'bool'),
          names: done && ok && !x.trouble ? x.names.length : 0,
        }}
      />
      <Lines
        label="What’s already there"
        list={m.around
          .trim()
          .split('\n')
          .map((say, i) => ({ say, note: m.aroundNames[i][1] }))}
      />
      <Field
        label="Your value"
        value={text}
        max={48}
        set={(s) => {
          turn(false)
          write(s)
          go(0)
        }}
      />
      {ok ? (
        <>
          <Tree
            t={sub(x.tree)}
            label="The tree with its types"
            hot={(d) => at > 0 && d.knot.id === x.order[at - 1]?.id}
            look={(d) =>
              known.has(d.knot.id) ? (d.knot.id === x.trouble?.id ? 'bad' : 'done') : undefined
            }
          />
          <Transport
            on={on}
            turn={turn}
            step={step}
            reset={() => {
              turn(false)
              go(0)
            }}
            done={done}
            fresh={!at}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}.</>
        ) : done && x.trouble ? (
          <b>{x.trouble.say}</b>
        ) : done ? (
          <b>
            The whole thing is {top === 'int' ? 'an int' : `a ${top}`}. It uses{' '}
            {x.names.length === 4 ? 'all four names' : `${x.names.length} of the four names`}.
          </b>
        ) : at ? (
          <>A part gets its type as soon as its children have theirs.</>
        ) : (
          <>Leaves know their type right away. Step through it, and watch it climb.</>
        )}
      </Say>
    </>
  )
}

// ——— You don’t have to say it
export function GuesstypesSim({ set: _ }: { set: Sims['guesstypes'] }) {
  const [text, write] = useState(m.guessText),
    [at, go] = useState(0)
  const g = useMemo(() => m.guess(text), [text]),
    ok = typeof g !== 'string',
    now = ok ? g.after(at) : undefined,
    done = ok && at >= g.clues.length,
    first = ok && now ? [now.of(0), now.of(1), now.of(-1)] : [],
    match = done && ok && g.params === 2 && !now?.clash && first.join() === 'text,bool,bool'
  const step = () => {
      if (ok && at < g.clues.length) go(at + 1)
      return ok && at + 1 < g.clues.length
    },
    [on, turn] = useClock(step, 900)
  return (
    <>
      <Goal now={{ match: +match }} />
      <Source
        code={text}
        set={(s) => {
          turn(false)
          write(s)
          go(0)
        }}
        lit={ok && at ? [g.clues[at - 1].line] : []}
      />
      {ok && now ? (
        <>
          <Transport
            on={on}
            turn={turn}
            step={step}
            reset={() => {
              turn(false)
              go(0)
            }}
            done={done}
            fresh={!at}
          />
          <Board
            label="What we know"
            rows={['type']}
            cols={[...g.names, 'gives back']}
            cell={(_, j) => {
              const say = now.of(j === g.names.length ? -1 : j)
              return { say, hue: say === '?' || say.startsWith('like') ? undefined : 'good' }
            }}
          />
          <Lines
            label="The clues so far"
            list={g.clues.slice(0, at).map((c, i) => ({
              say: c.say,
              note: `line ${c.line}`,
              hue: i === at - 1 ? (now.clash ? 'bad' : 'warm') : undefined,
              key: `${i}`,
            }))}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{g}</>
        ) : now?.clash ? (
          <b>{now.clash}. Both can’t be true, so this function has a mistake.</b>
        ) : done ? (
          <b>
            {g.names.slice(0, g.params).some((_, i) => now!.of(i) === '?')
              ? 'No more clues, and a question mark is left. It works with anything.'
              : 'Every type is known, and nobody has written down a single one.'}
          </b>
        ) : (
          <>
            Nobody has written down a type. But the way things are used gives them away, one clue at a
            time.
          </>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            write(m.guessText)
            go(0)
          }}
          off={text === m.guessText}
          name="Old text"
        />
      </Row>
    </>
  )
}

// ——— Solve for the question mark
export function SolveunknownSim({ set: _ }: { set: Sims['solveunknown'] }) {
  const [text, write] = useState('f => x => f(f(x))'),
    [log, put] = useState<m.Solving[]>([]),
    [did, note] = useState({ solved: false, endless: false })
  const start = useMemo(() => {
    const l = m.readLam(text)
    return typeof l === 'string' ? l : m.equations(l)
  }, [text])
  const ok = typeof start !== 'string',
    s = log[log.length - 1] ?? (ok ? start : undefined),
    done = !!s && !s.end && !s.eqs.length
  const solve = (i: number) => {
    const n = m.solveOne(s!, i)
    put([...log, n])
    if (n.end === 'endless') note({ ...did, endless: true })
    else if (!n.end && !n.eqs.length && n.steps > 1) note({ ...did, solved: true })
  }
  const set = (t: string) => {
    write(t)
    put([])
  }
  return (
    <>
      <Goal now={{ solved: +did.solved, endless: +did.endless }} />
      <Field label="Function" value={text} max={34} set={set} />
      {ok && s ? (
        <>
          <Part name="Its type, as far as we know">
            <div className="rf-type">{done ? m.neat(s.top) : m.showT(s.top)}</div>
          </Part>
          {s.eqs.length > 0 && (
            <Part name="Still to solve. Tap the one that comes next.">
              <Lines
                label="Equations"
                list={s.eqs.map((e, i) => ({
                  say: `${m.showT(e.a)} = ${m.showT(e.b)}`,
                  note: e.why,
                  name: `equation ${i + 1}: ${m.showT(e.a)} is ${m.showT(e.b)}`,
                  hue: s.at === e ? 'bad' : undefined,
                  key: `${s.steps} ${i}`,
                }))}
                tap={s.end ? undefined : solve}
              />
            </Part>
          )}
          {s.known.length > 0 && (
            <Part name="Found">
              <Lines
                label="Letters that are known"
                list={s.known.map(([n, t]) => ({
                  say: `${m.showT({ k: 'var', n })} is ${m.showT(t)}`,
                  hue: 'good' as const,
                }))}
              />
            </Part>
          )}
          <Row>
            <Do run={() => put(log.slice(0, -1))} off={!log.length}>
              One step back
            </Do>
            <Do run={() => set('x => x(x)')}>A function that gets itself</Do>
            <Do run={() => set('f => f(1) + f(true)')}>One f for two types</Do>
          </Row>
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{start}.</>
        ) : s?.end === 'endless' ? (
          <b>
            A letter that’s part of its own answer. Put it in, and it’s there again, longer each time.
            This function has no type.
          </b>
        ) : s?.end === 'clash' ? (
          <b>
            {m.showT(s.at!.a)} can’t be {m.showT(s.at!.b)}. This function doesn’t fit together.
          </b>
        ) : done ? (
          <b>
            {/[a-z](?![a-z])/.test(m.neat(s!.top)) && /\b[a-h]\b/.test(m.neat(s!.top))
              ? 'Solved. The letters that are left can be anything, and that’s useful: it works for every type.'
              : 'Solved, and there’s no letter left.'}
          </b>
        ) : (
          <>Each letter is a type that we don’t know yet. Every call gives us an equation.</>
        )}
      </Say>
    </>
  )
}

// ——— One box for everything
export function OneboxSim({ set: _ }: { set: Sims['onebox'] }) {
  const [used, use] = useState<string[]>(['int', 'text']),
    [fns, more] = useState(20),
    [which, look] = useState<m.Plan>('copies'),
    [did, note] = useState({ big: false, slow: false })
  const all = m.plans.map((p) => ({ ...p, ...m.plan(p.key, used, fns) })),
    [copies, boxes] = all,
    now = all.find((a) => a.key === which)!,
    most = m.goods.length * 40 * 60
  if (used.length && copies.bytes >= boxes.bytes * 5 && !did.big) note({ ...did, big: true })
  if (used.length && boxes.time >= copies.time * 10 && !did.slow) note({ ...did, slow: true })
  const size = (b: number) => (b >= 1000 ? `${(b / 1000).toFixed(1)} KB` : `${b} B`)
  return (
    <>
      <Goal now={{ big: +did.big, slow: +did.slow }} />
      <Part name="The program uses these lists with …">
        <Row>
          {m.goods.map((g) => (
            <Toggle
              key={g.name}
              on={used.includes(g.name)}
              set={(on) => use(on ? [...used, g.name] : used.filter((u) => u !== g.name))}
            >
              {g.name}
            </Toggle>
          ))}
        </Row>
      </Part>
      <Slide
        label="Functions like “first”"
        value={fns}
        min={5}
        max={40}
        step={5}
        show={String(fns)}
        set={more}
      />
      <Side>
        <Bars
          label="Machine code"
          rows={all.map((a) => ({
            name: a.name,
            part: a.bytes / most,
            say: size(a.bytes),
            hue: 'cool',
          }))}
        />
        <Bars
          label="Time for one call"
          rows={all.map((a) => ({
            name: a.name,
            part: a.time / 12,
            say: `${a.time.toFixed(1)} ns`,
            hue: 'warm',
          }))}
        />
      </Side>
      <Pick
        label="Look at the machine code of"
        options={m.plans.map((p) => [p.key, p.like] as const)}
        value={which}
        set={look}
      />
      <Lines label="Versions of first" list={now.code.map((say) => ({ say, note: '60 B' }))} />
      <Say>
        {!used.length ? (
          <>Nobody uses these functions, so there’s nothing to make.</>
        ) : boxes.time >= copies.time * 10 ? (
          <b>
            Small values are hit hardest. Each number has to be put into a box and taken out again, for
            one look.
          </b>
        ) : copies.bytes >= boxes.bytes * 5 ? (
          <b>Five types, five times the code. That’s what makes big C++ programs slow to compile.</b>
        ) : (
          <>Blue is space, yellow is time. No way wins at both, but one comes close.</>
        )}
      </Say>
    </>
  )
}

// ——— A dog is an animal
export function WhofitsSim({ set: _ }: { set: Sims['whofits'] }) {
  const [kind, choose] = useState<m.Crate>('one'),
    [at, tap] = useState<[number, number]>([0, 1]),
    [java, old] = useState(false),
    [did, note] = useState({ reversed: false, crash: false })
  const [want, have] = [m.beasts[at[0]], m.beasts[at[1]]],
    f = m.fit(kind, want, have, java)
  return (
    <>
      <Goal now={{ reversed: +did.reversed, crash: +did.crash }} />
      <Pick
        label="What’s being handed over?"
        options={m.crates.map((c) => [c.key, c.name] as const)}
        value={kind}
        set={choose}
      />
      {kind === 'write' && (
        <Row>
          <Toggle on={java} set={old}>
            Allow it, like arrays in Java
          </Toggle>
        </Row>
      )}
      <Part name="Rows: what somebody wants. Columns: what you have.">
        <Board
          label="Who fits where"
          rows={m.beasts.map((b) => `wants ${b}`)}
          cols={[...m.beasts]}
          hot={at}
          cell={(i, j) => {
            const x = m.fit(kind, m.beasts[i], m.beasts[j], java)
            return {
              say: x.crash ? '✓ !' : x.allowed ? '✓' : '✗',
              hue: x.crash ? 'warm' : x.allowed ? 'good' : 'bad',
              name: `wants ${m.beasts[i]}, has ${m.beasts[j]}`,
            }
          }}
          tap={(i, j) => {
            tap([i, j])
            const x = m.fit(kind, m.beasts[i], m.beasts[j], java)
            if (x.crash) note({ ...did, crash: true })
            if (kind === 'take' && x.allowed && i !== j) note({ ...did, reversed: true })
          }}
        />
      </Part>
      <Say>
        <b>
          {f.crash
            ? 'The compiler lets it through, and it blows up later. '
            : f.allowed
              ? 'Fits. '
              : 'Doesn’t fit. '}
        </b>
        {f.story}
      </Say>
    </>
  )
}

// ——— Maybe there’s nothing
export function MaybenothingSim({ set: _ }: { set: Sims['maybenothing'] }) {
  const [text, write] = useState(m.boatText)
  const x = useMemo(() => m.narrow(text), [text]),
    stops = x.rows.filter((r) => r.error).length,
    lit = x.rows.filter((r) => !r.error && r.did.some((d) => 'flash' in d && d.flash > 0)).length,
    lines = text.split('\n')
  return (
    <>
      <Goal now={{ clean: +!x.troubles.length, lit }} />
      <Source code={text} set={write} wrong={x.troubles[0]?.line} />
      <Part name="What the compiler knows, line by line">
        <Lines
          label="What’s known in each line"
          list={x.seen.map((s, i) => ({
            say: (lines[s.line - 1] ?? '').trim(),
            note: s.env.length ? s.env.map(([n, v]) => `${n}: ${v}`).join(', ') : '–',
            hue: x.troubles.some((t) => t.line === s.line)
              ? 'bad'
              : s.env.some(([, v]) => v === 'int or nothing')
                ? 'warm'
                : 'good',
            key: `${s.line} ${i}`,
          }))}
        />
      </Part>
      <Part name="Eight nights. On half of them, the radio stays silent. ✗ means that the program stops.">
        <Board
          label="Eight nights"
          rows={['radio', 'lamp']}
          cols={x.rows.map((_, i) => String(i + 1))}
          cell={(i, j) => {
            const r = x.rows[j]
            if (!i) return { say: r.v ?? '–' }
            const on = r.did.reduce((n, d) => n + ('flash' in d ? d.flash : 0), 0)
            return r.error
              ? { say: '✗', hue: 'bad', name: 'stops' }
              : { say: on || '0', hue: on ? 'good' : 'warm' }
          }}
        />
      </Part>
      <Say>
        {x.troubles.length ? (
          <b>
            Line {x.troubles[0].line}: {x.troubles[0].say}.
          </b>
        ) : stops ? (
          <>The compiler is happy, but a night still goes wrong.</>
        ) : lit === 8 ? (
          <b>Nobody can forget the silent nights anymore, and the lamp shines on all eight.</b>
        ) : (
          <>It’s safe now. But on {plural(8 - lit, 'night')}, the lamp stays dark.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.boatText)} off={text === m.boatText} name="Old text" />
      </Row>
    </>
  )
}

// ——— Rules that let good programs in
const wheels = [
  {
    key: 'plus',
    name: 'a + b needs',
    options: [
      ['any', 'nothing special'],
      ['same', 'the same kind twice'],
      ['numbers', 'two numbers'],
    ],
  },
  {
    key: 'equal',
    name: 'a == b is allowed for',
    options: [
      ['any', 'whatever you like'],
      ['same', 'two of the same kind'],
      ['numbers', 'numbers only'],
    ],
  },
  {
    key: 'test',
    name: 'Behind if stands',
    options: [
      ['any', 'anything'],
      ['bool', 'only a bool'],
    ],
  },
  {
    key: 'call',
    name: 'A call has to fit in',
    options: [
      ['any', 'nothing'],
      ['count', 'number of values'],
      ['kinds', 'number and types'],
    ],
  },
  {
    key: 'set',
    name: 'A variable',
    options: [
      ['any', 'can become anything'],
      ['keeps', 'keeps its type'],
      ['never', 'never changes'],
    ],
  },
  {
    key: 'back',
    name: 'A return is needed',
    options: [
      ['any', 'never'],
      ['every', 'on every way through'],
      ['last', 'in the last line'],
    ],
  },
] as const
export function TyperulesSim({ set: _ }: { set: Sims['typerules'] }) {
  const [r, put] = useState<m.Rules>(m.loose),
    [at, look] = useState(4)
  const all = m.verdicts(r),
    caught = all.filter((a) => !a.good && a.ok).length,
    kept = all.filter((a) => a.good && a.ok).length,
    now = all[at],
    ran = useMemo(() => m.dare(now.text, 'strict'), [now.text]),
    odd = useMemo(() => m.dare(now.text, 'loose').odd, [now.text])
  return (
    <>
      <Goal now={{ caught, kept }} />
      {wheels.map((w) => (
        <Pick
          key={w.key}
          label={w.name}
          options={w.options as readonly (readonly [string, string])[]}
          value={r[w.key] as string}
          set={(v) => put({ ...r, [w.key]: v } as m.Rules)}
        />
      ))}
      <Part name="Ten programs. Tap one to look inside.">
        <Board
          label="The programs"
          rows={all.map((a) => a.name)}
          cols={['should be', 'your rules']}
          hot={[at, 1]}
          cell={(i, j) =>
            j
              ? {
                  say: all[i].say ? 'out' : 'in',
                  hue: all[i].ok ? 'good' : 'bad',
                  name: `${all[i].name}`,
                }
              : { say: all[i].good ? 'in' : 'out', name: `${all[i].name}, should it get in?` }
          }
          tap={(i) => look(i)}
        />
      </Part>
      <Lines label={now.name} list={now.text.split('\n').map((say) => ({ say }))} />
      <Result
        did={now.say ? [{ error: now.say }] : ran.error ? [...ran.did, { error: ran.error }] : ran.did}
        name={now.say ? 'Your rules stop it' : 'It gets in and runs'}
      />
      <Stats
        items={[
          ['Mistakes caught', `${caught} of 6`],
          ['Good ones let in', `${kept} of 4`],
        ]}
      />
      <Say>
        {caught === 6 && kept === 4 ? (
          <b>All ten are right. Strict enough to help, and loose enough to live with.</b>
        ) : kept < 4 ? (
          <>Too strict: a program that does nothing wrong is standing outside.</>
        ) : !now.good && !now.say && odd.length ? (
          <>In a language that doesn’t care, {odd[0]}. Would you want that?</>
        ) : (
          <>There are mistakes among them that your rules don’t see.</>
        )}
      </Say>
    </>
  )
}
