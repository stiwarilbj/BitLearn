import { useMemo, useState } from 'react'
import { Scissors, Shuffle, Undo2, Wand2 } from 'lucide-react'
import type { Sims } from './model'
import {
  Count,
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
  Transport,
  paint,
  plural,
  range,
  useClock,
} from './kit'
import { bell, dice } from './goal'
import {
  after,
  bestCut,
  blobs,
  correct,
  curveAt,
  fitCurve,
  gini,
  judge,
  kept,
  lands,
  meanError,
  nearest,
  neighbors,
  recenter,
  roll,
  scores,
  slanted,
  split,
  spread,
  within,
  type Ball,
  type Box,
  type Dot,
  type Land,
} from './learning'

const place = (v: number) => 200 + v * 66
function landscape(land: Land) {
  const n = 110,
    canvas = document.createElement('canvas'),
    pen = canvas.getContext('2d')!
  canvas.width = canvas.height = n
  const image = pen.createImageData(n, n),
    f = lands[land]
  const steps = [
    [30, 132, 108],
    [86, 190, 140],
    [178, 224, 150],
    [255, 226, 130],
    [255, 183, 107],
    [246, 132, 96],
  ]
  for (let i = 0; i < n * n; i++) {
    const h = f((((i % n) + 0.5) / n) * 6 - 3, 3 - ((Math.floor(i / n) + 0.5) / n) * 6)
    // Bands of equal height look like a map for hikers.
    const band = Math.floor(Math.sqrt(Math.max(0, h) / 4) * 14) / 14
    const at = Math.min(0.999, band) * (steps.length - 1),
      k = Math.floor(at)
    image.data.set([...steps[k].map((c, j) => c + (steps[k + 1][j] - c) * (at - k)), 255], i * 4)
  }
  pen.putImageData(image, 0, 0)
  return canvas.toDataURL()
}
export function Hill({ set }: { set: Sims['hill'] }) {
  const [land, choose] = useState<Land>(set.land ?? 'bowl'),
    [rate, pace] = useState(set.rate ?? 0.2),
    [push, momentum] = useState(set.push ?? 0),
    [noise, shake] = useState(set.noise ?? 0)
  const start = set.at ?? [-2.4, 1.9]
  const [path, go] = useState<Ball[]>([{ x: start[0], y: start[1], vx: 0, vy: 0 }])
  const picture = useMemo(() => landscape(land), [land])
  const ball = path.at(-1)!,
    height = lands[land](ball.x, ball.y),
    lost = Math.abs(ball.x) > 40 || Math.abs(ball.y) > 40
  const step = () => {
    if (lost || path.length > 200) return false
    const chance = dice(path.length * 91 + 5)
    const jolt = [bell(chance) * noise, bell(chance) * noise]
    go((p) => [...p, roll(land, p.at(-1)!, rate, push, jolt)])
  }
  const [on, turn] = useClock(step, 170)
  const drop = (x: number, y: number) => {
    turn(false)
    go([{ x, y, vx: 0, vy: 0 }])
  }
  const steps = path.length - 1
  return (
    <>
      <Goal now={{ height, steps, lost: +lost }} />
      <Stage
        h={400}
        label="A landscape seen from above. Green is low and orange is high."
        tap={(x, y) => drop((x - 200) / 66, (200 - y) / 66)}
      >
        <image href={picture} width={400} height={400} preserveAspectRatio="none" />
        <polyline
          points={path
            .map((b) =>
              [
                place(Math.max(-9, Math.min(9, b.x))),
                400 - place(Math.max(-9, Math.min(9, b.y))),
              ].join(),
            )
            .join(' ')}
          fill="none"
          stroke="#15171b"
          strokeWidth={2.5}
        />
        {path.slice(-60).map((b, i) => (
          <circle key={i} cx={place(b.x)} cy={400 - place(b.y)} r={3} fill="#15171b" />
        ))}
        <circle cx={place(ball.x)} cy={400 - place(ball.y)} r={11} className="sim-ball" />
      </Stage>
      <Say>
        {lost
          ? 'It’s gone. Every step was longer than the one before.'
          : steps
            ? `Height ${height.toFixed(2)} after ${plural(steps, 'step')}.`
            : 'Tap anywhere to drop the ball there. The darkest green is the lowest place.'}
      </Say>
      <Transport
        on={on}
        turn={turn}
        step={step}
        done={lost}
        fresh={!steps}
        play="Roll"
        reset={() => drop(path[0].x, path[0].y)}
      />
      <Slide label="Learning rate" min={0.02} max={2.4} step={0.02} value={rate} set={pace} />
      <Options
        set={set}
        items={[
          ['push', <Slide label="Momentum" max={0.95} step={0.05} value={push} set={momentum} />],
          ['noise', <Slide label="Noise in each step" max={3} step={0.25} value={noise} set={shake} />],
          [
            ' land',
            <Pick
              label="Landscape"
              options={[
                ['bowl', 'Bowl'],
                ['valley', 'Narrow valley'],
                ['two', 'Two valleys'],
              ]}
              value={land}
              set={(l) => {
                choose(l)
                drop(start[0], start[1])
              }}
            />,
          ],
        ]}
      />
    </>
  )
}

const read = (s: string): Dot[] =>
  s.split(' ').map((p) => {
    const [x, y] = p.split(',').map(Number)
    return { x, y }
  })
const cx = (x: number) => 20 + x * 36,
  cy = (y: number) => 240 - y * 22
export function Curve({ set }: { set: Sims['curve'] }) {
  const [dots, put] = useState(() => read(set.points)),
    [degree, bend] = useState(set.degree ?? 1),
    [penalty, punish] = useState(set.penalty ?? 0),
    [loss, measure] = useState(set.loss ?? 'square'),
    [hand, move] = useState(set.hand)
  // Every third point is kept aside to test the curve.
  const aside = (i: number) => !!set.hold && i % 3 === 2
  const known = dots.filter((_, i) => !aside(i)),
    fresh = dots.filter((_, i) => aside(i))
  const w = useMemo(
    () => (known.length ? fitCurve(known, degree, penalty, loss) : [0]),
    [dots, degree, penalty, loss],
  )
  const f = (x: number) => (hand ? hand[0] * x + hand[1] : curveAt(w, x))
  const a = meanError(known, f, loss),
    b = meanError(fresh, f, loss)
  const line = range(121)
    .map((i) => [cx(i / 12), cy(Math.max(-3, Math.min(13, f(i / 12))))].map((v) => v.toFixed(1)).join())
    .join(' ')
  const name = ['Flat line', 'Straight line', 'One bend'][degree] ?? degree - 1 + ' bends'
  return (
    <>
      <Goal now={{ known: a, fresh: b, degree, loss: a, points: dots.length }} />
      <Stage
        h={260}
        label={`${dots.length} points and the current line`}
        tap={
          set.fixed
            ? undefined
            : (x, y) => {
                const p = { x: +((x - 20) / 36).toFixed(1), y: +((240 - y) / 22).toFixed(1) }
                if (p.x >= 0 && p.x <= 10 && p.y >= 0 && p.y <= 10 && dots.length < 30) put([...dots, p])
              }
        }
      >
        <clipPath id="curve-box">
          <rect x={20} y={12} width={360} height={228} />
        </clipPath>
        <path d="M20 12V240H380" className="sim-axis" />
        <g clipPath="url(#curve-box)">
          {(hand || set.loss) &&
            known.map((d, i) => {
              const gap = Math.abs(cy(f(d.x)) - cy(d.y))
              return loss === 'square' ? (
                <rect
                  key={i}
                  x={cx(d.x)}
                  y={Math.min(cy(d.y), cy(f(d.x)))}
                  width={gap}
                  height={gap}
                  className="curve-gap"
                />
              ) : (
                <path key={i} d={`M${cx(d.x)} ${cy(d.y)}V${cy(f(d.x))}`} className="curve-gap" />
              )
            })}
          <polyline points={line} className="sim-line" />
        </g>
        {dots.map((d, i) => (
          <Hit
            key={i}
            off={set.fixed || dots.length < 3}
            label={`Remove the point at ${d.x}, ${d.y}`}
            run={() => put(dots.filter((_, k) => k !== i))}
          >
            <circle cx={cx(d.x)} cy={cy(d.y)} r={14} fill="transparent" />
            <circle
              cx={cx(d.x)}
              cy={cy(d.y)}
              r={6.5}
              className="sim-dot"
              fill={aside(i) ? 'var(--bg)' : '#ffcf4a'}
            />
          </Hit>
        ))}
      </Stage>
      <Stats
        items={
          set.hold
            ? [
                ['Error on known points', a.toFixed(2)],
                ['Error on new points', b.toFixed(2)],
              ]
            : [
                [loss === 'square' ? 'Mean squared error' : 'Mean absolute error', a.toFixed(2)],
                ['Points', dots.length],
              ]
        }
      />
      {hand ? (
        <>
          <Slide
            label="Slope"
            min={-2}
            max={2}
            step={0.05}
            value={hand[0]}
            set={(v) => move([v, hand[1]])}
          />
          <Slide
            label="Start"
            min={-2}
            max={10}
            step={0.1}
            value={hand[1]}
            set={(v) => move([hand[0], v])}
          />
        </>
      ) : (
        <Slide label="Shape" max={9} value={degree} set={bend} show={name} />
      )}
      {set.penalty !== undefined && (
        <Slide
          label="Penalty for bending"
          max={6}
          value={penalty ? Math.round(Math.log10(penalty) + 4) : 0}
          set={(v) => punish(v ? 10 ** (v - 4) : 0)}
          show={penalty ? String(penalty) : 'none'}
        />
      )}
      {set.loss && (
        <Pick
          label="Count the errors"
          options={[
            ['square', 'Squared'],
            ['absolute', 'As they are'],
          ]}
          value={loss}
          set={measure}
        />
      )}
      <Row>
        {hand && (
          <Do
            main
            run={() => {
              const [m, s] = [fitCurve(known, 1, 0, loss)].map((q) => [
                +((curveAt(q, 10) - curveAt(q, 0)) / 10).toFixed(2),
                +curveAt(q, 0).toFixed(1),
              ])[0]
              move(hand[0] === m && hand[1] === s ? [0, 5] : [m, s])
            }}
          >
            <Wand2 />
            Let the computer do it
          </Do>
        )}
        <Reset
          run={() => {
            put(read(set.points))
            bend(set.degree ?? 1)
            punish(set.penalty ?? 0)
            measure(set.loss ?? 'square')
            move(set.hand)
          }}
        />
      </Row>
      <p className="sim-note">
        {!set.fixed && 'Tap the chart to add a point, or tap a point to remove it. '}
        {set.hold && 'Yellow points are used for fitting, and the empty ones only for testing.'}
      </p>
    </>
  )
}

const spots = [
  [2.4, 7.4],
  [7.3, 7.2],
  [5, 2.4],
]
const sx = (v: number) => v * 40,
  sy = (v: number) => 300 - v * 30
export function Groups({ set }: { set: Sims['groups'] }) {
  return set.mode === 'near' ? <Near set={set} /> : <Means set={set} />
}
function Near({ set }: { set: Sims['groups'] }) {
  // For the lesson on scaling, only up and down tells the groups apart. Left and right is noise.
  const wide = set.stretch !== undefined
  const dots = useMemo(() => {
    if (!wide)
      return blobs(
        21,
        [
          [3.4, 6.2],
          [6.5, 4],
        ],
        14,
        1.5,
      )
    const two = [
      [5, 6.7],
      [5, 3.3],
    ]
    return blobs(5, two, 14, 1).map((d) => ({ ...d, x: Math.max(0.4, Math.min(9.6, d.x * 2.3 - 6.5)) }))
  }, [wide])
  const [p, move] = useState<Dot>(wide ? { x: 2.5, y: 6.1 } : { x: 4.9, y: 5.3 }),
    [k, count] = useState(set.k ?? 1),
    [stretch, pull] = useState(set.stretch ?? 1)
  const mine = neighbors(p, dots, k, stretch)
  const votes = mine.filter((i) => dots[i].c).length
  const reach = Math.max(...mine.map((i) => Math.hypot((dots[i].x - p.x) * stretch, dots[i].y - p.y)))
  return (
    <>
      <Goal now={{ k, votes }} />
      <Stage
        h={300}
        label="Labeled points and one new point"
        tap={(x, y) => move({ x: +(x / 40).toFixed(1), y: +((300 - y) / 30).toFixed(1) })}
      >
        <ellipse
          cx={sx(p.x)}
          cy={sy(p.y)}
          rx={(reach / stretch) * 40}
          ry={reach * 30}
          className="sim-reach"
          clipPath="url(#near-box)"
        />
        <clipPath id="near-box">
          <rect width={400} height={300} rx={8} />
        </clipPath>
        {mine.map((i) => (
          <path
            key={i}
            d={`M${sx(p.x)} ${sy(p.y)}L${sx(dots[i].x)} ${sy(dots[i].y)}`}
            className="sim-axis"
          />
        ))}
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={sx(d.x)}
            cy={sy(d.y)}
            r={mine.includes(i) ? 9 : 6.5}
            className="sim-dot"
            fill={d.c ? '#9fc3ff' : '#ffcf4a'}
          />
        ))}
        <rect
          x={sx(p.x) - 10}
          y={sy(p.y) - 10}
          width={20}
          height={20}
          className="sim-dot"
          fill={votes * 2 > k ? '#2f80ed' : '#e9a800'}
        />
      </Stage>
      <Say>
        {votes} of {k} {k === 1 ? 'neighbor is' : 'neighbors are'} blue, so the square becomes{' '}
        <b>{votes * 2 > k ? 'blue' : 'yellow'}</b>.
      </Say>
      <Slide
        label="Neighbors that vote"
        min={0}
        max={9}
        value={(k - 1) / 2}
        set={(v) => count(2 * v + 1)}
        show={String(k)}
      />
      <Slide
        label="Importance of left and right"
        min={0.1}
        max={5}
        step={0.1}
        value={stretch}
        set={pull}
        show={'× ' + stretch}
      />
      <Row>
        <Do
          main
          run={() => {
            const go = dice(Math.round(p.x * 100 + p.y * 7919))
            move({ x: +(1 + go() * 8).toFixed(1), y: +(1 + go() * 8).toFixed(1) })
          }}
        >
          <Shuffle />
          Another place
        </Do>
      </Row>
      <p className="sim-note">Or tap the map to put the square there.</p>
    </>
  )
}
function Means({ set }: { set: Sims['groups'] }) {
  const cloud = () => blobs(8, spots, 13, 1).map(({ x, y }) => ({ x, y }))
  const begin = (k: number, seed: number) => {
    if (set.bad && seed === 1 && k === 3)
      return [
        { x: 1.6, y: 8.2 },
        { x: 3.2, y: 6.6 },
        { x: 6.4, y: 4.6 },
      ]
    const go = dice(seed * 77)
    return range(k).map(() => ({ x: 1 + go() * 8, y: 1 + go() * 8 }))
  }
  const [dots, put] = useState<Dot[]>(cloud),
    [k, count] = useState(set.k ?? 3),
    [seed, reseed] = useState(1),
    [centers, move] = useState(() => begin(set.k ?? 3, 1)),
    [owner, assign] = useState<number[]>([]),
    [moves, tally] = useState(0),
    [settled, rest] = useState(false)
  const sum = owner.length ? spread(dots, owner, centers) : NaN
  const again = (n = k, s = seed) => {
    move(begin(n, s))
    assign([])
    tally(0)
    rest(false)
  }
  // One half step: first everyone picks a center, then the centers move.
  const turnNext = owner.length > 0 && moves % 2 === 1
  const step = () => {
    if (settled) return false
    if (!turnNext) {
      const next = dots.map((d) => nearest(d, centers))
      if (owner.length && next.every((o, i) => o === owner[i])) {
        rest(true)
        return false
      }
      assign(next)
    } else move(recenter(dots, owner, centers))
    tally(moves + 1)
  }
  const [on, turn] = useClock(step, 650)
  return (
    <>
      <Goal now={{ k, moves, spread: sum, settled: +settled }} />
      <Stage
        h={300}
        label={`${dots.length} points and ${k} centers`}
        tap={(x, y) => {
          if (dots.length > 60) return
          put([...dots, { x: x / 40, y: (300 - y) / 30 }])
          assign([])
          tally(0)
          rest(false)
        }}
      >
        {owner.length === dots.length &&
          dots.map((d, i) => (
            <path
              key={i}
              d={`M${sx(d.x)} ${sy(d.y)}L${sx(centers[owner[i]].x)} ${sy(centers[owner[i]].y)}`}
              stroke={paint(owner[i])}
              strokeWidth={2}
            />
          ))}
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={sx(d.x)}
            cy={sy(d.y)}
            r={6}
            className="sim-dot"
            fill={owner[i] === undefined ? 'var(--bg)' : paint(owner[i])}
          />
        ))}
        {centers.map((c, i) => (
          <g
            key={i}
            className="sim-glide"
            style={{ transform: `translate(${sx(c.x)}px, ${sy(c.y)}px)` }}
          >
            <path
              d="M0-13 4-4 13-4 6 2 9 12 0 6-9 12-6 2-13-4-4-4Z"
              className="sim-dot"
              fill={paint(i)}
            />
          </g>
        ))}
      </Stage>
      <Say>
        {settled
          ? 'Nobody changed sides, so it’s finished.'
          : !owner.length
            ? 'Stars are the centers. First, every point joins the nearest one.'
            : turnNext
              ? 'Everyone has picked a star. Next, each star moves to the middle of its points.'
              : 'The stars have moved. Next, every point picks again.'}
      </Say>
      <Stats
        items={[
          ['Half steps', moves],
          ['Total distance', Number.isNaN(sum) ? '–' : sum.toFixed(0)],
        ]}
      />
      <Transport on={on} turn={turn} step={step} done={settled} fresh={!moves} reset={() => again()} />
      <Row>
        <Count
          label="Centers"
          max={6}
          value={k}
          set={(n) => {
            count(n)
            again(n)
          }}
        />
        <Do
          run={() => {
            turn(false)
            reseed(seed + 1)
            again(k, seed + 1)
          }}
        >
          <Shuffle />
          New starting places
        </Do>
      </Row>
      <p className="sim-note">Tap the map to add points of your own.</p>
    </>
  )
}

const whole: Box = { x0: 0, x1: 10, y0: 0, y1: 10 }
export function Cuts({ set }: { set: Sims['cuts'] }) {
  const data = useMemo(() => {
    const go = dice(31)
    return range(84).map((i) => {
      const x = +(0.3 + go() * 9.4).toFixed(2),
        y = +(0.3 + go() * 9.4).toFixed(2)
      const c = +((x > 4 && y > 5) || x > 7.6)
      return { x, y, c: set.noisy && go() < 0.13 ? 1 - c : c, test: i % 3 === 2 }
    })
  }, [set.noisy])
  const train = data.filter((d) => !d.test),
    test = data.filter((d) => d.test)
  const grow = (n: number) => {
    let boxes = [whole]
    for (let i = 0; i < n; i++) boxes = best(boxes) ?? boxes
    return boxes
  }
  function best(boxes: Box[]) {
    const all = boxes
      .map((b, i) => {
        const cut = bestCut(train, b),
          mine = train.filter((d) => within(d, b))
        return { i, cut, gain: cut ? (gini(mine) - cut.left) * mine.length : 0 }
      })
      .filter((c) => c.cut)
      .sort((a, b) => b.gain - a.gain)[0]
    if (!all) return
    return boxes.flatMap((b, i) => (i === all.i ? split(b, all.cut!.axis, all.cut!.at) : [b]))
  }
  const [past, push] = useState<Box[][]>(() => range((set.start ?? 0) + 1).map(grow)),
    [at, pick] = useState(0),
    [axis, turn] = useState<'x' | 'y'>('x'),
    [cut, move] = useState(5)
  const boxes = past.at(-1)!,
    b = boxes[Math.min(at, boxes.length - 1)]
  const [low, high] = axis === 'x' ? [b.x0, b.x1] : [b.y0, b.y1]
  const line = Math.max(low + 0.2, Math.min(high - 0.2, cut))
  const mine = train.filter((d) => within(d, b))
  const mixed = boxes.reduce((s, x) => {
    const d = train.filter((p) => within(p, x))
    return s + (gini(d) * d.length) / train.length
  }, 0)
  const known = correct(train, train, boxes),
    fresh = correct(test, train, boxes)
  const next = best(boxes)
  return (
    <>
      <Goal now={{ boxes: boxes.length, mixed, known, fresh }} />
      <Stage h={300} live label="A map cut into boxes. Choose the box to cut next.">
        {boxes.map((x, i) => {
          const d = train.filter((p) => within(p, x)),
            blue = d.filter((p) => p.c).length * 2 > d.length
          return (
            <Hit key={i} label={`Box ${i + 1} with ${d.length} points`} on={x === b} run={() => pick(i)}>
              <rect
                x={sx(x.x0)}
                y={sy(x.y1)}
                width={sx(x.x1 - x.x0)}
                height={(x.y1 - x.y0) * 30}
                fill={blue ? '#9fc3ff' : '#ffcf4a'}
                fillOpacity={0.35}
                className={x === b ? 'cuts-box here' : 'cuts-box'}
              />
            </Hit>
          )
        })}
        {train.map((d, i) => (
          <circle
            key={i}
            cx={sx(d.x)}
            cy={sy(d.y)}
            r={5.5}
            className="sim-dot still"
            fill={d.c ? '#2f80ed' : '#ffcf4a'}
          />
        ))}
        <path
          className="cuts-line"
          d={
            axis === 'x'
              ? `M${sx(line)} ${sy(b.y1)}V${sy(b.y0)}`
              : `M${sx(b.x0)} ${sy(line)}H${sx(b.x1)}`
          }
        />
      </Stage>
      <Say>
        This box has a mix of <b>{gini(mine).toFixed(2)}</b>. After this cut, it’d be{' '}
        <b>{after(train, b, axis, line).toFixed(2)}</b>.
      </Say>
      <Pick
        label="Ask about"
        options={[
          ['x', 'Left or right'],
          ['y', 'Up or down'],
        ]}
        value={axis}
        set={turn}
      />
      <Slide
        label="Where"
        min={+(low + 0.2).toFixed(1)}
        max={+(high - 0.2).toFixed(1)}
        step={0.1}
        value={+line.toFixed(1)}
        set={move}
      />
      <Row>
        <Do
          run={() =>
            push([...past, boxes.flatMap((x) => (x === b ? split(b, axis, +line.toFixed(1)) : [x]))])
          }
          off={high - low < 0.6 || boxes.length > 23}
        >
          <Scissors />
          Cut here
        </Do>
        <Do main off={!next || boxes.length > 23} run={() => push([...past, next!])}>
          <Wand2 />
          Best next cut
        </Do>
        <Do off={past.length < 2} run={() => push(past.slice(0, -1))}>
          <Undo2 />
          Undo
        </Do>
      </Row>
      <Stats
        items={[
          ['Boxes', boxes.length],
          ['Right on known points', known + '%'],
          ['Right on new points', fresh + '%'],
        ]}
      />
    </>
  )
}

export function Piles({ set }: { set: Sims['piles'] }) {
  const [cut, move] = useState(set.cut ?? 50),
    [gap, part] = useState(set.gap ?? 26),
    [rare, share] = useState(set.rare ?? 40),
    [miss, price] = useState(set.miss ?? 1)
  const list = useMemo(() => scores(gap, rare), [gap, rare])
  const m = judge(list, cut),
    cost = m.misses * miss + m.alarms
  const heights = new Map<number, number>()
  const px = (v: number) => 14 + v * 3.72
  const curve = range(51).map((i) => judge(list, i * 2))
  const spot = (j: typeof m) => [8 + (j.alarms / Math.max(1, 100 - rare)) * 104, 112 - j.recall * 104]
  return (
    <>
      <Goal
        now={{
          precision: Math.round(m.precision * 100),
          recall: Math.round(m.recall * 100),
          f1: Math.round(m.f1 * 100),
          accuracy: Math.round(m.accuracy * 100),
          misses: m.misses,
          alarms: m.alarms,
          cost,
        }}
      />
      <Stage h={170} label={`Two piles of scores with a cutoff at ${cut}`}>
        <rect x={px(cut)} y={4} width={396 - px(cut)} height={150} className="piles-side" />
        {[...list]
          .sort((a, b) => +a.yes - +b.yes)
          .map((s, i) => {
            const column = Math.floor(s.v / 3),
              level = heights.get(column) ?? 0
            heights.set(column, level + 1)
            return (
              <rect
                key={i}
                x={px(column * 3) + 1}
                y={142 - level * 11.5}
                width={9.4}
                height={9.6}
                rx={2}
                fill={s.yes ? '#ffa593' : '#9fc3ff'}
                className="sim-dot still"
                opacity={s.v >= cut === s.yes ? 1 : 0.5}
              />
            )
          })}
        <path d={`M${px(cut)} 2V156`} className="cuts-line" />
        <text x={8} y={168}>
          stays quiet
        </text>
        <text x={392} y={168} textAnchor="end">
          raises an alarm
        </text>
      </Stage>
      <Slide label="Cutoff" min={2} max={98} value={cut} set={move} />
      <div className="sim-split">
        <div className="piles-table" role="table" aria-label="What happened to the 100 cases">
          {[
            ['Caught', m.hit, '#ffa593'],
            ['Missed', m.misses, 'transparent'],
            ['False alarms', m.alarms, 'transparent'],
            ['Rightly quiet', m.quiet, '#9fc3ff'],
          ].map(([name, n, color]) => (
            <div
              key={name}
              role="cell"
              style={{ background: `color-mix(in srgb, ${color} 55%, var(--bg))` }}
            >
              <b>{n}</b>
              {name}
            </div>
          ))}
        </div>
        {set.curve && (
          <Stage w={122} h={128} small label="Caught cases against false alarms, for every cutoff">
            <path d="M8 4V112H118" className="sim-axis" />
            <path d="M8 112 112 8" className="sim-axis dash" />
            <polyline points={curve.map((j) => spot(j).join()).join(' ')} className="sim-line" />
            <circle cx={spot(m)[0]} cy={spot(m)[1]} r={5} className="sim-ball" />
            <text x={60} y={126} textAnchor="middle" fontSize={10}>
              false alarms
            </text>
          </Stage>
        )}
      </div>
      <Stats
        items={[
          ['Precision', Math.round(m.precision * 100) + '%'],
          ['Recall', Math.round(m.recall * 100) + '%'],
          ['F1', Math.round(m.f1 * 100) + '%'],
          ['Accuracy', Math.round(m.accuracy * 100) + '%'],
          ...(set.miss ? [['Cost', '$' + cost] as const] : []),
        ]}
      />
      <Options
        set={set}
        items={[
          ['gap', <Slide label="Distance between the piles" max={70} value={gap} set={part} />],
          [
            'rare',
            <Slide label="Cases to find, out of 100" min={2} max={60} value={rare} set={share} />,
          ],
        ]}
      />

      {!!set.miss && (
        <Slide
          label="Price of a miss, if a false alarm costs $1"
          min={1}
          max={50}
          value={miss}
          set={price}
          show={'$' + miss}
        />
      )}
    </>
  )
}

export function Shadow({ set }: { set: Sims['shadow'] }) {
  const dots = useMemo(() => slanted(), [])
  const [angle, turn] = useState(set.angle ?? 100),
    [lines, show] = useState(true)
  const t = (angle * Math.PI) / 180,
    ux = Math.cos(t),
    uy = Math.sin(t)
  const share = kept(dots, angle)
  const X = (v: number) => 200 + v * 32,
    Y = (v: number) => 140 - v * 32
  return (
    <>
      <Goal now={{ kept: Math.round(share * 100) }} />
      <Stage
        h={280}
        label={`Points and a line at ${angle} degrees that keeps ${Math.round(share * 100)}%`}
      >
        <path
          d={`M${X(-ux * 4.1)} ${Y(-uy * 4.1)}L${X(ux * 4.1)} ${Y(uy * 4.1)}`}
          className="sim-line"
        />
        {dots.map((d, i) => {
          const a = d.x * ux + d.y * uy
          return (
            <g key={i}>
              {lines && (
                <path d={`M${X(d.x)} ${Y(d.y)}L${X(a * ux)} ${Y(a * uy)}`} className="sim-axis thin" />
              )}
              <circle cx={X(d.x)} cy={Y(d.y)} r={5.5} className="sim-dot" fill="#9fc3ff" />
              <circle cx={X(a * ux)} cy={Y(a * uy)} r={4} fill="#e4572e" />
            </g>
          )
        })}
      </Stage>
      <Say>
        The shadows keep <b>{Math.round(share * 100)}%</b> of the spread.{' '}
        {share > 0.92
          ? 'One number per point says nearly everything.'
          : share < 0.12
            ? 'They’re all on one heap, so you can’t tell the points apart.'
            : 'Some points that are far apart cast nearly the same shadow.'}
      </Say>
      <Slide label="Angle of the line" max={180} value={angle} set={turn} show={angle + '°'} />
      <Row>
        <Toggle on={lines} set={show}>
          Show what gets lost
        </Toggle>
      </Row>
    </>
  )
}
