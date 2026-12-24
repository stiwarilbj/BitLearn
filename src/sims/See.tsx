import { useMemo, useState } from 'react'
import { Do, Goal, Hit, Options, Pick, Row, Say, Slide, Stage, Stats } from './kit'
import type { Sims } from './model'
import './ai.css'
import {
  crowds,
  digits,
  lend,
  nudge,
  pixels,
  push,
  rattle,
  says,
  scores,
  shape,
  sheet,
  side,
  slideOver,
  total,
  train,
  under,
  windows,
  type Drawing,
  type Window,
} from './see'

export function Stencil({ set }: { set: Sims['stencil'] }) {
  const [drawing, open] = useState<Drawing>(set.picture ?? 'house'),
    [img, draw] = useState(() => pixels(set.picture ?? 'house')),
    [w, weigh] = useState(() => [...windows[set.window ?? 'upright']]),
    [spot, move] = useState([5, 4]),
    [tool, hold] = useState<'move' | 'draw'>('move')
  const out = useMemo(() => slideOver(img, w), [img, w]),
    most = Math.max(1, ...out.map(Math.abs))
  const c = 12,
    sum = total(img, w, spot[0], spot[1]),
    here = under(img, spot[0], spot[1])
  const parts = w.flatMap((k, i) => (here[i] && k ? [k] : []))
  const kind = (Object.keys(windows) as Window[]).find((k) => windows[k].join() === w.join())
  const lit = out.filter((v) => v > 0).length
  return (
    <>
      <Goal
        now={{
          // Zero means that plain areas stay dark.
          sum: w.reduce((a, b) => a + b, 0),
          lit,
          strong: out.filter((v) => v === most && v > 1).length,
          empty: +(lit === 0),
          ink: img.reduce((a, b) => a + b, 0),
          edited: +!kind,
        }}
      />
      <Stage
        w={400}
        h={166}
        label="On the left a drawing with a small window, on the right what the window finds."
        tap={(px, py) => {
          const x = Math.floor((px - 2) / c),
            y = Math.floor((py - 20) / c)
          const rx = Math.floor((px - 206) / c)
          const tx = rx >= 0 ? rx : x
          if (tx < 0 || y < 0 || tx >= sheet.wide || y >= sheet.high) return
          if (tool === 'move' || rx >= 0) move([tx, y])
          else draw(img.map((v, i) => (i === y * sheet.wide + x ? 1 - v : v)))
        }}
      >
        <text x={2} y={12} className="small">
          The picture
        </text>
        <text x={206} y={12} className="small">
          What the window finds
        </text>
        {img.map((v, i) => (
          <rect
            key={i}
            x={2 + (i % sheet.wide) * c}
            y={20 + Math.floor(i / sheet.wide) * c}
            width={c - 0.8}
            height={c - 0.8}
            fill={v ? '#2f3a4f' : '#e9edf4'}
          />
        ))}
        {out.map((v, i) => (
          <rect
            key={i}
            x={206 + (i % sheet.wide) * c}
            y={20 + Math.floor(i / sheet.wide) * c}
            width={c - 0.8}
            height={c - 0.8}
            fill={
              v > 0
                ? `color-mix(in srgb, #ff9f1c ${Math.round((100 * v) / most)}%, #e9edf4)`
                : v < 0
                  ? `color-mix(in srgb, #2f6fd0 ${Math.round((-100 * v) / most)}%, #e9edf4)`
                  : '#e9edf4'
            }
          />
        ))}
        <rect
          x={2 + (spot[0] - 1) * c - 0.5}
          y={20 + (spot[1] - 1) * c - 0.5}
          width={3 * c}
          height={3 * c}
          rx={3}
          className="as-look"
        />
        <rect
          x={206 + spot[0] * c - 1}
          y={20 + spot[1] * c - 1}
          width={c + 1}
          height={c + 1}
          rx={2}
          className="as-look"
        />
      </Stage>
      <Say>
        At this place, the window adds up{' '}
        {parts.length ? parts.map((p) => (p < 0 ? `(${p})` : p)).join(' + ') : 'nothing'}
        {parts.length > 1 || !parts.length ? <> = {sum}</> : null}.
      </Say>
      <div className="as-kernel" role="group" aria-label="The nine numbers of the window">
        {w.map((k, i) => (
          <input
            key={i}
            type="number"
            step={1}
            min={-9}
            max={9}
            value={k}
            aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`}
            onChange={(e) => {
              const n = Math.max(-9, Math.min(9, Math.round(+e.target.value) || 0))
              weigh(w.map((v, m) => (m === i ? n : v)))
            }}
          />
        ))}
      </div>
      <Options
        set={set}
        items={[
          [
            'window',
            <Pick
              label="Ready-made windows"
              options={[
                ['upright', 'Upright edge'],
                ['flat', 'Flat edge'],
                ['outline', 'Outline'],
                ['blur', 'Blur'],
                ['same', 'Copy'],
              ]}
              value={kind ?? ('' as Window)}
              set={(k) => weigh([...windows[k]])}
            />,
          ],
          [
            'tool',
            <Pick
              label="Tap the picture to"
              options={[
                ['move', 'Move the window'],
                ['draw', 'Draw'],
              ]}
              value={tool}
              set={hold}
            />,
          ],
          [
            'picture',
            <>
              <Pick
                label="Picture"
                options={[
                  ['house', 'House'],
                  ['letter', 'Letter'],
                  ['stripes', 'Lines'],
                ]}
                value={drawing}
                set={(d) => (open(d), draw(pixels(d)))}
              />
              <Row>
                <Do run={() => draw(img.map(() => 0))}>Empty sheet</Do>
              </Row>
            </>,
          ],
        ]}
      />
    </>
  )
}

export function Fool({ set }: { set: Sims['fool'] }) {
  const [digit, take] = useState(set.digit ?? '7'),
    [aim, target] = useState(set.aim ?? '3'),
    [by, change] = useState(set.by ?? 0),
    [kind, choose] = useState<'random' | 'aimed'>(set.kind ?? 'random')
  const net = useMemo(() => train(0.6), [])
  const start = shape(digit),
    x =
      kind === 'random'
        ? rattle(start, by / 100, 7)
        : nudge(start, push(net, start, digits.indexOf(aim)), by / 100)
  const p = says(net, x),
    top = p.indexOf(Math.max(...p)),
    wrong = digits[top] !== digit
  const c = 21
  const gray = (v: number) => {
    const g = Math.round(245 - 220 * v)
    return `rgb(${g} ${g} ${Math.min(255, g + 6)})`
  }
  return (
    <>
      <Goal
        now={{
          says: +digits[top],
          sure: Math.round(100 * p[top]),
          wrong: +wrong,
          strength: by,
          random: +(kind === 'random'),
        }}
      />
      <Stage
        h={190}
        label={`A drawn ${digit}. The network says ${digits[top]} and is ${Math.round(100 * p[top])}% sure.`}
      >
        {x.map((v, i) => (
          <rect
            key={i}
            x={2 + (i % side) * c}
            y={2 + Math.floor(i / side) * c}
            width={c + 0.4}
            height={c + 0.4}
            fill={gray(v)}
          />
        ))}
        <rect x={2} y={2} width={side * c} height={side * c} fill="none" className="as-edge" />
        <text x={86} y={186} textAnchor="middle" className="small">
          What the network gets
        </text>
        {digits.map((d, i) => (
          <g key={d} transform={`translate(196 ${8 + i * 42})`}>
            <text x={0} y={22} className="as-mid">
              {d}
            </text>
            <rect x={22} y={4} width={130} height={24} rx={6} fill="var(--shade)" />
            <rect
              x={22}
              y={4}
              width={Math.max(3, 130 * p[i])}
              height={24}
              rx={6}
              fill={i === top ? (wrong ? '#ff8f77' : '#7fe5b4') : '#9fc3ff'}
              className="as-edge thin"
            />
            <text x={159} y={21} className="small">
              {Math.round(100 * p[i])}%
            </text>
          </g>
        ))}
        <text x={196} y={186} className="small">
          How sure it is
        </text>
      </Stage>
      <Say>
        {by
          ? `Every pixel changed by ${by}%${kind === 'aimed' ? `, each in the direction that helps the ${aim}` : ', lighter or darker by chance'}. The network says ${digits[top]}.`
          : `A clean ${digit}, and the network agrees.`}
      </Say>
      <Slide label="Change per pixel" value={by} max={30} show={by + '%'} set={change} />
      <Options
        set={set}
        items={[
          [
            'kind',
            <Pick
              label="Which way each pixel goes"
              options={[
                ['random', 'By chance'],
                ['aimed', 'Aimed'],
              ]}
              value={kind}
              set={choose}
            />,
          ],
          [
            'digit',
            <Pick
              label="Drawn digit"
              options={digits.map((d) => [d, d] as const)}
              value={digit}
              set={(d) => (take(d), d === aim && target(digits.find((x) => x !== d)!))}
            />,
          ],
          [
            'aim',
            kind === 'aimed' && (
              <Pick
                label="It should see a"
                options={digits.filter((d) => d !== digit).map((d) => [d, d] as const)}
                value={aim}
                set={target}
              />
            ),
          ],
        ]}
      />
    </>
  )
}

export function Fair({ set }: { set: Sims['fair'] }) {
  const [bars, put] = useState(set.bars ?? [70, 70])
  const r = [0, 1].map((g) => lend(g, bars[g]))
  const good = r.map((x) => Math.round((100 * x.right) / x.good)),
    gap = Math.abs(r[0].given - r[1].given),
    miss = Math.abs(good[0] - good[1]),
    profit = Math.round(r[0].profit + r[1].profit)
  // The other group's bar that comes closest, for the bar that A has
  const near = (f: (x: ReturnType<typeof lend>) => number) => {
    const all = scores.map((s) => [s, Math.abs(f(lend(1, s)) - f(lend(0, bars[0])))] as const)
    put([bars[0], all.reduce((a, b) => (b[1] < a[1] ? b : a))[0]])
  }
  const wide = 17.5,
    names = ['Group A', 'Group B']
  return (
    <>
      <Goal
        now={{
          gap,
          miss,
          profit,
          same: +(bars[0] === bars[1]),
          a: bars[0],
          b: bars[1],
        }}
      />
      <Stage
        h={196}
        label={`Two groups of 100 people. ${r[0].given} and ${r[1].given} of them get a loan.`}
      >
        {[0, 1].map((g) => (
          <g key={g} transform={`translate(${6 + g * 200} 0)`}>
            <text x={0} y={14}>
              {names[g]}
            </text>
            {scores.map((s, i) => {
              const n = crowds[g][i],
                paid = (n * s) / 100,
                on = s >= bars[g]
              return (
                <g key={s} transform={`translate(${i * wide} 0)`} opacity={on ? 1 : 0.32}>
                  <rect y={160 - n * 6} width={wide - 2} height={(n - paid) * 6} fill="#ff8f77" />
                  <rect y={160 - paid * 6} width={wide - 2} height={paid * 6} fill="#3fbf86" />
                </g>
              )
            })}
            <path d={`M0 161H176`} className="sim-axis" />
            <path d={`M${(bars[g] / 10 - 1) * wide - 1} 24V168`} className="as-fence" />
            <text x={0} y={178} className="small">
              10
            </text>
            <text x={174} y={178} textAnchor="end" className="small">
              100
            </text>
            <text x={88} y={192} textAnchor="middle" className="small">
              Score
            </text>
          </g>
        ))}
      </Stage>
      <Row>
        <span className="as-key">
          <i style={{ background: '#3fbf86' }} />
          Would pay back
        </span>
        <span className="as-key">
          <i style={{ background: '#ff8f77' }} />
          Wouldn’t
        </span>
      </Row>
      {[0, 1].map((g) => (
        <Slide
          key={g}
          label={`${names[g]}: loan from`}
          value={bars[g]}
          min={10}
          max={100}
          step={10}
          set={(n) => put(bars.map((b, k) => (k === g ? n : b)))}
        />
      ))}
      <Row>
        <Do run={() => put([bars[0], bars[0]])}>Same score</Do>
        <Do run={() => near((x) => x.given)}>Same number of loans</Do>
        <Do run={() => near((x) => x.right / x.good)}>Same chance if you’d pay</Do>
        <Do run={() => put([70, 70])}>Most profit</Do>
      </Row>
      <Stats
        items={[
          ['Loans', `${r[0].given} and ${r[1].given}`],
          ['Good payers who get one', `${good[0]}% and ${good[1]}%`],
          ['Loans not paid back', `${Math.round(r[0].wrong)} and ${Math.round(r[1].wrong)}`],
          ['Profit', (profit < 0 ? '−$' : '$') + Math.abs(profit).toLocaleString('en-US')],
        ]}
      />
    </>
  )
}
