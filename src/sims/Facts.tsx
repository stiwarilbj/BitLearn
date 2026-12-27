import { useMemo, useState } from 'react'
import { Goal, Pick, plural, Reset, Row, Say, Stats, Transport, useClock } from './kit'
import { Bars } from './Rig'
import { Board, Field, Jumps, Lines, Part, Result, Side, Source, TapBoxes, Tree } from './Reef'
import type { Knot } from '../read/plan'
import type { Sims } from './model'
import { main } from './drafts'
import * as m from './know'

// ——— Is this still needed?
export function StillneededSim({ set: _ }: { set: Sims['stillneeded'] }) {
  const [text, write] = useState(m.lampText),
    [at, go] = useState(0)
  const x = useMemo(() => m.lives(text), [text]),
    ok = typeof x !== 'string',
    n = ok ? x.lines.length : 0,
    done = at >= n,
    // From the bottom up: this many lines have been read already.
    from = n - at
  const step = () => {
      if (at < n) go(at + 1)
      return at + 1 < n
    },
    [on, turn] = useClock(step, 350)
  const back = () => {
    turn(false)
    go(0)
  }
  const mine = ok ? x.names.filter((v) => !/^t\d+$/.test(v)).length : 0
  return (
    <>
      <Goal
        now={{
          width: ok && done ? x.width : 99,
          names: ok && done ? mine : 0,
          dead: ok ? x.dead.length : 9,
        }}
      />
      <Source
        code={text}
        set={(s) => {
          back()
          write(s)
        }}
      />
      {ok ? (
        <>
          <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
          <Part name="A dot means: this value will be read later. We start at the bottom.">
            <Board
              label="Whose value is needed after each line"
              rows={x.lines.map((l) => l.say)}
              cols={x.names}
              cell={(i, j) => {
                if (i < from) return undefined
                const name = x.names[j]
                if (x.dead.includes(i) && x.lines[i].say.startsWith(name + ' ='))
                  return { say: '✗', hue: 'bad', name: `${name} is never read` }
                return x.after[i].has(name)
                  ? { say: '●', hue: 'good', name: `${name} is needed` }
                  : undefined
              }}
            />
          </Part>
          <Stats
            items={[
              ['Names', String(mine)],
              ['Needed at the same time', done ? String(x.width) : '…'],
              ['Values for nobody', done ? String(x.dead.length) : '…'],
            ]}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : !at ? (
          <>To know what’s needed later, begin at the end. Step, and watch the dots.</>
        ) : !done ? (
          <>
            Whoever reads a value keeps it alive above that line. Whoever writes it ends its life there.
          </>
        ) : x.dead.length ? (
          <b>Line {x.dead[0] + 1} makes a value that nobody will ever read. It could go.</b>
        ) : (
          <b>
            {plural(mine, 'name')}, but never more than {plural(x.width, 'value')} at once. So{' '}
            {plural(x.width, 'cup')} would be enough.
          </b>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            back()
            write(m.lampText)
          }}
          off={text === m.lampText}
          name="Old text"
        />
      </Row>
    </>
  )
}

// ——— Which value arrives?
export function WhicharrivesSim({ set: _ }: { set: Sims['whicharrives'] }) {
  const [text, write] = useState(m.arriveText),
    [at, tap] = useState(6)
  const x = useMemo(() => m.arrivals(text), [text]),
    ran = useMemo(() => main(text), [text]),
    ok = typeof x !== 'string',
    uses = ok ? x : [],
    here = uses.filter((u) => u.line === at),
    most = Math.max(0, ...uses.map((u) => u.from.length)),
    from = new Set(here.flatMap((u) => u.from))
  return (
    <>
      <Goal now={{ from: ok ? most : 0 }} />
      <Source code={text} set={write} />
      {ok ? (
        <Part name="Tap a line to see where its values may come from">
          <Jumps
            list={text.split('\n').map((say, i) => ({
              say,
              hue: from.has(i + 1) ? 'good' : i + 1 === at ? 'warm' : undefined,
            }))}
            ways={here.flatMap((u) => u.from.map((f) => ({ from: f - 1, to: u.line - 1, hot: true })))}
            tap={(i) => tap(i + 1)}
          />
        </Part>
      ) : null}
      {typeof ran !== 'string' && <Result did={ran.did} name="And when it runs" />}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : !here.length ? (
          <>Line {at} doesn’t read any name. Tap another one.</>
        ) : (
          here.map((u) => (
            <span key={u.name}>
              {u.from.length === 1 ? (
                <>
                  {u.name} can only come from line {u.from[0]}.{' '}
                </>
              ) : (
                <b>
                  {u.name} may come from line {u.from.slice(0, -1).join(', ')} or {u.from.at(-1)}. The
                  compiler has to be ready for each of them.{' '}
                </b>
              )}
            </span>
          ))
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.arriveText)} off={text === m.arriveText} name="Old text" />
      </Row>
    </>
  )
}

// ——— Round and round, until nothing moves
export function RoundandroundSim({ set: _ }: { set: Sims['roundandround'] }) {
  const { fn, order, after } = useMemo(m.calmMap, []),
    [known, put] = useState<m.Known>({}),
    [visits, count] = useState(0),
    [last, note] = useState<{ n: string; moved: boolean }>()
  const quiet = m.calm(fn, known),
    front = useMemo(() => m.robot(fn, order), [fn, order]),
    back = useMemo(() => m.robot(fn, [...order].reverse()), [fn, order])
  const visit = (n: string) => {
    const now = m.visit(fn, known, n)
    note({ n, moved: now.join() !== (known[n] ?? []).join() })
    put({ ...known, [n]: now })
    count(visits + 1)
  }
  const words = (n: string) => {
    const b = fn.blocks.find((x) => x.name === n)!,
      read = m.visit(fn, {}, n),
      made = b.ins.flatMap((x) => ('to' in x && x.to && !/^t\d/.test(x.to) ? [x.to] : []))
    return [
      read.length ? `reads ${read.join(', ')}` : '',
      made.length ? `writes ${made.join(', ')}` : '',
    ].filter(Boolean)
  }
  return (
    <>
      <Goal now={{ calm: +quiet, visits: quiet ? visits : 99 }} />
      <Part name="Tap a block to visit it. It asks the blocks below what they need.">
        <TapBoxes
          boxes={fn.blocks.map((b) => ({
            name: b.name,
            lines: [
              ...words(b.name),
              known[b.name] ? `needs: ${known[b.name].join(', ') || 'nothing'}` : '?',
            ],
            to: after.get(b.name)!.map((to) => ({ to })),
          }))}
          label="The map"
          look={(b) =>
            b.name === last?.n
              ? last.moved
                ? 'warm'
                : 'bad'
              : quiet
                ? 'good'
                : known[b.name]
                  ? 'cool'
                  : undefined
          }
          tap={visit}
          name={(n) => `Visit ${n}`}
        />
      </Part>
      <Bars
        label="Visits"
        rows={[
          {
            name: 'You',
            part: Math.min(1, visits / 36),
            say: String(visits),
            hue: quiet ? 'good' : 'warm',
          },
          {
            name: 'Always from top to bottom',
            part: front.visits / 36,
            say: String(front.visits),
            hue: 'dim',
          },
          {
            name: 'Always from bottom to top',
            part: back.visits / 36,
            say: String(back.visits),
            hue: 'dim',
          },
        ]}
      />
      <Say>
        {quiet ? (
          <b>
            Calm. No visit would change anything now, so it’s the right answer, no matter in which order
            you got here.
          </b>
        ) : !last ? (
          <>What does each block need at its start? Nobody knows yet, so begin somewhere.</>
        ) : last.moved ? (
          <>{last.n} has learned something. Whoever leads to it might have to be asked again.</>
        ) : (
          <>Nothing new in {last.n}. That was a visit for nothing.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            put({})
            count(0)
            note(undefined)
          }}
          off={!visits}
        />
      </Row>
    </>
  )
}

// ——— On every road, or on some?
export function EveryroadSim({ set: _ }: { set: Sims['everyroad'] }) {
  const [f, put] = useState<m.Fork>({ B0: 'nothing', B1: 'counts', B2: 'nothing' }),
    [did, note] = useState({ risky: false, sure: false })
  const x = m.forked(f)
  if (x.some && !x.every && !did.risky) note({ ...did, risky: true })
  if (x.every && f.B0 !== 'counts' && !did.sure) note({ ...did, sure: true })
  const lines = { nothing: ['…'], counts: ['t = fog * 2'], changes: ['fog = fog + 1'] }
  const names = ['B0', 'B1', 'B2'] as const
  return (
    <>
      <Goal now={{ risky: +did.risky, sure: +did.sure }} />
      {names.map((n) => (
        <Pick
          key={n}
          label={`What ${n} does`}
          options={[
            ['nothing', 'something else'],
            ['counts', 'calculates fog * 2'],
            ['changes', 'changes fog'],
          ]}
          value={f[n]}
          set={(v) => put({ ...f, [n]: v as m.Deed })}
        />
      ))}
      <Part name="May B3 use the old result?">
        <TapBoxes
          boxes={[
            { name: 'B0', lines: lines[f.B0], to: [{ to: 'B1' }, { to: 'B2' }] },
            { name: 'B1', lines: lines[f.B1], to: [{ to: 'B3' }] },
            { name: 'B2', lines: lines[f.B2], to: [{ to: 'B3' }] },
            { name: 'B3', lines: ['flash(fog * 2)'], to: [] },
          ]}
          label="The map"
          look={(b) =>
            b.name === 'B3'
              ? x.every
                ? 'good'
                : 'bad'
              : f[b.name as 'B0'] === 'counts'
                ? 'cool'
                : f[b.name as 'B0'] === 'changes'
                  ? 'warm'
                  : undefined
          }
          tap={(n) => n !== 'B3' && put({ ...f, [n]: m.deeds[(m.deeds.indexOf(f[n as 'B0']) + 1) % 3] })}
          name={(n) => (n === 'B3' ? 'B3 asks' : `Change ${n}`)}
        />
      </Part>
      <Board
        label="What would happen"
        cols={['via B1', 'via B2']}
        rows={['fog * 2 is', 'the old result']}
        cell={(i, j) => {
          const r = x.roads[j]
          if (!i) return { say: r.real }
          return r.kept === undefined
            ? { say: 'missing', hue: 'bad' }
            : { say: r.kept, hue: r.kept === r.real ? 'good' : 'bad' }
        }}
      />
      <Say>
        {x.every ? (
          <b>
            On every road, the result is there and still fresh. B3 doesn’t have to calculate anything.
          </b>
        ) : x.some ? (
          <b>
            On one road, it’s there. On the other one, it’s missing or too old. Some roads aren’t enough,
            so B3 calculates it again.
          </b>
        ) : (
          <>On no road does a fresh result arrive. B3 has to do it.</>
        )}
      </Say>
    </>
  )
}

// ——— When in doubt, say maybe
export function MaybesignSim({ set: _ }: { set: Sims['maybesign'] }) {
  const [text, write] = useState('fog * gap - 1'),
    [given, put] = useState<Record<string, m.Signs>>({ fog: '-', gap: '+' }),
    [did, note] = useState({ vague: false, sharp: false })
  const x = useMemo(() => m.judged(text, given), [text, given]),
    ok = typeof x !== 'string'
  const sub = (k: Knot): Knot => ({
    ...k,
    sub: ok ? short(x.signs.get(k.id!) ?? '') : '',
    kids: k.kids.map(sub),
  })
  const vague = ok && x.claim === '-0+' && x.real.length === 1,
    sharp = ok && given.fog === '-0+' && /fog/.test(text) && x.claim !== '-0+'
  if (vague && !did.vague) note({ ...did, vague: true })
  if (sharp && !did.sharp) note({ ...did, sharp: true })
  return (
    <>
      <Goal now={{ vague: +did.vague, sharp: +did.sharp }} />
      {(['fog', 'gap'] as const).map((n) => (
        <Pick
          key={n}
          label={`All we know about ${n}`}
          options={[
            ['-', 'negative'],
            ['0', 'zero'],
            ['+', 'positive'],
            ['0+', 'zero or more'],
            ['-0+', 'nothing at all'],
          ]}
          value={given[n]}
          set={(v) => put({ ...given, [n]: v })}
        />
      ))}
      <Field label="Your value" value={text} set={write} max={34} />
      {ok ? (
        <>
          <Tree
            t={sub(x.tree)}
            label="The tree with signs"
            look={(d) => (x.signs.get(d.knot.id!) === '-0+' ? 'bad' : 'done')}
          />
          <Board
            label="What it says and what’s true"
            cols={['−', '0', '+']}
            rows={['says: could be', `true, in ${x.tried} tries`]}
            cell={(i, j) => {
              const c = '-0+'[j],
                yes = (i ? x.real : x.claim).includes(c)
              return yes
                ? { say: '●', hue: i || x.real.includes(c) ? 'good' : 'warm' }
                : { say: '\u00a0' }
            }}
          />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{x}.</>
        ) : vague ? (
          <b>
            It says “{m.signName[x.claim]}”, and in truth it’s always {m.signName[x.real]}. That’s too
            careful, but it isn’t a lie.
          </b>
        ) : x.claim === x.real ? (
          <>
            It says “{m.signName[x.claim]}”, and that’s exactly right. The results go from {x.low} to{' '}
            {x.high}.
          </>
        ) : (
          <>
            It says “{m.signName[x.claim]}”. The yellow dots never happened. But nothing happened that it
            hadn’t announced.
          </>
        )}
        {ok && x.zero && <b> And there may be a division by zero.</b>}
      </Say>
    </>
  )
}
const short = (s: m.Signs) => (s === '-0+' ? '?' : s === '' ? '–' : s.replace('-', '−'))

// ——— Two names, one box
export function SameboxSim({ set: _ }: { set: Sims['samebox'] }) {
  const [aim, put] = useState<m.Aim>({ p: 0, q: 1, r: 2 }),
    [at, go] = useState(0),
    [did, note] = useState({ wrong: false, luck: false })
  const x = m.through(aim),
    done = at >= m.steps.length,
    box = (list: number[][]) => (at ? list[at - 1] : [0, 0, 0])
  const step = () => {
      const n = Math.min(m.steps.length, at + 1)
      go(n)
      if (n === m.steps.length) {
        if (x.says[0] !== x.says[1]) note({ ...did, wrong: true })
        else if (x.shared) note({ ...did, luck: true })
      }
      return n < m.steps.length
    },
    [on, turn] = useClock(step, 700)
  const back = () => {
    turn(false)
    go(0)
  }
  const held = (i: number) => m.pointers.filter((p) => aim[p] === i).join(', ')
  return (
    <>
      <Goal now={{ wrong: +did.wrong, luck: +did.luck }} />
      {m.pointers.map((p) => (
        <Pick
          key={p}
          label={`${p} points to`}
          options={[
            [0, 'box A'],
            [1, 'box B'],
            [2, 'box C'],
          ].map(([v, n]) => [v, `${n}`] as [number, string])}
          value={aim[p]}
          set={(v) => {
            back()
            put({ ...aim, [p]: v })
          }}
        />
      ))}
      <Side>
        <Part name="Careful: looks into the box">
          <Lines label="The careful program" list={m.steps.map((say) => ({ say }))} hot={at - 1} />
        </Part>
        <Part name="Hasty: believes there are three boxes">
          <Lines
            label="The hasty program"
            list={['*p = 1', '*q = 2', '*r = 3', 'show(1)'].map((say) => ({ say }))}
            hot={at - 1}
          />
        </Part>
      </Side>
      <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
      <Board
        label="The boxes"
        cols={['A', 'B', 'C']}
        rows={['who points here', 'careful', 'hasty']}
        cell={(i, j) => {
          if (!i) return { say: held(j) || '–' }
          const a = box(x.careful)[j],
            b = box(x.hasty)[j]
          return { say: i === 1 ? a : b, hue: a === b ? 'good' : 'bad' }
        }}
      />
      {done && (
        <Stats
          items={[
            ['Careful shows', String(x.says[0])],
            ['Hasty shows', String(x.says[1])],
          ]}
        />
      )}
      <Say>
        {!done ? (
          <>The hasty program saves work: it knows that 1 + 2 is 3. Does it, really?</>
        ) : x.says[0] !== x.says[1] ? (
          <b>
            Different results! Two names stood for the same box, and the hasty one didn’t notice that its
            value had changed.
          </b>
        ) : x.shared ? (
          <b>Two names share a box, and it still went well. This time.</b>
        ) : (
          <>Three names, three boxes. Here, the hasty one is right, and faster.</>
        )}
      </Say>
    </>
  )
}

// ——— A warning before it happens
export function SevenwarningsSim({ set: _ }: { set: Sims['sevenwarnings'] }) {
  const [text, write] = useState(m.quietText)
  const x = useMemo(() => m.warnings(text), [text]),
    ran = useMemo(() => main(text), [text]),
    ok = typeof x !== 'string',
    kinds = new Set(ok ? x.map((w) => w.kind) : [])
  return (
    <>
      <Goal now={{ kinds: kinds.size }} />
      <Source code={text} set={write} lit={ok ? x.map((w) => w.line) : []} />
      <Part name="Warnings">
        <Lines
          label="Warnings"
          list={
            ok
              ? x.length
                ? x.map((w) => ({ say: w.say, note: `line ${w.line}`, hue: 'warm' as const }))
                : [{ say: 'None. How boring.', hue: 'good' as const }]
              : [{ say: x, hue: 'bad' as const }]
          }
        />
      </Part>
      <Part name="Your collection">
        <Lines
          label="Kinds of warnings"
          list={m.warnKinds.map(([k, say]) => ({
            say: `${kinds.has(k) ? '✓' : '·'} ${say}`,
            hue: kinds.has(k) ? 'good' : undefined,
          }))}
        />
      </Part>
      {typeof ran !== 'string' && <Result did={ran.did} name="And still, it runs" />}
      <Say>
        {!ok ? (
          <>It has to be a program that runs.</>
        ) : kinds.size >= 4 ? (
          <b>
            {kinds.size} kinds of warnings in one program that runs without an error. Beautifully bad.
          </b>
        ) : (
          <>None of this is forbidden. But nobody writes it on purpose, so it’s worth a hint.</>
        )}
      </Say>
      <Row>
        <Reset run={() => write(m.quietText)} off={text === m.quietText} name="Old text" />
      </Row>
    </>
  )
}
