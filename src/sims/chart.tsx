import type { ReactNode } from 'react'
import { Stage } from './kit'

type Span = readonly [number, number]
type Tick = readonly [number, string]
// A small diagram with two axes. Lines and dots come as plain numbers, and `children` can draw more
// with the same scales.
export function Chart(p: {
  x: Span
  y: Span
  xs: readonly Tick[]
  ys: readonly Tick[]
  name: string
  side?: string
  label: string
  h?: number
  lines?: { at: number[][]; color?: string; dash?: boolean; thin?: boolean }[]
  dots?: { x: number; y: number; fill?: string; r?: number }[]
  children?: (px: (v: number) => number, py: (v: number) => number) => ReactNode
  live?: boolean
  tap?: (x: number, y: number) => void
}) {
  const h = p.h ?? 200,
    [left, right, top, low] = [44, 388, p.side ? 24 : 12, h - 36]
  const px = (v: number) => left + ((v - p.x[0]) / (p.x[1] - p.x[0])) * (right - left),
    py = (v: number) => low - ((v - p.y[0]) / (p.y[1] - p.y[0])) * (low - top)
  const cut = (v: number, [a, b]: Span) => Math.min(b, Math.max(a, v))
  return (
    <Stage
      h={h}
      label={p.label}
      live={p.live}
      tap={
        p.tap &&
        ((x, y) =>
          p.tap!(
            p.x[0] + ((cut(x, [left, right]) - left) / (right - left)) * (p.x[1] - p.x[0]),
            p.y[0] + ((low - cut(y, [top, low])) / (low - top)) * (p.y[1] - p.y[0]),
          ))
      }
    >
      {p.ys.map(([v, name]) => (
        <g key={v}>
          <path className="hc-grid" d={`M${left} ${py(v)}H${right}`} />
          <text className="small hc-soft" x={left - 6} y={py(v) + 4} textAnchor="end">
            {name}
          </text>
        </g>
      ))}
      {p.xs.map(([v, name]) => (
        <text key={v} className="small hc-soft" x={px(v)} y={low + 15} textAnchor="middle">
          {name}
        </text>
      ))}
      <path className="sim-axis" d={`M${left} ${top}V${low}H${right}`} />
      <text className="small" x={(left + right) / 2} y={h - 5} textAnchor="middle">
        {p.name}
      </text>
      {p.side && (
        <text className="small" x={left - 38} y={12}>
          {p.side}
        </text>
      )}
      {p.lines?.map((l, i) => (
        <polyline
          key={i}
          className={'hc-line' + (l.dash ? ' dash' : '') + (l.thin ? ' thin' : '')}
          style={{ stroke: l.color }}
          points={l.at.map(([x, y]) => px(cut(x, p.x)) + ',' + py(cut(y, p.y))).join(' ')}
        />
      ))}
      {p.dots?.map((d, i) => (
        <circle
          key={i}
          className="hc-dot"
          cx={px(cut(d.x, p.x))}
          cy={py(cut(d.y, p.y))}
          r={d.r ?? 4.5}
          fill={d.fill ?? '#ffcf4a'}
        />
      ))}
      {p.children?.(px, py)}
    </Stage>
  )
}
