import { useRef, useState } from 'react'
import { Pick, Slide } from '../sims/kit'
import { overlap, stereo, suppress } from './geometry'

const labels = ['A', 'B', 'C'],
  palette = ['#2255c3', '#8e33c0', '#006753']
const scene = [
  { x: 46, y: 52, w: 95, h: 86, score: 95 },
  { x: 52, y: 45, w: 100, h: 89, score: 77 },
  { x: 148, y: 55, w: 90, h: 86, score: 85 },
]
export function Boxes() {
  const [boxes, place] = useState(scene),
    [selected, select] = useState(1),
    [threshold, limit] = useState(50)
  const active = boxes[selected],
    drag = useRef<{ x: number; y: number; i: number } | null>(null)
  const move = (i: number, patch: Partial<typeof active>) =>
    place((list) =>
      list.map((box, j) => {
        if (i !== j) return box
        const next = { ...box, ...patch }
        return {
          ...next,
          x: Math.min(320 - next.w, Math.max(0, Math.round(next.x))),
          y: Math.min(180 - next.h, Math.max(0, Math.round(next.y))),
        }
      }),
    )
  const results = suppress(boxes, threshold / 100)
  return (
    <div className="nn-lab">
      <small>
        Drag a proposal onto either apple. Starting with the highest score, each retained box suppresses
        lower scores above the overlap limit. Dashed boxes drop out.
      </small>
      <svg
        viewBox="0 0 320 180"
        style={{
          display: 'block',
          width: '100%',
          touchAction: 'none',
          borderRadius: 14,
          background: '#f5ebd7',
        }}
        aria-label="Three movable apple detections. Sliders below also move the selected box."
        role="img"
        onPointerMove={(ev) => {
          const d = drag.current
          if (!d) return
          const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
            ev.currentTarget.getScreenCTM()!.inverse(),
          )
          move(d.i, { x: p.x - d.x, y: p.y - d.y })
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <path fill="#e7c997" d="M0 124H320V180H0Z" />
        {[93, 193].map((x, i) => (
          <g key={i} transform={'translate(' + x + ' 92)'}>
            <ellipse cy="42" rx="50" ry="9" fill="#bc8554" opacity=".45" />
            <path
              d="M0 -32Q-47 -50 -44 0Q-37 53 0 40Q36 56 45 0Q48 -52 0 -32Z"
              fill={i ? '#f78b3e' : '#ee4c52'}
              stroke="#713243"
              strokeWidth="2"
            />
            <path d="M0 -30Q-4 -42 5 -55" fill="none" stroke="#4d3726" strokeWidth="5" />
            <path d="M0 -44Q7 -63 28 -55Q24 -40 0 -44" fill="#32936b" />
            <ellipse cx="-26" cy="-14" rx="6" ry="10" fill="white" opacity=".62" />
          </g>
        ))}
        {[...results]
          .sort((a, b) => Number(a.i === selected) - Number(b.i === selected))
          .map(({ i, by }) => {
            const box = boxes[i],
              x = box.x,
              y = box.y,
              labelX = i === 1 ? x + box.w - 42 : x,
              labelY = i === 0 ? y + box.h - 16 : y
            return (
              <g
                key={i}
                style={{ cursor: 'grab' }}
                onPointerDown={(ev) => {
                  const svg = ev.currentTarget.ownerSVGElement!
                  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
                    svg.getScreenCTM()!.inverse(),
                  )
                  drag.current = { i, x: p.x - x, y: p.y - y }
                  svg.setPointerCapture(ev.pointerId)
                  select(i)
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={box.w}
                  height={box.h}
                  fill={palette[i]}
                  fillOpacity={i === selected ? 0.12 : 0}
                  stroke={palette[i]}
                  strokeDasharray={by === undefined ? '' : '5 4'}
                  strokeWidth={i === selected ? 3 : 2}
                />
                <rect x={labelX} y={labelY} width="42" height="16" fill={palette[i]} />
                <text x={labelX + 4} y={labelY + 12} fontSize="11" fontWeight={700} fill="white">
                  {labels[i]} {box.score}%
                </text>
              </g>
            )
          })}
      </svg>
      <div aria-live="polite" className="nn-measures">
        {results.map(({ i, by }) => (
          <span key={i}>
            {labels[i]} · {boxes[i].score}%<b>{by === undefined ? 'Keep' : 'Drop by ' + labels[by]}</b>
          </span>
        ))}
      </div>
      <small>
        {[
          [0, 1],
          [0, 2],
          [1, 2],
        ]
          .map(
            ([i, j]) =>
              labels[i] +
              ' ∩ ' +
              labels[j] +
              ' IoU ' +
              (100 * overlap(boxes[i], boxes[j])).toFixed(1) +
              '%',
          )
          .join(' · ')}
      </small>
      <Slide label="Overlap limit" value={threshold} set={limit} max={100} show={threshold + '%'} />
      <Pick
        label="Edit box"
        value={selected}
        set={select}
        options={labels.map((l, i) => [i, l] as const)}
      />
      <div className="nn-two">
        <Slide label="Left" value={active.x} max={320 - active.w} set={(x) => move(selected, { x })} />
        <Slide label="Top" value={active.y} max={180 - active.h} set={(y) => move(selected, { y })} />
        <Slide
          label="Box width"
          value={active.w}
          min={44}
          max={185}
          set={(w) => move(selected, { w })}
        />
        <Slide
          label="Confidence"
          value={active.score}
          min={1}
          max={99}
          set={(score) => move(selected, { score })}
        />
      </div>
      <button
        className="sim-do"
        onClick={() => {
          place(scene)
          select(1)
          limit(50)
        }}
      >
        Reset boxes
      </button>
    </div>
  )
}

export function Rig() {
  const [base, space] = useState(12),
    [depth, move] = useState(160),
    [focal, zoom] = useState(180),
    [error, slip] = useState(0)
  const { disparity, matched, estimate } = stereo(base, depth, focal, error)
  const gap = disparity / 2
  return (
    <div className="nn-lab">
      <small>
        Align the same buoy in both views. The blue mast marks its true center. Shift the right image
        match by one pixel and watch the inferred distance change.
      </small>
      <svg
        viewBox="0 0 320 202"
        style={{ display: 'block', width: '100%' }}
        role="img"
        aria-label={
          'Stereo views with disparity ' + disparity.toFixed(2) + ' pixels and measured shift ' + matched
        }
      >
        {[0, 1].map((i) => {
          const u = 76 + (i ? -gap : gap)
          return (
            <g key={i} transform={'translate(' + 168 * i + ' 0)'}>
              <rect width="152" height="112" rx="12" fill="#bfe7ff" />
              <path d="M0 74H152V100Q152 112 140 112H12Q0 112 0 100Z" fill="#459bbd" />
              <circle cx="23" cy="39" r="12" fill="#ffd070" />
              <path d="M0 73L49 50L95 68L121 46L152 69V76H0" fill="#687bb2" />
              <text x="76" y="17" textAnchor="middle" fontWeight="bold" fill="#152745" fontSize="12">
                {i ? 'Right eye' : 'Left eye'}
              </text>
              <g
                transform={
                  'translate(' + u + ' 83) scale(' + Math.min(1.3, 0.3 + (focal / depth) * 0.5) + ')'
                }
              >
                <path d="M-14 -9H14L10 3H-10Z" fill="#ff7556" stroke="#17375d" strokeWidth="2" />
                <path d="M0 -10V-37" stroke="#164078" strokeWidth="4" />
                <path d="M1 -36L15 -31L1 -25Z" fill="#e44652" />
              </g>
              <path d="M0 87H152" stroke="white" strokeDasharray="3 3" />
              <path d={'M' + (i ? 76 + gap - matched : u) + ' 32v66'} stroke="#ffdd3e" strokeWidth="2" />
            </g>
          )
        })}
        <rect x="12" y="127" width="296" height="63" rx="12" fill="#ecf2fa" />
        {[0, 1].map((i) => (
          <g key={i}>
            <text x="29" y={151 + 24 * i} fontSize="12" fill="#162743">
              {i ? 'Right' : 'Left'}
            </text>
            <path d={'M78 ' + (147 + 24 * i) + 'h207'} stroke="#b2c3e2" strokeWidth="2" />
            <circle cx={180 + (i ? -gap : gap) * 2} cy={147 + i * 24} r="6" fill="#235bd3" />
            <circle cx={180 + (gap - i * matched) * 2} cy={147 + i * 24} r="3" fill="#ffd740" />
          </g>
        ))}
      </svg>
      <div className="nn-measures" aria-live="polite">
        <span>
          True shift<b>{disparity.toFixed(2)} px</b>
        </span>
        <span>
          Matched<b>{matched} px</b>
        </span>
        <span>
          Depth<b>{estimate === null ? 'Invalid' : estimate.toFixed(1) + ' cm'}</b>
        </span>
      </div>
      <small>
        The two rows align the views on one scale. Yellow shows the chosen match rounded to a pixel.
        Depth equals focal length times spacing divided by matched shift.
      </small>
      <Slide
        label="Buoy range"
        value={depth}
        set={move}
        min={100}
        max={800}
        step={10}
        show={depth + ' cm'}
      />
      <Slide label="Lens spacing" value={base} set={space} min={2} max={24} show={base + ' cm'} />
      <Slide label="Focal pixels" value={focal} set={zoom} min={100} max={300} step={10} />
      <Slide label="Match error" value={error} set={slip} min={-4} max={4} show={error + ' px'} />
      <button
        className="sim-do"
        onClick={() => {
          space(12)
          move(160)
          zoom(180)
          slip(0)
        }}
      >
        Reset rig
      </button>
    </div>
  )
}
