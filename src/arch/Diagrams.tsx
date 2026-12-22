import { nums } from '../llm/model'
import type { ArchFrame } from './frames'
import './arch.css'
const palette = ['#96bcff', '#ffd057', '#80e6bb', '#ffa186', '#ccb2ff']
export function Diagram({ f, change }: { f: ArchFrame; change?: (x: number) => void }) {
  if (f.kind === 'word') {
    const w = f.parts.reduce((n, p) => n + p.v.length, 0)
    let i = w
    const total = parseInt(f.parts.map((p) => p.v).join(''), 2)
    return (
      <div className="ca-word">
        {f.parts.map(({ name, v }, j) => (
          <div key={j}>
            <small>{name}</small>
            <div>
              {Array.from(v, (b) => {
                const k = --i
                const attrs = {
                  style: { background: b === '1' ? palette[j % 5] : '#edf1f5' },
                  className: 'ca-bit',
                }
                return (
                  <div key={k}>
                    {f.editable ? (
                      <button
                        {...attrs}
                        aria-label={'Bit ' + k}
                        aria-pressed={b === '1'}
                        disabled={!change}
                        onClick={() => change?.(total ^ (1 << k))}
                      >
                        {b}
                      </button>
                    ) : (
                      <span {...attrs}>{b}</span>
                    )}
                    <small>{1 << k}</small>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        {f.pixel && (
          <div>
            <small>Pixel</small>
            <span
              className="ca-swatch"
              role="img"
              aria-label={'Pixel preview · ' + f.pixel}
              style={{ background: f.pixel }}
            />
          </div>
        )}
      </div>
    )
  }
  if (f.kind === 'gate') {
    const wire = (n: number) => (n ? '#19b47c' : '#949eac')
    return (
      <svg
        className="ca-chip"
        viewBox="0 0 460 152"
        role="img"
        aria-label={f.a + ' ' + f.op + ' ' + f.b + ' gives ' + f.out}
      >
        <path d="M236 76H389" stroke={wire(f.out)} strokeWidth="7" />
        {[f.a, f.b].map((b, i) => (
          <g key={i} transform={'translate(0 ' + i * 78 + ')'}>
            <path
              d={'M93 37H132V' + (i ? 17 : 57) + 'H204'}
              stroke={wire(b)}
              strokeWidth="6"
              fill="none"
              strokeLinejoin="round"
            />
            <text x="22" y="44" className="ca-label">
              {i ? 'B' : 'A'}
            </text>
            <rect x="48" y="12" rx="11" width="51" height="51" fill={b ? palette[2] : '#e5eaf0'} />
            <text x="74" y="45">
              {b}
            </text>
          </g>
        ))}
        <rect x="172" y="32" width="120" height="90" rx="20" fill="#25272e" />
        <rect x="172" y="27" width="120" height="90" rx="20" fill={palette[0]} />
        <text x="232" y="81">
          {f.op}
        </text>
        <circle cx="391" cy="76" r="33" fill={f.out ? palette[1] : '#e5eaf0'} />
        <text x="391" y="84">
          {f.out}
        </text>
        {f.out === 1 &&
          nums(8).map((i) => (
            <path
              key={i}
              d="M391 33v-11"
              transform={'rotate(' + 45 * i + ' 391 76)'}
              strokeWidth="5"
              stroke="#f4ae10"
              strokeLinecap="round"
            />
          ))}
      </svg>
    )
  }
  if (f.kind === 'scope') {
    const dx = 454 / f.waves[0].length,
      h = f.waves.length * 44
    return (
      <svg
        className="ca-chip ca-wide"
        viewBox={'0 0 560 ' + (h + 30)}
        role="img"
        aria-label={f.names.map((n, i) => n + ' ' + f.waves[i]).join(', ')}
      >
        {nums(f.waves[0].length).map((i) => (
          <g key={i}>
            <path d={'M' + (96 + i * dx) + ' 0v' + h} stroke="var(--line)" strokeWidth={2} />
            <text className="ca-label" x={96 + (i + 0.5) * dx} y={h + 19}>
              {i}
            </text>
          </g>
        ))}
        <rect
          x={96 + dx * f.focus}
          y="1"
          width={dx}
          height={h}
          fill="#ffbe22"
          opacity=".29"
          style={{ stroke: 'none' }}
        />
        {f.waves.map((s, r) => (
          <g key={r} transform={'translate(0 ' + 44 * r + ')'}>
            <text x="43" y="28" className="ca-label">
              {f.names[r]}
            </text>
            <path
              d={Array.from(s, (b, i) => (i ? 'V' : 'M96 ') + (b === '1' ? 8 : 35) + 'h' + dx).join(' ')}
              fill="none"
              stroke={['#5284ed', '#de7b21', '#14ae80', '#a679ed'][r % 4]}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <circle
              cx={96 + dx * (f.focus + 0.5)}
              cy={s[f.focus] === '1' ? 8 : 35}
              r="5"
              fill={palette[r]}
            />
          </g>
        ))}
      </svg>
    )
  }
  return (
    <div className="ca-path">
      {f.labels.map((l, i) => (
        <div key={l} className={i === f.focus ? 'ca-focus' : ''}>
          <small>{l}</small>
          <b style={{ background: palette[i % 5] }}>{f.values[i]}</b>
        </div>
      ))}
    </div>
  )
}
