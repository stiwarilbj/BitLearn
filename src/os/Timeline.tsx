import { useState } from 'react'
import { Globe2, Music2 } from 'lucide-react'
import type { tracks } from '../llm/model'

type Grid = ReturnType<typeof tracks>
const palette = ['#97baff', '#ffc955', '#65dda9', '#fc9787', '#c4abff', '#87e2ee']

function Processor({ active, apps }: { active: string; apps: string[] }) {
  const pitch = 435 / apps.length
  return (
    <svg
      className="os-cpu"
      viewBox="0 0 480 156"
      role="img"
      aria-label={'Running ' + active + ' on one CPU'}
    >
      {apps.map((name, i) => {
        const y = (i + 0.5) * pitch + 22.5,
          selected = name === active,
          fill = palette[i]
        return (
          <g key={name}>
            <path
              d={'M' + y + ' 112 C' + y + ' 74, 240 104, 240 58'}
              fill="none"
              stroke={selected ? fill : 'var(--line)'}
              strokeWidth={selected ? 8 : 3}
              strokeDasharray={selected ? undefined : '5 6'}
            />
            <rect
              x={y - 61}
              y="111"
              width="122"
              height="40"
              rx="12"
              stroke="#151618"
              strokeWidth="2.5"
              fill={selected ? fill : '#e5e8eb'}
            />
            {name === 'Web' && <Globe2 x={y - 49} y={119} width={24} color="#151618" />}
            {name === 'Play' && <Music2 x={y - 49} y={119} width={24} color="#151618" />}
            <text x={y + (name.length > 1 ? 14 : 0)} y="137">
              {name === 'Play' ? 'Audio' : name === 'Web' ? 'Web' : 'Job ' + name}
            </text>
          </g>
        )
      })}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={'M171 ' + (13 + i * 13) + 'h138'}
          stroke="var(--ink)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      <rect
        x="182"
        y="3"
        width="116"
        height="60"
        rx="13"
        fill={palette[apps.indexOf(active)]}
        stroke="#151618"
        strokeWidth="3"
      />
      <rect x="195" y="14" width="90" height="38" rx="7" fill="#fff" stroke="#151618" strokeWidth="2.5" />
      <text x="240" y="40">
        CPU
      </text>
    </svg>
  )
}
export function Timeline({ f, locked }: { f: Grid; locked: boolean }) {
  const [cursor, move] = useState(0)
  const ticks = f.data[0]
  const apps = f.cpu
    ? ticks.includes('Web')
      ? ['Web', 'Play']
      : ['A', 'B', 'C'].filter((k) => ticks.includes(k))
    : []
  const interactive = !!apps.length
  const focus = interactive ? Math.min(cursor, ticks.length - 1) : f.focus
  const names = interactive ? apps : Array.from(new Set(f.data.flat().filter((s) => s !== '·')))
  return (
    <>
      {interactive && <Processor active={ticks[focus]} apps={apps} />}
      <div className="os-scroll">
        <div
          className="os-tracks"
          style={{ gridTemplateColumns: 'auto repeat(' + ticks.length + ',minmax(2em,1fr))' }}
        >
          {f.data.map((row, r) => (
            <div className="os-lane" key={r}>
              <strong>{f.labels[r]}</strong>
              {row.map((s, i) => {
                const style = {
                  background: s === '·' ? undefined : palette[names.indexOf(s) % palette.length],
                }
                const className = (i === focus ? 'os-now ' : '') + (s === '·' ? 'os-empty' : '')
                return interactive ? (
                  <button
                    key={i}
                    className={className}
                    style={style}
                    aria-label={'Inspect tick ' + (i + 1) + ' · ' + s}
                    aria-pressed={i === focus}
                    disabled={locked}
                    onClick={() => move(i)}
                  >
                    {s}
                  </button>
                ) : (
                  <span key={i} className={className} style={style}>
                    {s}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {interactive && !locked && (
        <div className="lm-caption">Select a block to inspect its turn on the CPU.</div>
      )}
    </>
  )
}
