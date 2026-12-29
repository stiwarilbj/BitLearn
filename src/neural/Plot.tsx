import type { Art } from '../read/model'
type Props = Extract<Art, { art: 'nnPlot' }>
const labelOf = (x: number) => String(+x.toPrecision(4))
export function Plot({ values, xs, label, metric, at, overlay, baseline }: Props) {
  const all = values.concat(overlay || []),
    lo = Math.min(...all),
    hi = Math.max(...all)
  const x = (n: number) => 74 + n * 33,
    y = (v: number) => (hi === lo ? 90 : 144 - (106 * (v - lo)) / (hi - lo))
  const path = (a: number[]) => a.map((v, i) => x(i) + ',' + y(v)).join(' ')
  return (
    <div
      className="nn-plot"
      style={{ width: '100%', maxWidth: 540, marginInline: 'auto', fontVariantNumeric: 'tabular-nums' }}
    >
      <svg
        viewBox="0 0 360 188"
        style={{ width: '100%', display: 'block' }}
        role="img"
        aria-label={
          metric + ' by ' + label + '. ' + xs.map((v, i) => v + ' gives ' + values[i]).join(', ')
        }
        fill="var(--ink)"
        fontSize={13}
        fontWeight="650"
      >
        <rect
          x="1"
          y="1"
          width="358"
          height="186"
          rx="17"
          fill="var(--bg)"
          stroke="var(--line)"
          strokeWidth="2"
        />
        <text x="16" y="22" fontWeight={780}>
          {metric} · {values[at]}
        </text>
        {(hi === lo ? [hi] : [lo, (lo + hi) / 2, hi]).map((v) => (
          <g key={v}>
            <path d={'M70 ' + y(v) + 'h273'} stroke="var(--line)" strokeDasharray="4 3" />
            <text x="64" y={y(v) + 4} textAnchor="end" fontSize={12}>
              {labelOf(v)}
            </text>
          </g>
        ))}
        {lo < 0 && hi > 0 && <path d={'M70 ' + y(0) + 'h273'} stroke="var(--soft)" />}
        <rect x={x(at) - 10} y="29" height="123" width="20" rx="10" fill="#ffc736" opacity=".26" />
        {overlay && (
          <polyline
            fill="none"
            stroke="var(--soft)"
            strokeWidth="2.5"
            strokeDasharray="5 4"
            points={path(overlay)}
          />
        )}
        <polyline
          fill="none"
          stroke="#5588ea"
          strokeWidth="3"
          strokeLinejoin="round"
          points={path(values)}
        />
        {values.map((v, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(v)}
            r={i === at ? 7 : 3.5}
            fill={i === at ? '#ffcf4a' : '#9ddcf7'}
            stroke="#161e33"
            strokeWidth="1.8"
          />
        ))}
        {[0, 4, 8].map((n) => (
          <text key={n} x={x(n)} y="165" textAnchor="middle">
            {xs[n]}
          </text>
        ))}
        <text x="205" y="181" textAnchor="middle">
          {label}
        </text>
      </svg>
      {baseline && (
        <div style={{ fontSize: '0.78em', color: 'var(--soft)', textAlign: 'center' }}>
          Dashed line · {baseline}
        </div>
      )}
    </div>
  )
}
