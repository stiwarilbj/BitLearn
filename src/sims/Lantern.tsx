import { useMemo, useState } from 'react'
import { ArrowDown, Trash2 } from 'lucide-react'
import {
  Count,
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
import { Bars, flip, Plot } from './Rig'
import { Lamp, Lines, Outline, Part, Pile, Result, Side, Source, TapTree, Words } from './Reef'
import type { Sims } from './model'
import * as m from './light'
import { compile } from '../run/minnow'
import { print, shown } from '../run/minnow/draft'
import { runCode, spell } from '../run/minnow/machine'
import { whole } from '../run/minnow/tree'

// ——— The lamp can’t read
export function LampwordsSim({ set: _ }: { set: Sims['lampwords'] }) {
  const [list, put] = useState<m.Card[]>([]),
    [at, pick] = useState(-1),
    [shows, step] = useState(0)
  const run = m.lantern(list),
    right = m.sameFilm(run.film, m.wished) && run.over,
    now = list[at]
  const change = (next: m.Card[], spot = at) => {
    put(next)
    pick(spot)
    step(0)
  }
  const [on, turn] = useClock(() => {
    if (shows >= run.path.length) return false
    step((n) => n + 1)
  }, 260)
  return (
    <>
      <Goal now={{ same: +right, lines: list.length || 99 }} />
      <Part name="Nel wants to see this">
        <Lamp film={m.wished} />
      </Part>
      <Part name="Your program does this">
        {run.film.length ? <Lamp film={run.film} /> : <p>It’s still dark.</p>}
      </Part>
      <Row>
        {m.cards.map((c) => (
          <Do
            key={c.name}
            label={'Add ' + c.name}
            run={() => change([...list, c.make()], list.length)}
            off={list.length >= 14}
          >
            {c.name}
          </Do>
        ))}
      </Row>
      {!!list.length && (
        <Lines
          label="Your program. Tap a line to change it."
          numbers={false}
          list={list.map((c, i) => ({ say: `${i + 1}  ${m.face(c)}` }))}
          hot={on ? run.path[shows - 1] : at}
          tap={(i) => pick(i)}
        />
      )}
      {now && (
        <Row>
          {'n' in now && (
            <Count
              label={now.op === 'again' ? 'to line' : now.op === 'count' ? 'start at' : 'beats'}
              value={now.n}
              max={now.op === 'again' ? list.length : 9}
              set={(n) => change(list.map((c, i) => (i === at ? ({ ...c, n } as m.Card) : c)))}
            />
          )}
          <Do
            run={() =>
              change(
                list.filter((_, i) => i !== at),
                -1,
              )
            }
          >
            <Trash2 />
            Remove line {at + 1}
          </Do>
          <Do
            run={() => {
              step(0)
              turn(true)
            }}
            off={on}
          >
            Watch it
          </Do>
        </Row>
      )}
      <Say>
        {right ? (
          list.length <= 5 ? (
            <b>
              {plural(list.length, 'line')} for twelve changes of light. The machine still can’t read,
              but it can count.
            </b>
          ) : (
            <>That’s the right light. Now let the machine count, so that you don’t have to.</>
          )
        ) : !run.over ? (
          <b>This never ends. The count has to get smaller somewhere between the two jumps.</b>
        ) : list.length ? (
          <>Every line does one tiny thing. There’s no word for “six times”.</>
        ) : (
          <>Add a card. The machine starts at line 1 and works its way down.</>
        )}
      </Say>
    </>
  )
}

// ——— Read it out, or write it down
export function ReadorwriteSim({ set: _ }: { set: Sims['readorwrite'] }) {
  const [job, choose] = useState<m.Job>('blink'),
    [runs, often] = useState(2),
    [every, change] = useState(1)
  const t = m.twoWays(job, runs, every),
    most = Math.max(t.read, t.write),
    line = (f: (n: number) => number) => Array.from({ length: 41 }, (_, i) => f((i * 60) / 40))
  return (
    <>
      <Goal now={{ runs, win: +(t.write < t.read), fresh: +(every === 1), fog: +(job === 'fog') }} />
      <Pick
        label="Program"
        options={Object.entries(m.jobs).map(([k, j]) => [k as m.Job, j.name] as const)}
        value={job}
        set={choose}
      />
      <Slide label="Runs per night" value={runs} set={often} min={1} max={60} />
      <Pick
        label="Nel changes it"
        options={[
          [1, 'every night'],
          [7, 'once a week'],
          [365, 'once a year'],
        ]}
        value={every}
        set={change}
      />
      <Bars
        label="Beats of the machine per night"
        rows={[
          {
            name: 'Read out',
            part: t.read / most,
            say: Math.round(t.read).toLocaleString('en-US'),
            hue: t.read <= t.write ? 'good' : 'warm',
          },
          {
            name: 'Written down',
            part: t.write / most,
            say: Math.round(t.write).toLocaleString('en-US'),
            hue: t.write < t.read ? 'good' : 'warm',
          },
        ]}
      />
      <Plot
        label="Work per night, depending on how often the program runs"
        h={150}
        rows={[
          { name: 'Read out', at: line((n) => t.aloud * n), hue: 'warm' },
          { name: 'Written down', at: line((n) => t.quick * n + t.once / every), hue: 'cool' },
        ]}
        now={runs / 60}
        from="0 runs"
        to="60 runs"
      />
      <Stats
        items={[
          ['Reading it out once', t.aloud.toLocaleString('en-US')],
          ['Translating it once', t.once.toLocaleString('en-US')],
          ['Running the translation', t.quick.toLocaleString('en-US')],
        ]}
      />
      <Say>
        {t.write < t.read ? (
          <>
            Translating costs {t.once.toLocaleString('en-US')} beats, and then every run is{' '}
            <b>{(t.aloud / t.quick).toFixed(1)} times</b> as quick.
          </>
        ) : (
          <>
            The program doesn’t run often enough. By the time it’s translated, it’s been read out
            already.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Six desks in a row
const desks = ['Words', 'Tree', 'Names', 'Draft', 'Better draft', 'Machine'] as const
const startSix = `let long = 2 + 2
let pause = long / 4

repeat 3 {
  flash(long)
  dark(pause)
}`
export function SixdesksSim({ set: _ }: { set: Sims['sixdesks'] }) {
  const [code, write] = useState(startSix),
    [desk, go] = useState(0),
    [line, light] = useState(0)
  const made = useMemo(() => compile(code), [code]),
    bad = made.troubles[0],
    ran = useMemo(() => (made.code ? runCode(made.code, 20_000) : undefined), [made])
  const drafts = made.draft?.reduce((n, f) => n + f.blocks.reduce((k, b) => k + b.ins.length + 1, 0), 0),
    words = made.code?.filter((c) => c.w !== 'at').length
  const text = (d: typeof made.draft) =>
    d!.flatMap((f) =>
      f.blocks.flatMap((b) => [
        { say: b.name + ':', line: -1 },
        ...[...b.ins, b.end].map((x) => ({
          say:
            '  ' +
            print([{ ...f, blocks: [{ ...b, ins: [], end: x as typeof b.end }] }], false).split(
              '\n  ',
            )[1],
          line: x.line,
        })),
      ]),
    )
  const hue = (n: number) => (line && n === line ? ('warm' as const) : undefined)
  return (
    <>
      <Goal
        now={{ words: bad ? 0 : made.tree.tokens.length - 1, machine: words ?? 99, desk: desk + 1 }}
      />
      <Source code={code} was={startSix} set={write} lit={line ? [line] : []} wrong={bad?.line} />
      <Pick
        label="Look over the shoulder at desk"
        options={desks.map((d, i) => [i, `${i + 1} ${d}`] as const)}
        value={desk}
        set={go}
      />
      <Slide
        label="Follow line"
        value={line}
        max={code.split('\n').length}
        set={light}
        show={line ? String(line) : 'none'}
      />
      {bad ? (
        <Say>
          <b>
            Line {bad.line}: {bad.say}.
          </b>{' '}
          {bad.hint} Nothing goes past the desk that found it.
        </Say>
      ) : (
        <Side>
          <Part name={`On desk ${desk + 1}: ${desks[desk]}`}>
            {desk === 0 && (
              <Words
                label="The words of the program"
                list={made.tree.tokens
                  .filter((t) => !line || t.line === line)
                  .filter((t) => t.kind !== 'end')}
              />
            )}
            {desk === 1 && (
              <Outline t={whole(made.tree)} hot={(k) => !!line && lineOf(made, k.id) === line} />
            )}
            {desk === 2 && (
              <Lines
                label="Names, their types and where they’re used"
                list={made.info!.things.map((t) => ({
                  say: `${t.name}: ${t.type}`,
                  note: `line ${t.line}, used ${plural(t.uses.length, 'time')}`,
                  hue: hue(t.line),
                }))}
              />
            )}
            {(desk === 3 || desk === 4) && (
              <Lines
                label={desks[desk]}
                list={text(desk === 3 ? made.draft : made.better).map((l) => ({
                  say: shown(l.say),
                  hue: hue(l.line),
                }))}
              />
            )}
            {desk === 5 && (
              <Lines
                label="Lantern’s words"
                list={made.code!.map((c) => ({
                  say: (c.w === 'at' ? '' : '  ') + spell(c),
                  hue: c.w === 'at' ? undefined : hue(c.line),
                }))}
              />
            )}
          </Part>
          <Result name="The lamp" did={ran!.did} />
        </Side>
      )}
      {!bad && (
        <Stats
          items={[
            ['Words', made.tree.tokens.length - 1],
            ['Steps in the draft', drafts],
            ['Machine words', words],
          ]}
        />
      )}
    </>
  )
}
const lineOf = (made: ReturnType<typeof compile>, id?: number) => {
  if (id === undefined) return 0
  const find = (x: unknown): number => {
    if (!x || typeof x !== 'object') return 0
    const o = x as { id?: number; line?: number }
    if (o.id === id && o.line) return o.line
    for (const v of Object.values(x)) {
      const l = find(v)
      if (l) return l
    }
    return 0
  }
  return find(made.tree.body)
}

// ——— Different words, same light
export function SamelightSim({ set: _ }: { set: Sims['samelight'] }) {
  const [code, write] = useState(m.first),
    [at, pick] = useState(5)
  const r = useMemo(() => m.sameLight(code), [code]),
    same = r.rows.filter((x) => x.same).length,
    steps = r.rows.find((x) => x.turns === 20)?.steps ?? 0,
    now = r.rows[at]
  return (
    <>
      <Goal now={{ same, steps: steps || 999 }} />
      <Side wide={230}>
        <Part name="Nel’s program">
          <Lines label="Nel’s program" list={m.first.split('\n').map((say) => ({ say }))} />
        </Part>
        <Part name="Your version of it">
          <Source code={code} was={m.first} set={write} wrong={r.error?.line} />
        </Part>
      </Side>
      {r.error ? (
        <Say>
          <b>Line {r.error.line}:</b> {r.error.say}
        </Say>
      ) : (
        <>
          <div className="rf-tries" role="group" aria-label="Try it with other numbers of turns">
            {r.rows.map((x, i) => (
              <button
                key={x.turns}
                className={x.same ? 'good' : 'bad'}
                aria-pressed={i === at}
                aria-label={`turns = ${x.turns}, ${x.same ? 'same light' : 'different light'}`}
                onClick={() => pick(i)}
              >
                {x.turns}
              </button>
            ))}
          </div>
          {now && (
            <Side>
              <Result name={`Nel’s, with turns = ${now.turns}`} did={now.want} />
              <Result name="Yours" did={now.got} />
            </Side>
          )}
          <Stats
            items={[
              ['Same answer', `${same} of ${r.rows.length}`],
              ['Machine steps with 20 turns', steps],
            ]}
          />
          <Say>
            {same < r.rows.length ? (
              <>
                With turns = <b>{r.rows.find((x) => !x.same)!.turns}</b>, somebody on a ship would
                notice.
              </>
            ) : steps < 20 ? (
              <b>
                {steps} steps instead of {m.firstSteps}. The loop is gone, and nobody could tell the
                difference.
              </b>
            ) : (
              <>Both do the same, step by step. Can you get there with less work?</>
            )}
          </Say>
        </>
      )}
      <Row>
        <Reset run={() => write(m.first)} off={code === m.first} />
      </Row>
    </>
  )
}

// ——— Meet in the middle
const tongues = ['Minnow', 'Odo’s Basic', 'Pia’s Lisp', 'Net', 'Kelp', 'Tern']
const irons = ['Lantern', 'Beacon', 'a laptop', 'a phone', 'a browser', 'a watch']
export function MeetmiddleSim({ set: _ }: { set: Sims['meetmiddle'] }) {
  const [l, more] = useState(1),
    [k, grow] = useState(1),
    [shared, meet] = useState(false),
    [wishes, ask] = useState(0)
  const w = m.middle(l, k, wishes),
    x = (i: number, n: number) => 200 + (i - (n - 1) / 2) * 66,
    lines = shared
      ? [
          ...Array.from({ length: l }, (_, i) => [x(i, l), 42, 200, 86]),
          ...Array.from({ length: k }, (_, i) => [200, 118, x(i, k), 162]),
        ]
      : Array.from({ length: l * k }, (_, i) => [x(i % l, l), 42, x(Math.floor(i / l), k), 162])
  return (
    <>
      <Goal now={{ languages: l, machines: k, shared: +shared, saved: w.direct - w.shared }} />
      <Row>
        <Count label="Languages" value={l} set={more} max={6} />
        <Count label="Machines" value={k} set={grow} max={6} />
      </Row>
      <Toggle on={shared} set={meet}>
        Everybody meets at one shared draft
      </Toggle>
      <Count label="Improvements everybody wants" value={wishes} min={0} max={4} set={ask} />
      <svg
        className="rf-middle"
        viewBox="0 0 400 204"
        role="img"
        aria-label={`${plural(l, 'language')} and ${plural(k, 'machine')}, joined by ${plural(lines.length, 'translation')}`}
      >
        {lines.map((p, i) => (
          <path key={i} d={`M${p[0]} ${p[1]}L${p[2]} ${p[3]}`} />
        ))}
        {tongues.slice(0, l).map((n, i) => (
          <g key={n} className="cool">
            <rect x={x(i, l) - 31} y={16} width={62} height={26} rx={8} />
            <text x={x(i, l)} y={33}>
              {n.split(' ').at(-1)}
            </text>
          </g>
        ))}
        {irons.slice(0, k).map((n, i) => (
          <g key={n} className="warm">
            <rect x={x(i, k) - 31} y={162} width={62} height={26} rx={8} />
            <text x={x(i, k)} y={179}>
              {n.split(' ').at(-1)}
            </text>
          </g>
        ))}
        {shared && (
          <g className="violet">
            <rect x={150} y={86} width={100} height={32} rx={10} />
            <text x={200} y={107}>
              the draft
            </text>
          </g>
        )}
      </svg>
      <Bars
        label="Weeks of work"
        rows={[
          {
            name: 'Direct',
            part: w.direct / Math.max(w.direct, w.shared),
            say: plural(w.direct, 'week'),
            hue: w.direct <= w.shared ? 'good' : 'bad',
          },
          {
            name: 'With a draft',
            part: w.shared / Math.max(w.direct, w.shared),
            say: plural(w.shared, 'week'),
            hue: w.shared < w.direct ? 'good' : 'bad',
          },
        ]}
      />
      <Say>
        {w.direct <= w.shared ? (
          <>
            For {w.pairs === 1 ? 'one pair' : `${w.pairs} pairs`}, a direct translation is less work. A
            shared draft has to pay for itself first.
          </>
        ) : (
          <>
            {w.pairs} compilers, or {l} {l === 1 ? 'front' : 'fronts'}, one draft and {k}{' '}
            {k === 1 ? 'back' : 'backs'}. That saves <b>{plural(w.direct - w.shared, 'week')}</b>
            {wishes ? ', and each improvement is written once.' : '.'}
          </>
        )}
      </Say>
    </>
  )
}

// ——— A compiler that compiles itself
export function ClimbladderSim({ set: _ }: { set: Sims['climbladder'] }) {
  const [tools, put] = useState<m.Tool[]>([m.byHand]),
    [text, choose] = useState<m.Text>('plain'),
    [at, pick] = useState(0),
    [note, tell] = useState('')
  const last = tools.at(-1)!,
    prev = tools.at(-2),
    same = tools.length > 2 && m.alike(last, prev!)
  return (
    <>
      <Goal
        now={{
          same: +same,
          fancy: +(same && last.from.startsWith('version 2')),
          built: tools.length - 1,
        }}
      />
      <Pick
        label="Translate this text"
        options={(Object.keys(m.texts) as m.Text[]).map(
          (k) => [k, k === 'plain' ? 'Version 1' : 'Version 2'] as const,
        )}
        value={text}
        set={choose}
      />
      <Lines
        label="The text to translate"
        list={[{ say: m.texts[text].name, note: m.texts[text].say, hue: 'cool' }]}
      />
      <Pick
        label="With this compiler"
        options={tools.map((t, i) => [i, t.name] as const)}
        value={at}
        set={pick}
      />
      <Row>
        <Do
          main
          off={tools.length > 7}
          run={() => {
            const t = m.build(text, tools[at], tools.length)
            if (typeof t === 'string') return tell(t)
            put([...tools, t])
            pick(tools.length)
            tell('')
          }}
        >
          Translate
        </Do>
        <Reset
          run={() => {
            put([m.byHand])
            pick(0)
            choose('plain')
            tell('')
          }}
          off={tools.length === 1}
        />
      </Row>
      <Lines
        label="All compilers so far"
        list={tools.map((t, i) => ({
          say: `${t.name}  ${t.from}`,
          note: `${t.quick ? 'works quickly' : 'works slowly'}, ${t.makesQuick ? 'makes quick programs' : 'makes slow programs'}`,
          hue: same && i >= tools.length - 2 ? 'good' : t.quick && t.makesQuick ? 'warm' : undefined,
        }))}
        hot={at}
      />
      <Say>
        {note ? (
          <b>{note}</b>
        ) : same ? (
          <b>
            {last.name} and {prev!.name} are the same, bit for bit. The compiler has built itself, and C0
            can go into a museum.
          </b>
        ) : tools.length === 1 ? (
          <>
            C0 was written by hand, in machine words. It’s slow, and it only knows the simplest Minnow.
          </>
        ) : !last.quick ? (
          <>
            {last.name} makes quick programs, but it’s slow itself, because a slow maker made it. What if
            it translated its own text?
          </>
        ) : (
          <>
            {last.name} is quick now. To be sure that nothing is wrong, let it translate its own text
            once more.
          </>
        )}
      </Say>
    </>
  )
}

// ——— A whole compiler, small enough to hold
const wheels: { key: m.Wheel; name: string; say: string }[] = [
  { key: 'strength', name: 'Forget which signs are stronger', say: 'the desk that builds the tree' },
  { key: 'brackets', name: 'Drop all brackets', say: 'the desk that cuts words' },
  { key: 'order', name: 'Write the right side first', say: 'the desk that writes the code' },
]
export function TinycompilerSim({ set: _ }: { set: Sims['tinycompiler'] }) {
  const [text, write] = useState('2 + 3 * 4'),
    [out, take] = useState<m.Wheel[]>([]),
    [at, go] = useState(0)
  const r = m.pocket(text, out),
    done = at >= r.code.length
  const [on, turn] = useClock(() => {
    if (at >= r.code.length) return false
    go(at + 1)
  }, 700)
  const fresh = () => {
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal
        now={{
          result: r.wrong ? -999 : r.result,
          broken: out.length,
          done: +(done && !r.wrong),
          first: +(text.replace(/\s/g, '') === '2+3*4'),
        }}
      />
      <label className="rf-field">
        <span>A sum</span>
        <input
          value={text}
          aria-label="A sum"
          spellCheck={false}
          maxLength={34}
          onChange={(e) => {
            write(e.target.value)
            fresh()
          }}
        />
      </label>
      <div className="rf-chain">
        <Part name="1 Words">
          <Words
            label="Words"
            list={r.words.map((w) => ({
              text: w,
              kind: /\d/.test(w) ? ('number' as const) : ('sign' as const),
            }))}
          />
        </Part>
        <ArrowDown aria-hidden />
        <Part name="2 Tree">
          <TapTree
            t={r.tree}
            label="The tree of the sum"
            name={(k) => 'Part ' + k.name}
            tap={() => {}}
          />
        </Part>
        <ArrowDown aria-hidden />
        <Side wide={150}>
          <Part name="3 Code">
            <Lines
              label="Code for a machine with a pile"
              short
              list={r.code.map((say, i) => ({ say, hue: i < at ? 'dim' : undefined }))}
              hot={at - 1}
            />
          </Part>
          <Part name="4 The pile">
            <Pile label="The pile" list={at ? r.piles[at - 1] : []} hue="warm" />
          </Part>
        </Side>
      </div>
      <Transport
        on={on}
        turn={turn}
        step={() => go(at + 1)}
        reset={fresh}
        done={done}
        fresh={!at}
        play="Run"
      />
      <Row>
        {wheels.map((w) => (
          <Toggle
            key={w.key}
            on={out.includes(w.key)}
            set={() => {
              take(flip(out, w.key))
              fresh()
            }}
          >
            {w.name}
          </Toggle>
        ))}
      </Row>
      <Say>
        {r.wrong ? (
          <b>{r.wrong}</b>
        ) : done ? (
          <>
            {text.trim()} gives <b>{r.result}</b>
            {out.length
              ? `. Something is off at ${wheels
                  .filter((w) => out.includes(w.key))
                  .map((w) => w.say)
                  .join(' and ')}, and everybody after it did a perfect job with the wrong paper.`
              : '. Four small programs, each no longer than this page.'}
          </>
        ) : (
          <>Step through the code. Numbers go on the pile, and every sign takes two and puts one back.</>
        )}
      </Say>
    </>
  )
}
