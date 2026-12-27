import { useState } from 'react'
import { ArrowRight, ArrowUp, Check, Sparkles, TriangleAlert, Users, X } from 'lucide-react'
import {
  Count,
  Do,
  Goal,
  paint,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
} from './kit'
import { Facts, Movers } from './Cast'
import { shade } from '../read/Strings'
import type { Sims } from './model'
import type { Machine } from './litmus'
import * as m from './below'

const Text = (p: {
  x: number
  y: number
  size?: number
  hue?: string
  end?: 'start' | 'middle' | 'end'
  children: string
}) => (
  <text
    x={p.x}
    y={p.y}
    textAnchor={p.end ?? 'middle'}
    fontSize={p.size ?? 13}
    fontWeight={700}
    style={{ fill: p.hue ?? 'var(--ink)' }}
  >
    {p.children}
  </text>
)
const dark = '#15171b'

// ——— Everyone has a notepad
export function NotepadsSim({ set: _ }: { set: Sims['notepads'] }) {
  const [s, go] = useState(m.night),
    [fence, sure] = useState(false),
    [crashes, bang] = useState(0),
    [safe, fine] = useState(0)
  const over = s.at.every((a) => a === 2)
  const move = (next: m.Night) => {
    go(next)
    if (next.at.every((a) => a === 2) && !over) {
      if (m.crash(next)) bang(crashes + 1)
      else if (fence) fine(safe + 1)
    }
  }
  return (
    <>
      <Goal now={{ crashes, safe }} />
      <Toggle
        on={fence}
        set={(v) => {
          sure(v)
          go(m.night())
        }}
      >
        Empty the notepad before looking
      </Toggle>
      <Stage
        h={176}
        label={`On the board: ${
          s.sign
            .map((on, i) => (on ? m.two[i] : ''))
            .filter(Boolean)
            .join(' and ') || 'nothing'
        }. ${m.two.map((n, i) => `${n}’s notepad is ${s.pad[i] ? 'full' : 'empty'}.`).join(' ')}`}
      >
        <rect
          x={132}
          y={30}
          width={136}
          height={104}
          rx={8}
          fill="var(--shade)"
          stroke="var(--ink)"
          strokeWidth={2.4}
        />
        <Text x={200} y={22}>
          The board
        </Text>
        {m.two.map((name, i) => (
          <g key={name}>
            <rect
              x={144}
              y={42 + i * 44}
              width={112}
              height={36}
              rx={6}
              fill={s.sign[i] ? shade(name) : 'none'}
              stroke={s.sign[i] ? dark : 'var(--line)'}
              strokeWidth={2.2}
              strokeDasharray={s.sign[i] ? undefined : '5 5'}
            />
            <Text x={200} y={65 + i * 44} size={12.5} hue={s.sign[i] ? dark : 'var(--dim)'}>
              {s.sign[i] ? `${name} is on` : 'no sign'}
            </Text>
            <g transform={`translate(${i ? 304 : 14} 44)`}>
              <Text x={41} y={-8}>
                {name}
              </Text>
              <rect
                width={82}
                height={62}
                rx={6}
                fill={s.pad[i] ? '#fff4d1' : 'var(--shade)'}
                stroke="var(--ink)"
                strokeWidth={2.2}
              />
              {[14, 29, 44, 59, 74].map((x) => (
                <circle
                  key={x}
                  cx={x - 3}
                  cy={0}
                  r={3}
                  fill="var(--bg)"
                  stroke="var(--ink)"
                  strokeWidth={1.6}
                />
              ))}
              <Text x={41} y={36} size={12.5} hue={s.pad[i] ? dark : 'var(--dim)'}>
                {s.pad[i] ? `“${name} is on”` : 'empty'}
              </Text>
              <Text x={41} y={86} size={12.5} hue={s.saw[i] === false ? '#e2583c' : 'var(--soft)'}>
                {s.saw[i] === null ? '' : s.saw[i] ? 'stays outside' : 'goes on stage'}
              </Text>
            </g>
          </g>
        ))}
        {m.crash(s) && (
          <Text x={200} y={164} size={16} hue="#e2583c">
            Crash! Both are on stage.
          </Text>
        )}
      </Stage>
      <Movers
        go={(i) => move(i < 2 ? m.act(s, i, fence) : m.carry(s, i - 2))}
        list={[
          ...m.two.map((name, i) => ({
            name,
            off: s.at[i] > 1 || m.blocked(s, i, fence),
            next: [
              'Write down my sign',
              m.blocked(s, i, fence) ? 'Waits for the note' : 'Look at the board',
              'Done',
            ][s.at[i]],
          })),
          ...m.two.map((name, i) => ({
            name: `${name}’s note`,
            off: !s.pad[i],
            next: s.pad[i] ? 'Bring it to the board' : 'Nothing to bring',
          })),
        ]}
      />
      <Stats
        items={[
          ['Crashes', crashes],
          ['Safe nights with an empty notepad', safe],
        ]}
      />
      <Row>
        <Reset run={() => go(m.night())} name="Next night" />
      </Row>
      <Say>
        {over ? (
          m.crash(s) ? (
            <b>
              Both have done everything right: first the sign, then the look. But both signs were still
              on a notepad when the other one looked.
            </b>
          ) : fence ? (
            <b>
              Whoever looks has already hung up their own sign. So at least one of the two sees the other
              one’s, in every order.
            </b>
          ) : (
            <>It went well this time. Whether it does depends on when the notes arrive.</>
          )
        ) : (
          s.log || (
            <>Both follow the same rule: first write down your own sign, then look for the other one.</>
          )
        )}
      </Say>
    </>
  )
}

// ——— Somebody tidied up your lines
export function ReorderSim({ set: _ }: { set: Sims['reorder'] }) {
  const [order, sort] = useState(m.lines.map((l) => l.id)),
    [atomic, tie] = useState(false)
  const trips = m.trips(order),
    missing = m.missing(order)
  return (
    <>
      <Goal now={{ trips, missing: missing.length, atomic: +atomic }} />
      <Toggle
        on={atomic}
        set={(v) => {
          tie(v)
          sort(m.lines.map((l) => l.id))
        }}
      >
        Mark <code>ready</code> as the one others wait for
      </Toggle>
      <ol className="ct-lines ct-tidy">
        {order.map((id, i) => {
          const l = m.lines.find((x) => x.id === id)!,
            may = m.maySwap(order, i, atomic)
          return (
            <li key={id} className={missing.includes(id) ? 'bad' : ''}>
              <button
                className="up"
                disabled={!may}
                aria-label={`Move ${id} up`}
                onClick={() =>
                  sort(order.map((x, k) => (k === i - 1 ? id : k === i ? order[i - 1] : x)))
                }
              >
                <ArrowUp aria-hidden />
              </button>
              <p>
                <code>{l.code}</code>
                <small style={{ background: paint(l.drawer === 'A' ? 1 : 0) }}>drawer {l.drawer}</small>
              </p>
            </li>
          )
        })}
      </ol>
      <Row>
        <Do main run={() => sort(m.tidy(atomic))}>
          <Sparkles /> Let the compiler tidy up
        </Do>
        <Reset run={() => sort(m.lines.map((l) => l.id))} />
      </Row>
      <Stats
        items={[
          ['Trips to a drawer', trips],
          ['Mara sees', 'all 4 lines'],
          ['Ivo is missing', missing.length ? missing.join(', ') : 'nothing'],
        ]}
      />
      <Say>
        {missing.length ? (
          <>
            For Mara, nothing has changed: in the end, all four are written. But Ivo starts as soon as{' '}
            <code>ready</code> is there, and at that moment, {m.missingWords(missing)} still missing.
          </>
        ) : atomic && trips <= 2 ? (
          <b>
            Still tidy, still only two trips. But now nothing may slip past <code>ready</code>, and Ivo
            always finds everything.
          </b>
        ) : atomic ? (
          <>
            Now <code>ready</code> has to stay behind everything that was written before it. The other
            three may still change places.
          </>
        ) : (
          <>
            None of these lines needs one of the others. So as far as Mara is concerned, they may stand
            in any order. Every change of drawers takes time.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Finished, and everything before it too
const outs: Record<m.Tie, string[]> = {
  plain: ['letter = "…"', 'price = 12', 'ready = 1'],
  tied: ['letter = "…"', 'price = 12', 'ready.store(1, release)'],
  fence: ['letter = "…"', 'price = 12', 'fence()', 'ready = 1'],
}
const backs: Record<m.Tie, string[]> = {
  plain: ['if ready:', '  read(letter)', '  read(price)'],
  tied: ['if ready.load(acquire):', '  read(letter)', '  read(price)'],
  fence: ['if ready:', '  fence()', '  read(letter)', '  read(price)'],
}
export function HappensSim({ set: _ }: { set: Sims['happens'] }) {
  const [out, write] = useState<m.Tie>('plain'),
    [back, look] = useState<m.Tie>('plain'),
    [machine, use] = useState<Machine>('intel')
  const r = m.letter(out, back, machine),
    phone = machine === 'arm',
    ways = [
      [1, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ]
  return (
    <>
      <Goal now={{ bad: r.bad, phone: +phone, cost: r.cost }} />
      <Pick
        label="What does it run on?"
        value={machine}
        set={use}
        options={[
          ['textbook', 'Textbook'],
          ['intel', 'Laptop (Intel, AMD)'],
          ['arm', 'Phone (ARM)'],
        ]}
      />
      <div className="ct-tie">
        {[
          { name: 'Mara', lines: outs[out], hot: out !== 'plain' },
          { name: 'Ivo', lines: backs[back], hot: back !== 'plain' },
        ].map((c, i) => (
          <section key={c.name} style={{ borderTopColor: shade(c.name) }}>
            <h4>{c.name}</h4>
            {c.lines.map((l) => (
              <code key={l} className={/ready|fence/.test(l) ? (c.hot ? 'hot' : 'key') : ''}>
                {l}
              </code>
            ))}
            {!i && (
              <ArrowRight aria-hidden className={out !== 'plain' && back !== 'plain' ? 'on' : ''} />
            )}
          </section>
        ))}
      </div>
      <Pick
        label="How does Mara say “ready”?"
        value={out}
        set={write}
        options={[
          ['plain', 'Just write it'],
          ['tied', 'Release'],
          ['fence', 'Fence first'],
        ]}
      />
      <Pick
        label="How does Ivo look for it?"
        value={back}
        set={look}
        options={[
          ['plain', 'Just read it'],
          ['tied', 'Acquire'],
          ['fence', 'Fence after it'],
        ]}
      />
      <ul className="ct-seen">
        {ways.map(([a, b]) => {
          const can = r.seen.some((x) => x.letter === a && x.price === b),
            good = a && b
          return (
            <li key={`${a}${b}`} className={can ? (good ? 'good' : 'bad') : 'none'}>
              {can ? good ? <Check /> : <TriangleAlert /> : <X />}
              <span>
                {a ? 'letter' : 'no letter'}, {b ? 'price' : 'no price'}
              </span>
              <small>{can ? 'can happen' : 'never'}</small>
            </li>
          )
        })}
      </ul>
      <Stats
        items={[
          ['Bad results that can happen', r.bad],
          ['Cost', r.cost],
        ]}
      />
      <Say>
        {r.bad ? (
          out === 'plain' && back === 'plain' ? (
            <>Ivo sees “ready”, but on a phone, the letter or the price may still be on its way.</>
          ) : (
            <>
              Only one of the two keeps to the agreement. It takes both: one who says “everything before
              this”, and one who says “nothing before that”.
            </>
          )
        ) : phone && r.cost <= 2 ? (
          <b>
            Release and acquire make a pair. Whoever sees “ready” also sees everything that was written
            before it, and it costs less than two fences.
          </b>
        ) : phone ? (
          <>It’s right, but a fence stops everything, and that costs more than necessary.</>
        ) : (
          <>
            On this computer, the bug can’t show up. That’s the nasty part: you’d test it, it would work,
            and then somebody runs it on a phone.
          </>
        )}
      </Say>
    </>
  )
}

// ——— Try, and try again
export function CasloopSim({ set: _ }: { set: Sims['casloop'] }) {
  const [people, hire] = useState(3),
    [r, go] = useState(() => m.race(3)),
    [seen, note] = useState({ worst: 0, best: 99 })
  const over = r.done.every(Boolean)
  const move = (next: m.Race) => {
    go(next)
    if (next.done.every(Boolean) && !over)
      note({ worst: Math.max(seen.worst, next.fails), best: Math.min(seen.best, next.fails) })
  }
  const start = (n: number) => {
    hire(n)
    go(m.race(n))
    if (n !== people) note({ worst: 0, best: 99 })
  }
  return (
    <>
      <Goal now={{ people, ...seen }} />
      <Count label="People who count" value={people} min={2} max={5} set={start} />
      <p className="ct-wall">
        <span>On the wall</span>
        <b>{r.value}</b>
      </p>
      <Movers
        go={(i) => move(m.attempt(r, i))}
        list={r.saw.map((saw, i) => ({
          name: m.crew[i],
          off: r.done[i],
          next: r.done[i] ? 'Done' : saw === null ? 'Look' : `If it’s ${saw}, make it ${saw + 1}`,
          note: saw === null ? undefined : saw === r.value ? 'still true' : 'too late already',
        }))}
      />
      <Row>
        <Do run={() => move(m.rush(r))} off={over}>
          <Users /> Everyone at once
        </Do>
        <Do run={() => move(m.single(r))} off={over}>
          <ArrowRight /> One after the other
        </Do>
        <Reset run={() => go(m.race(people))} />
      </Row>
      <Stats
        items={[
          ['Tries', r.tries],
          ['For nothing', r.fails],
          ['Lost', over ? people - r.value : '0 so far'],
        ]}
      />
      <Say>
        {over ? (
          r.fails ? (
            <b>
              {plural(people, 'person', 'people')}, and the wall says {r.value}. Nobody got lost,
              although {plural(r.fails, 'try was', 'tries were')} for nothing. Each time, it was because
              somebody else had succeeded.
            </b>
          ) : (
            <b>
              Nobody got in anybody’s way, so nobody had to try twice. Then it’s as cheap as it gets.
            </b>
          )
        ) : (
          r.log || <>Look, think, and only write if the number is still the one you’ve seen.</>
        )}
      </Say>
    </>
  )
}

// ——— The same name, another puppet
const furs: Record<string, string> = { Fox: '#ffb07c', King: '#cbb5ff', Owl: '#8fe3ee' }
export function AbaSim({ set: _ }: { set: Sims['aba'] }) {
  const [p, go] = useState(m.pile),
    [counted, count] = useState(false),
    [broken, spoil] = useState(0),
    [caught, stop] = useState(0)
  const pile = m.stack(p),
    twice = m.double(p)
  const move = (next: m.Pile) => {
    go(next)
    if (m.double(next).length) spoil(1)
    if (counted && next.refused > p.refused && next.at === 3) stop(1)
  }
  const puppet = (name: string, x: number, y: number, bad = false) => (
    <g key={name + x} transform={`translate(${x} ${y})`}>
      <rect
        x={-38}
        y={-14}
        width={76}
        height={28}
        rx={8}
        fill={furs[name]}
        stroke={bad ? '#e2583c' : dark}
        strokeWidth={bad ? 4 : 2.2}
      />
      <text y={5} textAnchor="middle" fontSize={13} fontWeight={700} style={{ fill: dark }}>
        {name}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ broken, caught }} />
      <Toggle
        on={counted}
        set={(v) => {
          count(v)
          go(m.pile())
        }}
      >
        Count every change, too
      </Toggle>
      <Stage
        h={186}
        label={`The pile from the top: ${pile.join(', ') || 'empty'}. Ivo holds ${p.ivo ?? 'nothing'}, Mara holds ${p.mara.join(' and ') || 'nothing'}.`}
      >
        <Text x={200} y={16}>
          {counted ? `The pile · change ${p.stamp}` : 'The pile'}
        </Text>
        {pile.map((name, i) => (
          <g key={name}>
            {i > 0 && <path d={`M200 ${38 + i * 48 - 32}v14`} stroke="var(--ink)" strokeWidth={2.4} />}
            {puppet(name, 200, 42 + i * 48, twice.includes(name))}
          </g>
        ))}
        {!pile.length && (
          <Text x={200} y={80} hue="var(--dim)">
            empty
          </Text>
        )}
        <Text x={62} y={16}>
          Ivo
        </Text>
        {p.ivo ? (
          puppet(p.ivo, 62, 42)
        ) : p.saw ? (
          <g>
            <rect
              x={8}
              y={28}
              width={108}
              height={counted ? 72 : 54}
              rx={12}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
            <Text x={62} y={49} size={12.5}>{`on top: ${p.saw.top}`}</Text>
            <Text x={62} y={69} size={12.5}>{`then: ${p.saw.below || 'nothing'}`}</Text>
            {counted && <Text x={62} y={89} size={12.5}>{`change ${p.saw.stamp}`}</Text>}
          </g>
        ) : (
          <Text x={62} y={48} hue="var(--dim)">
            empty hands
          </Text>
        )}
        <Text x={338} y={16}>
          Mara
        </Text>
        {p.mara.length ? (
          p.mara.map((name, i) => puppet(name, 338, 42 + i * 48, twice.includes(name)))
        ) : (
          <Text x={338} y={48} hue="var(--dim)">
            empty hands
          </Text>
        )}
      </Stage>
      <Movers
        go={(i) => move(i ? m.mara(p) : m.ivo(p, counted))}
        list={[
          {
            name: 'Ivo',
            off: p.ivo !== null || !p.top,
            next: p.ivo
              ? 'Done'
              : p.saw
                ? `If the ${p.saw.top} is${counted ? ' unchanged' : ' still'} on top, take it`
                : 'Look what’s on top',
          },
          { name: 'Mara', off: p.at > 2 || (p.at < 2 && !p.top), next: m.plan[p.at] ?? 'Done' },
        ]}
      />
      <Row>
        <Reset run={() => go(m.pile())} />
      </Row>
      <Say>
        {twice.length ? (
          <b>
            The {twice[0]} hangs on the pile and is in Mara’s hands at the same time. Ivo’s check was
            right, the Fox was on top. But what Ivo knew about the rest was old.
          </b>
        ) : (
          p.log || (
            <>
              Ivo needs two moves: first look, then take. Mara takes two and puts the first one back.
              What if Mara does that right in between?
            </>
          )
        )}
      </Say>
    </>
  )
}

// ——— Too close together
export function ClosetogetherSim({ set: _ }: { set: Sims['closetogether'] }) {
  const [at, move] = useState(0),
    [own, give] = useState(false)
  const gap = m.gaps[at],
    c = m.cache(gap, own),
    shown = Math.max(2, Math.min(8, Math.max(...c.blocks) + 1)),
    w = 376 / shown
  return (
    <>
      <Goal now={{ pace: c.pace, bytes: c.bytes, own: +own }} />
      <Pick
        label="Where do the four of them count?"
        value={own ? 1 : 0}
        set={(v) => give(!!v)}
        options={[
          [0, 'All on one note'],
          [1, 'Everyone on their own'],
        ]}
      />
      <Slide
        label="From one note to the next"
        value={at}
        max={m.gaps.length - 1}
        set={move}
        show={`${gap} bytes`}
        off={!own}
      />
      <Stage
        h={140}
        label={`${m.cores} processors use ${plural(new Set(c.blocks).size, 'block')} of 64 bytes.`}
      >
        {Array.from({ length: shown }, (_, b) => {
          const n = c.blocks.filter((x) => x === b).length
          return (
            <g key={b}>
              <rect
                x={12 + b * w + 2}
                y={72}
                width={w - 4}
                height={42}
                rx={7}
                fill={n > 1 ? 'color-mix(in srgb, #e2583c 24%, var(--bg))' : 'var(--shade)'}
                stroke={n > 1 ? '#e2583c' : 'var(--ink)'}
                strokeWidth={n > 1 ? 3 : 1.8}
              />
              <Text x={12 + b * w + w / 2} y={132} size={11} hue="var(--soft)">
                {shown > 5 ? '64' : '64 bytes'}
              </Text>
            </g>
          )
        })}
        {c.at.map((a, i) => {
          const x = 12 + (a / 64) * w + 4,
            wide = Math.max(7, (8 / 64) * w - 1),
            head = 50 + i * 100
          return (
            <g key={i}>
              <path
                d={`M${head} 34L${(own ? x : x + 0) + wide / 2} 82`}
                stroke={c.share[i] > 1 ? '#e2583c' : 'var(--ink)'}
                strokeWidth={2.2}
                strokeDasharray={c.share[i] > 1 ? '5 4' : undefined}
              />
              <rect
                x={head - 40}
                y={6}
                width={80}
                height={28}
                rx={8}
                fill={paint(i)}
                stroke={dark}
                strokeWidth={2.2}
              />
              <text
                x={head}
                y={25}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={700}
                style={{ fill: dark }}
              >
                {`Core ${i + 1}`}
              </text>
              <rect
                x={x}
                y={82}
                width={wide}
                height={22}
                rx={2}
                fill={own ? paint(i) : '#fff4d1'}
                stroke={dark}
                strokeWidth={1.4}
              />
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['Speed', c.pace + ' %'],
          ['Memory in use', c.bytes + ' bytes'],
          ['Cores that keep fetching', c.trips],
        ]}
      />
      <Say>
        {!own ? (
          <>
            All four write the same number. Only one core can have it at a time, so the block travels
            from one to the next, all day long.
          </>
        ) : c.trips ? (
          <>
            Four different numbers, and nobody shares anything. But {c.share[0]} of them always lie in
            the same block of 64 bytes, and a block only travels as a whole.
          </>
        ) : c.bytes <= 256 ? (
          <b>
            One block for each core. Nobody has to fetch anything anymore, and all four count at full
            speed. If you want the total, add up four numbers.
          </b>
        ) : (
          <>Just as quick as with 64 bytes. Only that now, every second block is empty.</>
        )}
      </Say>
    </>
  )
}

// ——— What can the two of them see?
const names = ['Ivo', 'Mara']
const tests: [string, m.Slot[][]][] = [
  [
    'Two signs',
    [
      ['x = 1', '', 'read y'],
      ['y = 1', '', 'read x'],
    ],
  ],
  [
    'Letter and flag',
    [
      ['x = 1', '', 'y = 1'],
      ['read y', '', 'read x'],
    ],
  ],
  [
    'Two orders',
    [
      ['read x', '', 'y = 1'],
      ['read y', '', 'x = 1'],
    ],
  ],
]
export function LitmusSim({ set: _ }: { set: Sims['litmus'] }) {
  const [board, lay] = useState(tests[0][1]),
    [part, take] = useState<m.Slot>('fence')
  const t = m.test(board),
    cured = m.cured(board),
    onlyPhone = t.rows.filter((r) => r.arm && !r.intel).length,
    laptop = t.rows.filter((r) => r.intel && !r.textbook).length
  return (
    <>
      <Goal now={{ cured: +cured }} />
      <Row>
        {tests.map(([name, b]) => (
          <Do key={name} run={() => lay(b)}>
            {name}
          </Do>
        ))}
      </Row>
      <Pick
        label="Choose a line, then tap a place"
        value={part}
        set={take}
        options={m.parts.map((p) => [p, p || 'empty'] as const)}
      />
      <div className="ct-board">
        {board.map((slots, p) => (
          <section key={p} style={{ borderTopColor: shade(names[p]) }}>
            <h4>{names[p]}</h4>
            {slots.map((s, i) => (
              <button
                key={i}
                className={s === 'fence' ? 'fence' : s ? '' : 'none'}
                aria-label={`${names[p]}, line ${i + 1}: ${s || 'empty'}`}
                onClick={() =>
                  lay(board.map((x, q) => (q === p ? x.map((y, k) => (k === i ? part : y)) : x)))
                }
              >
                <code>{s || '·'}</code>
              </button>
            ))}
          </section>
        ))}
      </div>
      {t.heads.length ? (
        <div className="ct-results">
          <table>
            <thead>
              <tr>
                {t.heads.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
                <th>Textbook</th>
                <th>Laptop</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {t.rows.map((r) => (
                <tr
                  key={r.seen.join()}
                  className={r.arm && !r.intel ? 'phone' : r.intel && !r.textbook ? 'laptop' : ''}
                >
                  {r.seen.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                  {[r.textbook, r.intel, r.arm].map((ok, i) => (
                    <td key={'m' + i}>
                      {ok ? (
                        <Check aria-label="possible" />
                      ) : (
                        <X aria-label="impossible" className="no" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Facts list={[{ name: 'Nobody looks', say: 'Add “read x” or “read y”.', hue: 'dim' }]} />
      )}
      <Say>
        {cured ? (
          <b>
            Without the fences, a phone could show something here that no laptop would. With them, all
            three computers agree with the textbook.
          </b>
        ) : onlyPhone ? (
          <>
            {plural(onlyPhone, 'result')} here can only happen on a phone. Where would you have to put a
            fence so that nobody gets ahead?
          </>
        ) : laptop ? (
          <>
            {plural(laptop, 'result')} here would be impossible in the textbook, but a laptop does it.
            The notepads are to blame.
          </>
        ) : (
          <>All three agree. Try another test, or take a fence away.</>
        )}
      </Say>
    </>
  )
}
