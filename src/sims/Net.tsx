import { useMemo, useState } from 'react'
import { Pause, Play, Scissors, Shuffle, StepForward } from 'lucide-react'
import type { Sims } from './model'
import {
  Count,
  Do,
  Goal,
  Hit,
  Options,
  Pick,
  Row,
  Slide,
  Stage,
  Stats,
  Toggle,
  range,
  useClock,
} from './kit'
import {
  cloud,
  feed,
  inputs,
  make,
  reshape,
  run,
  score,
  train,
  weights,
  type Act,
  type Net,
} from './net'

const W = 400,
  H = 250
const blue = [47, 128, 237],
  orange = [242, 133, 70]
const mix = (v: number) => {
  // -1 is orange, 0 is white and 1 is blue.
  const c = v < 0 ? orange : blue,
    a = Math.min(1, Math.abs(v))
  return c.map((x) => Math.round(255 + (x - 255) * a))
}
// Paint what a neuron answers for every place on the map.
function maps(net: Net, on: number[], size: number, big: number) {
  if (typeof document === 'undefined') return []
  const canvas = document.createElement('canvas'),
    pen = canvas.getContext('2d')!
  const draw = (n: number, value: (x: number, y: number) => number[], many: number) => {
    canvas.width = canvas.height = n
    const grid = range(n * n).map((i) =>
      value((((i % n) + 0.5) / n) * 2 - 1, 1 - ((Math.floor(i / n) + 0.5) / n) * 2),
    )
    return range(many).map((k) => {
      const image = pen.createImageData(n, n)
      grid.forEach((v, i) => image.data.set([...mix(v[k]), 255], i * 4))
      pen.putImageData(image, 0, 0)
      return canvas.toDataURL()
    })
  }
  const small = net.sizes
    .slice(0, -1)
    .map((n, l) =>
      draw(
        size,
        (x, y) => run(net, feed(x, y, on))[l].map((v) => (net.act === 'sigmoid' && l ? v * 2 - 1 : v)),
        n,
      ),
    )
  return [...small, draw(big, (x, y) => [run(net, feed(x, y, on)).at(-1)![0] * 2 - 1], 1)]
}
export function NetSim({ set }: { set: Sims['net'] }) {
  const [on, use] = useState(set.inputs ?? [0, 1]),
    [data, choose] = useState(set.data ?? 'circle'),
    [rate, pace] = useState(set.rate ?? 0.3)
  const points = useMemo(() => cloud(data), [data])
  const xs = useMemo(() => points.map((p) => feed(p.x, p.y, on)), [points, on]),
    ys = useMemo(() => points.map((p) => p.c), [points])
  const build = (seed = 3) => {
    const fresh = make([on.length, ...(set.layers ?? [3]), 1], set.act ?? 'tanh', seed)
    return set.trained ? train(fresh, xs, ys, rate, set.trained) : fresh
  }
  const [net, change] = useState(() => build()),
    [epochs, tally] = useState(set.trained ?? 0),
    [wire, pick] = useState<number[] | null>(null),
    [seed, reseed] = useState(3)
  const learn = (n: number) => {
    change((net) => train(net, xs, ys, rate, n))
    tally((e) => e + n)
  }
  const [running, turn] = useClock(() => learn(4), 90)
  const hidden = net.sizes.slice(1, -1)
  const shape = (layers: number[], from = on, act = net.act) => {
    change(reshape(net, [from.length, ...layers, 1], act))
    pick(null)
  }
  const { loss, accuracy } = score(net, xs, ys)
  const pictures = useMemo(() => maps(net, on, 9, 36), [net, on])
  const column = (l: number) => 26 + ((W - 58) * l) / (net.sizes.length - 1),
    line = (l: number, j: number) => (H / net.sizes[l]) * (j + 0.5),
    r = Math.min(15, H / Math.max(...net.sizes) / 2 - 2)
  const chosen = wire && net.w[wire[0]]?.[wire[1]]?.[wire[2]] !== undefined ? wire : null
  const edit = (f: (net: Net, [l, j, i]: number[]) => void) => {
    const next = structuredClone(net)
    f(next, chosen!)
    change(next)
  }
  const cuts = net.cut.flat(2).filter(Boolean).length
  return (
    <>
      <Goal
        now={{
          accuracy,
          loss,
          epochs,
          cuts,
          layers: hidden.length,
          neurons: hidden.reduce((a, b) => a + b, 0),
        }}
      />
      <div className="sim-split wide">
        <Stage h={H} w={W} live label="The network. Choose a connection to change its weight.">
          {net.w.flatMap((layer, l) =>
            layer.flatMap((row, j) =>
              row.map((w, i) => {
                const cut = net.cut[l][j][i],
                  here = chosen?.join() === [l, j, i].join()
                const at = {
                  x1: column(l),
                  y1: line(l, i),
                  x2: column(l + 1),
                  y2: line(l + 1, j),
                }
                return (
                  <Hit
                    key={[l, j, i].join()}
                    label={`Connection from layer ${l + 1}, number ${i + 1} to number ${j + 1}, weight ${cut ? 'cut' : w.toFixed(1)}`}
                    on={here}
                    run={() => pick(here ? null : [l, j, i])}
                  >
                    <line {...at} stroke="transparent" strokeWidth={9} />
                    <line
                      {...at}
                      className={cut ? 'net-cut' : here ? 'net-wire here' : 'net-wire'}
                      stroke={w < 0 ? '#f28546' : '#2f80ed'}
                      strokeWidth={cut ? 1 : 0.6 + Math.min(6, Math.abs(w) * 1.5)}
                    />
                  </Hit>
                )
              }),
            ),
          )}
          {net.sizes.flatMap((n, l) =>
            range(n).map((j) => (
              <g key={l + ',' + j} transform={`translate(${column(l)} ${line(l, j)})`}>
                <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={4} fill="#fff" />
                <image
                  href={pictures[l]?.[j]}
                  x={-r}
                  y={-r}
                  width={2 * r}
                  height={2 * r}
                  preserveAspectRatio="none"
                />
                <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={4} className="net-frame" />
                {l === 0 && (
                  <text x={-r + 4} y={r - 4} className="net-name">
                    {inputs[on[j]]}
                  </text>
                )}
              </g>
            )),
          )}
        </Stage>
        <Stage h={200} w={200} label={`The answer for every place on the map. ${accuracy}% are right.`}>
          <image
            href={pictures.at(-1)?.[0]}
            width={200}
            height={200}
            preserveAspectRatio="none"
            style={{ imageRendering: 'auto' }}
          />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={(p.x + 1) * 96 + 4}
              cy={(1 - p.y) * 96 + 4}
              r={3.6}
              className="net-dot"
              fill={p.c ? '#2f80ed' : '#f28546'}
            />
          ))}
          <rect width={200} height={200} className="net-frame" />
        </Stage>
      </div>
      {chosen ? (
        <div className="sim-tray">
          <Slide
            label="Weight"
            min={-6}
            max={6}
            step={0.1}
            value={+net.w[chosen[0]][chosen[1]][chosen[2]].toFixed(1)}
            off={net.cut[chosen[0]][chosen[1]][chosen[2]]}
            set={(v) => edit((n, [l, j, i]) => (n.w[l][j][i] = v))}
          />
          <Do run={() => edit((n, [l, j, i]) => (n.cut[l][j][i] = !n.cut[l][j][i]))}>
            <Scissors />
            {net.cut[chosen[0]][chosen[1]][chosen[2]] ? 'Connect again' : 'Cut this connection'}
          </Do>
        </div>
      ) : (
        <p className="sim-note">
          Tap a line to change or cut that connection. Blue adds, orange takes away, and thicker means
          stronger.
        </p>
      )}
      <Row>
        <Do main run={() => learn(1)} off={running}>
          <StepForward />
          One pass
        </Do>
        <Do run={() => turn(!running)}>
          {running ? <Pause /> : <Play />}
          {running ? 'Pause' : 'Train'}
        </Do>
        <Do
          run={() => {
            turn(false)
            change(make(net.sizes, net.act, seed + 1))
            reseed(seed + 1)
            tally(0)
            pick(null)
          }}
        >
          <Shuffle />
          New random weights
        </Do>
      </Row>
      <Stats
        items={[
          ['Right', accuracy + '%'],
          ['Loss', loss.toFixed(2)],
          ['Passes', epochs],
          ['Numbers to learn', weights(net)],
        ]}
      />
      <Row>
        <Count
          label="Hidden layers"
          min={0}
          max={4}
          value={hidden.length}
          set={(n) => shape(n > hidden.length ? [...hidden, hidden.at(-1) ?? 3] : hidden.slice(0, n))}
        />
        {hidden.map((n, l) => (
          <Count
            key={l}
            label={hidden.length > 1 ? 'Neurons in layer ' + (l + 1) : 'Neurons'}
            max={8}
            value={n}
            set={(v) => shape(hidden.map((x, k) => (k === l ? v : x)))}
          />
        ))}
      </Row>
      <Options
        set={set}
        items={[
          [
            ' data',
            <Pick
              label="Data"
              options={[
                ['halves', 'Two halves'],
                ['xor', 'Four corners'],
                ['circle', 'Circle'],
                ['moons', 'Two moons'],
                ['noisy', 'Noisy circle'],
              ]}
              value={data}
              set={(d) => {
                choose(d)
                tally(0)
              }}
            />,
          ],
          [
            'inputs',
            <div className="sim-pick" role="group" aria-label="Inputs">
              <span>Inputs</span>
              <div>
                {inputs.map((name, i) => (
                  <Toggle
                    key={name}
                    on={on.includes(i)}
                    set={(yes) => {
                      const next = yes ? [...on, i].sort((a, b) => a - b) : on.filter((k) => k !== i)
                      if (!next.length) return
                      use(next)
                      change(make([next.length, ...hidden, 1], net.act, seed))
                      pick(null)
                      tally(0)
                    }}
                  >
                    {name}
                  </Toggle>
                ))}
              </div>
            </div>,
          ],
          [
            'act',
            <Pick
              label="Bend"
              options={[
                ['tanh', 'tanh'],
                ['relu', 'ReLU'],
                ['sigmoid', 'Sigmoid'],
                ['none', 'None'],
              ]}
              value={net.act}
              set={(a: Act) => shape(hidden, on, a)}
            />,
          ],
          [
            'rate',
            <Slide label="Learning rate" min={0.01} max={3} step={0.01} value={rate} set={pace} />,
          ],
        ]}
      />
    </>
  )
}
