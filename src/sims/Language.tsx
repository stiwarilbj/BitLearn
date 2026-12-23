import { useMemo, useState } from 'react'
import { PenLine, Plus } from 'lucide-react'
import type { Sims } from './model'
import {
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  paint,
  paints,
  plural,
  range,
  useClock,
} from './kit'
import {
  chances,
  closest,
  copied,
  dot,
  draw,
  join,
  kept,
  learnText,
  map,
  options,
  parameters,
  size,
  soften,
} from './language'

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export function Attend({ set }: { set: Sims['attend'] }) {
  const words = set.words.split(' ')
  const [at, ask] = useState(set.at ?? words.length - 1),
    [q, aim] = useState(set.query ?? [2, 1]),
    [mask, hide] = useState(set.mask ?? false),
    [sharp, press] = useState(set.sharp ?? 1)
  const score = set.keys.map((k, i) => (mask && i > at ? -Infinity : dot(q, k) * sharp))
  const p = soften(score)
  const mixed = [0, 1, 2].map((c) => Math.round(p.reduce((s, w, i) => s + w * rgb(paint(i))[c], 0)))
  const X = (v: number) => 110 + v * 27,
    Y = (v: number) => 105 - v * 27
  const best = p.indexOf(Math.max(...p))
  return (
    <>
      <Goal
        now={{
          top: Math.round(100 * p[best]),
          first: Math.round(100 * p[0]),
          last: Math.round(100 * p.at(-1)!),
        }}
      />
      <Stage h={210} live label="Words as arrows. Tap the map to aim the question of the chosen word.">
        <g
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            aim([
              +(((e.clientX - box.left) / box.width) * 7.8 - 3.9).toFixed(1),
              +(3.9 - ((e.clientY - box.top) / box.height) * 7.8).toFixed(1),
            ])
          }}
          style={{ cursor: 'crosshair' }}
        >
          <rect x={4.7} y={-0.3} width={210.6} height={210.6} className="sim-box" rx={8} />
        </g>
        <path d={`M110 4V206M9 105H211`} className="sim-axis thin" pointerEvents="none" />
        {set.keys.map((k, i) => (
          <g key={i} opacity={mask && i > at ? 0.2 : 1} pointerEvents="none">
            <path d={`M110 105L${X(k[0])} ${Y(k[1])}`} stroke={paint(i)} strokeWidth={5} />
            <circle cx={X(k[0])} cy={Y(k[1])} r={8} fill={paint(i)} className="sim-dot" />
            <text x={X(k[0])} y={Y(k[1]) - 12} textAnchor="middle" className="small halo">
              {words[i]}
            </text>
          </g>
        ))}
        <path
          d={`M110 105L${X(q[0])} ${Y(q[1])}`}
          className="sim-line"
          strokeDasharray="7 4"
          pointerEvents="none"
        />
        <circle cx={X(q[0])} cy={Y(q[1])} r={6} fill="#e4572e" pointerEvents="none" />
        {words.map((w, i) => (
          <g key={i} transform={`translate(226 ${(i * 200) / words.length + 4})`}>
            <Hit label={'Ask from ' + w} on={i === at} run={() => ask(i)}>
              <rect
                width={58}
                height={24}
                rx={6}
                fill={paint(i)}
                className={i === at ? 'sim-dot attend-here' : 'sim-dot'}
              />
              <text x={29} y={16.5} textAnchor="middle" className={w.length > 6 ? 'on small' : 'on'}>
                {w}
              </text>
            </Hit>
            <rect x={64} y={5} width={Math.max(1.5, p[i] * 72)} height={14} rx={3} fill={paint(i)} />
            <text x={68 + p[i] * 72} y={17}>
              {mask && i > at ? 'hidden' : Math.round(p[i] * 100) + '%'}
            </text>
          </g>
        ))}
      </Stage>
      <div className="attend-mix">
        <span>“{words[at]}” takes away this mix</span>
        <i style={{ background: `rgb(${mixed})` }} />
      </div>
      <Say>
        The dashed arrow is the question. It fits <b>{words[best]}</b> best, with a score of{' '}
        {score[best].toFixed(1)}.
      </Say>
      <Slide
        label="Direction of the question"
        min={-180}
        max={180}
        step={5}
        value={Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI / 5) * 5}
        show={Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI) + '°'}
        set={(a) => {
          const r = Math.max(0.4, size(q)),
            t = (a * Math.PI) / 180
          aim([+(r * Math.cos(t)).toFixed(2), +(r * Math.sin(t)).toFixed(2)])
        }}
      />
      <Options
        set={set}
        items={[
          [
            'sharp',
            <Slide
              label="Multiply all scores by"
              min={0.1}
              max={4}
              step={0.1}
              value={sharp}
              set={press}
              show={'× ' + sharp}
            />,
          ],
          [
            'mask',
            <Row>
              <Toggle on={mask} set={hide}>
                Hide the words after it
              </Toggle>
            </Row>,
          ],
        ]}
      />
    </>
  )
}

const texts = [
  [
    'Weather',
    'in the morning the fog lies over the valley . in the afternoon the sun burns the fog away . in the evening the wind comes over the hill and the clouds come with the wind . in the night the rain falls on the roof and in the morning the fog lies over the river .',
  ],
  [
    'Recipe',
    'cut the onion and fry the onion in the butter . add the rice and stir the rice in the butter . add the wine and stir until the wine is gone . add the stock and stir until the stock is gone . add the cheese and stir until the cheese is gone into the rice .',
  ],
  [
    'Detective',
    'the inspector looked at the door . the door was open . the window was open too . the inspector looked at the gardener and the gardener looked at the window . nobody looked at the cook . the cook was gone and the silver was gone too .',
  ],
]
export function Babble({ set }: { set: Sims['babble'] }) {
  const [source, load] = useState(texts[set.text ?? 0][1]),
    [order, remember] = useState(set.order ?? 1),
    [heat, warm] = useState(set.heat ?? 1),
    [top, limit] = useState(set.top ?? 0),
    [said, say] = useState<string[]>([]),
    [seed, reseed] = useState(1)
  const writer = useMemo(() => learnText(source, order), [source, order])
  const start = writer.words[0] ?? 'the'
  const { rows, used } = options(writer, said.length ? said : [start])
  const list = chances(rows, heat, top)
  const write = () => {
    if (said.length > 90) return false
    say((s) => (s.length ? [...s, draw(list, seed * 131 + s.length * 17)] : [start]))
  }
  const [on, turn] = useClock(write, 220)
  const run = copied(said, writer.words)
  return (
    <>
      <Goal now={{ words: said.length, order, copied: run, heat }} />
      <Row>
        {texts.map(([name, text]) => (
          <button
            key={name}
            className="sim-key"
            aria-pressed={source === text}
            onClick={() => {
              load(text)
              say([])
            }}
          >
            {name}
          </button>
        ))}
      </Row>
      <textarea
        aria-label="Text to learn from"
        rows={5}
        value={source}
        maxLength={6000}
        spellCheck={false}
        onChange={(e) => {
          load(e.target.value)
          say([])
        }}
      />
      <p className="sim-note">Change this text or paste your own. It never leaves this page.</p>
      <p className="babble-page" aria-live="polite">
        {said.length
          ? join(said)
          : 'It’s learned ' + plural(new Set(writer.words).size, 'different word') + '. Let it write.'}
        {on && ' …'}
      </p>
      <Row>
        <Do main run={write} off={on || !writer.words.length}>
          <Plus />
          Next word
        </Do>
        <Do run={() => turn(!on)} off={!writer.words.length}>
          <PenLine />
          {on ? 'Stop' : 'Keep writing'}
        </Do>
        <Reset
          name="New page"
          off={!said.length}
          run={() => {
            turn(false)
            say([])
            reseed(seed + 1)
          }}
        />
      </Row>
      <div className="babble-odds" aria-label="Chances for the next word">
        {list.slice(0, 6).map(([w, p], i) => (
          <div key={w}>
            <span>{w}</span>
            <i>
              <i style={{ width: p * 100 + '%', background: paint(i) }} />
            </i>
            <b>{Math.round(p * 100)}%</b>
          </div>
        ))}
        {list.length > 6 && <small>and {list.length - 6} more</small>}
      </div>
      <Say>
        {used
          ? `After “${join(said.length ? said.slice(-used) : [start]).toLowerCase()}”, it has seen ${plural(rows.length, 'word')}.`
          : 'It has never seen this ending, so it takes any word.'}
      </Say>
      <Slide label="Words it looks back" min={1} max={4} value={order} set={remember} />
      <Options
        set={set}
        items={[
          ['heat', <Slide label="Temperature" min={0.2} max={3} step={0.1} value={heat} set={warm} />],
          [
            'top',
            <Slide
              label="Only the best"
              max={5}
              value={top}
              set={limit}
              show={top ? plural(top, 'word') : 'all'}
            />,
          ],
        ]}
      />

      {said.length > 5 && (
        <p className="sim-note">Longest piece copied word for word: {plural(run, 'word')}.</p>
      )}
    </>
  )
}

const big = (n: number) =>
  n >= 1e12
    ? +(n / 1e12).toPrecision(3) + ' trillion'
    : n >= 1e9
      ? +(n / 1e9).toPrecision(3) + ' billion'
      : +(n / 1e6).toPrecision(3) + ' million'
const bytes = (n: number) =>
  n >= 2 ** 30 ? +(n / 2 ** 30).toPrecision(3) + ' GB' : Math.round(n / 2 ** 20) + ' MB'
export function Build({ set }: { set: Sims['build'] }) {
  const [width, w] = useState(set.width ?? 1024),
    [layers, l] = useState(set.layers ?? 12),
    [heads, h] = useState(set.heads ?? 16),
    [share, g] = useState(set.share ?? 1),
    [bits, b] = useState(set.bits ?? 16),
    [context, c] = useState(set.context ?? 4096),
    [users, u] = useState(set.users ?? 1)
  const vocab = 50000
  const m = parameters({ vocab, width, layers, share }),
    weights = (m.all * bits) / 8,
    cache = kept({ width, layers, share, context }) * users,
    total = weights + cache
  const slab = Math.min(16, 190 / layers),
    wide = 60 + (Math.log2(width) - 8) * 26
  const parts: [string, number][] = [
    ['Attention', m.attention],
    ['Thinking (feed-forward)', m.thinking],
    ['Word table', m.words],
  ]
  return (
    <>
      <Goal
        now={{
          params: m.all / 1e9,
          weights: weights / 2 ** 30,
          cache: cache / 2 ** 30,
          total: total / 2 ** 30,
          heads,
          bits,
          users,
        }}
      />
      <Stage h={236} label={`A model with ${layers} layers, ${heads} heads and a width of ${width}`}>
        {range(layers).map((i) => (
          <g key={i} transform={`translate(${118 - wide / 2} ${206 - (i + 1) * slab})`}>
            <rect
              width={wide}
              height={slab - 1.5}
              rx={2}
              fill={paint(i % 2 ? 1 : 4)}
              className="sim-dot still"
            />
            {slab > 7 &&
              range(Math.min(heads, 32)).map((k) => (
                <circle
                  key={k}
                  cx={((k + 0.5) * wide) / Math.min(heads, 32)}
                  cy={slab / 2 - 0.7}
                  r={Math.min(slab / 4, wide / Math.min(heads, 32) / 3)}
                  fill={k % share ? '#fff' : '#15171b'}
                  opacity={0.75}
                />
              ))}
          </g>
        ))}
        <rect
          x={118 - wide / 2}
          y={208}
          width={wide}
          height={13}
          rx={3}
          fill="#7fe5b4"
          className="sim-dot still"
        />
        <text x={118} y={234} textAnchor="middle" className="small">
          {width} numbers per word
        </text>
        {parts.map(([name, n], i) => (
          <g key={name} transform={`translate(238 ${26 + i * 50})`}>
            <text className="small">{name}</text>
            <rect
              y={6}
              width={Math.max(2, (n / m.all) * 150)}
              height={14}
              rx={3}
              fill={paints[[1, 4, 2][i]]}
              className="sim-dot still"
            />
            <text y={34} className="small">
              {big(n)}
            </text>
          </g>
        ))}
      </Stage>
      <Stats
        items={[
          ['Numbers to learn', big(m.all)],
          ['Weights', bytes(weights)],
          ['Memory of the chats', bytes(cache)],
          ['Together', bytes(total)],
        ]}
      />
      <Options
        set={set}
        items={[
          ['layers', <Slide label="Layers" min={1} max={80} value={layers} set={l} />],
          [
            'width',
            <Slide
              label="Width"
              min={8}
              max={13}
              value={Math.log2(width)}
              show={width.toLocaleString('en-US')}
              set={(v) => {
                w(2 ** v)
                if (heads > 2 ** v / 32) h(2 ** v / 32)
              }}
            />,
          ],
          [
            'heads',
            <Slide
              label="Attention heads"
              max={Math.log2(width / 32)}
              value={Math.log2(heads)}
              show={String(heads)}
              set={(v) => {
                h(2 ** v)
                if (share > 2 ** v) g(2 ** v)
              }}
            />,
          ],
          [
            'share',
            <Slide
              label="Heads that share one memory"
              max={Math.log2(heads)}
              value={Math.log2(share)}
              show={String(share)}
              set={(v) => g(2 ** v)}
            />,
          ],
          [
            'context',
            <Slide
              label="Longest conversation, in tokens"
              min={10}
              max={17}
              value={Math.log2(context)}
              show={context.toLocaleString('en-US')}
              set={(v) => c(2 ** v)}
            />,
          ],
          ['users', <Slide label="Chats at the same time" min={1} max={64} value={users} set={u} />],
          [
            'bits',
            <Pick
              label="Bits per weight"
              options={[
                [32, '32'],
                [16, '16'],
                [8, '8'],
                [4, '4'],
              ]}
              value={bits}
              set={b}
            />,
          ],
        ]}
      />

      <p className="sim-note">
        A simplified model with {vocab.toLocaleString('en-US')} tokens. Each head is {width / heads}{' '}
        numbers wide, and the chats are kept at 16 bits.
      </p>
    </>
  )
}

export function Vectors({ set }: { set: Sims['vectors'] }) {
  return set.mode === 'words' ? (
    <Words want={set.want} />
  ) : set.mode === 'turn' ? (
    <Turning />
  ) : (
    <Pair set={set} />
  )
}
const VX = (v: number) => 200 + v * 30,
  VY = (v: number) => 130 - v * 30
const Arrow = ({ v, color, name }: { v: number[]; color: string; name: string }) => {
  const n = size(v) || 1,
    [x, y] = [VX(v[0]), VY(v[1])],
    [ux, uy] = [v[0] / n, -v[1] / n]
  return (
    <g>
      <path d={`M200 130L${x} ${y}`} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path
        d={`M${x + ux * 8} ${y + uy * 8}L${x - uy * 8} ${y + ux * 8}L${x + uy * 8} ${y - ux * 8}Z`}
        fill={color}
      />
      <text x={x + ux * 20} y={y + uy * 20 + 5} textAnchor="middle">
        {name}
      </text>
    </g>
  )
}
const Grid = () => (
  <>
    {range(13).map((i) => (
      <path key={i} d={`M${20 + i * 30} 5V255`} className="sim-axis faint" />
    ))}
    {range(9).map((i) => (
      <path key={'h' + i} d={`M20 ${10 + i * 30}H380`} className="sim-axis faint" />
    ))}
    <path d="M200 5V255M20 130H380" className="sim-axis" />
  </>
)
function Pair({ set }: { set: Sims['vectors'] }) {
  const first = (set.arrows ?? '3,1 1,3').split(' ').map((p) => p.split(',').map(Number))
  const [v, move] = useState(first),
    [held, hold] = useState(1)
  const [a, b] = v,
    product = dot(a, b),
    cosine = size(a) && size(b) ? product / (size(a) * size(b)) : 0
  const angle = Math.round((Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI)
  const along = size(a) ? a.map((x) => (x * product) / size(a) ** 2) : [0, 0]
  const put = (next: number[]) => move(v.map((x, i) => (i === held ? next : x)))
  return (
    <>
      <Goal now={{ dot: +product.toFixed(1), cosine: +cosine.toFixed(2), angle }} />
      <Stage
        h={260}
        label={`Arrow A at ${a.join(', ')} and arrow B at ${b.join(', ')}`}
        tap={(x, y) => put([Math.round((x - 200) / 15) / 2, Math.round((130 - y) / 15) / 2])}
      >
        <Grid />
        <path d={`M${VX(b[0])} ${VY(b[1])}L${VX(along[0])} ${VY(along[1])}`} className="sim-axis dash" />
        <path
          d={`M200 130L${VX(along[0])} ${VY(along[1])}`}
          stroke="#e4572e"
          strokeWidth={9}
          opacity={0.45}
          strokeLinecap="round"
        />
        <Arrow v={a} color="#2f80ed" name="A" />
        <Arrow v={b} color="#e9a800" name="B" />
      </Stage>
      <Stats
        items={[
          ['Dot product', product.toFixed(1)],
          ['Cosine', cosine.toFixed(2)],
          ['Angle', angle + '°'],
          ['Lengths', size(a).toFixed(1) + ' and ' + size(b).toFixed(1)],
        ]}
      />
      <Say>
        {a[0]} × {b[0]} + {a[1]} × {b[1]} = <b>{+product.toFixed(2)}</b>.{' '}
        {Math.abs(cosine) < 0.05
          ? 'They have nothing to do with each other.'
          : cosine > 0
            ? 'They point the same way, more or less.'
            : 'They point away from each other.'}
      </Say>
      <Pick
        label="Tap the grid to move"
        options={[
          [0, 'Arrow A'],
          [1, 'Arrow B'],
        ]}
        value={held}
        set={hold}
      />
      <Slide
        label="Left and right"
        min={-5}
        max={5}
        step={0.5}
        value={v[held][0]}
        set={(x) => put([x, v[held][1]])}
      />
      <Slide
        label="Down and up"
        min={-4}
        max={4}
        step={0.5}
        value={v[held][1]}
        set={(y) => put([v[held][0], y])}
      />
      <Row>
        <Do
          main
          run={() => move(v.map((x, i) => (i === held ? x.map((n) => +(n * -1).toFixed(2)) : x)))}
        >
          Turn it around
        </Do>
        <Do run={() => put(v[held].map((n) => +(n / 2).toFixed(2)))} off={size(v[held]) < 0.3}>
          Half as long
        </Do>
      </Row>
    </>
  )
}
function Words({ want }: { want?: string }) {
  const [picked, pick] = useState(['king', 'man', 'woman']),
    [slot, next] = useState(0)
  const at = (w: string) => map.find((m) => m[0] === w)!.slice(1) as number[]
  const [a, b, c] = picked.map(at),
    sum = [a[0] - b[0] + c[0], a[1] - b[1] + c[1]],
    answer = closest(sum[0], sum[1], picked)
  const X = (v: number) => 14 + v * 37,
    Y = (v: number) => 262 - v * 26
  return (
    <>
      <Goal now={{ found: +(answer === want) }} />
      <Stage h={270} live label="Words on a map. Tap three of them.">
        <path d={`M${X(b[0])} ${Y(b[1])}L${X(a[0])} ${Y(a[1])}`} className="sim-line" />
        <path
          d={`M${X(c[0])} ${Y(c[1])}L${X(sum[0])} ${Y(sum[1])}`}
          className="sim-line"
          strokeDasharray="6 5"
        />
        <circle cx={X(sum[0])} cy={Y(sum[1])} r={24} className="sim-reach" />
        {map.map(([w, x, y]) => {
          const k = picked.indexOf(w)
          return (
            <Hit
              key={w}
              label={w}
              on={k >= 0}
              at={`translate(${X(x)} ${Y(y)})`}
              run={() => {
                pick(picked.map((p, i) => (i === slot ? w : p)))
                next((slot + 1) % 3)
              }}
            >
              <rect
                x={-24}
                y={-12}
                width={48}
                height={24}
                rx={7}
                className="sim-dot"
                fill={k < 0 ? '#fff' : paint(k)}
              />
              <text y={4.5} textAnchor="middle" className="on small">
                {w}
              </text>
            </Hit>
          )
        })}
      </Stage>
      <Row>
        {picked.map((w, i) => (
          <span key={i} className="words-slot">
            {['', '−', '+'][i]}
            <button className="sim-key" aria-pressed={i === slot} onClick={() => next(i)}>
              {w}
            </button>
          </span>
        ))}
        <b>= {answer}</b>
      </Row>
      <Say>
        The step from <b>{picked[1]}</b> to <b>{picked[0]}</b>, taken from <b>{picked[2]}</b>, ends near{' '}
        <b>{answer}</b>.
      </Say>
      <p className="sim-note">
        Choose a place in the sum, then tap a word. This small map was drawn by hand, and real ones have
        hundreds of directions.
      </p>
      <Row>
        <Do main run={() => pick([picked[2], picked[1], picked[0]])}>
          Swap the ends
        </Do>
      </Row>
    </>
  )
}
function Turning() {
  const [i, a] = useState(2),
    [j, b] = useState(5),
    [speed, turn] = useState(20)
  const place = (n: number, r: number) => {
    const t = (n * speed * Math.PI) / 180
    return [r * Math.cos(t), r * Math.sin(t)]
  }
  const p = place(i, 3.6),
    q = place(j, 3.6),
    gap = Math.abs(i - j) * speed,
    cosine = Math.cos((gap * Math.PI) / 180)
  return (
    <>
      <Goal now={{ angle: gap, cosine: +cosine.toFixed(2), place: i }} />
      <Stage h={260} label={`Two arrows, ${gap} degrees apart`}>
        <circle cx={200} cy={130} r={108} className="sim-axis" />
        {range(Math.min(18, Math.floor(360 / speed))).map((n) => {
          const [x, y] = place(n, 4.1)
          return (
            <text key={n} x={VX(x)} y={VY(y) + 4} textAnchor="middle" className="small">
              {n}
            </text>
          )
        })}
        <Arrow v={p} color="#2f80ed" name="" />
        <Arrow v={q} color="#e9a800" name="" />
      </Stage>
      <Say>
        Words {i} and {j} are {plural(Math.abs(i - j), 'place')} apart, so the arrows are <b>{gap}°</b>{' '}
        apart. Their match is <b>{cosine.toFixed(2)}</b>.
      </Say>
      <Slide label="Place of the blue word" max={12} value={i} set={a} />
      <Slide label="Place of the yellow word" max={12} value={j} set={b} />
      <Slide
        label="Turn for each place"
        min={5}
        max={60}
        step={5}
        value={speed}
        set={turn}
        show={speed + '°'}
      />
      <Row>
        <Do
          main
          run={() => {
            const up = Math.max(i, j) < 12
            a(up ? i + 1 : i - Math.min(i, j))
            b(up ? j + 1 : j - Math.min(i, j))
          }}
        >
          Move both by one
        </Do>
      </Row>
    </>
  )
}
