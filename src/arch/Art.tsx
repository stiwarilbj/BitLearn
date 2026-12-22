import {
  ArrowRight,
  FlaskConical,
  Binary,
  Zap,
  Braces,
  Clock3,
  Split,
  Plus,
  MemoryStick,
  Layers,
  Grid2x2,
  Network,
  Cpu,
  ChartNoAxesColumn,
} from 'lucide-react'
import { archLabByUnit, archLabs } from './course'
export function ArchArt({ index }: { index: number }) {
  const Icon = [
    Binary,
    Zap,
    Braces,
    Clock3,
    Split,
    Plus,
    MemoryStick,
    Layers,
    Grid2x2,
    Network,
    Cpu,
    ChartNoAxesColumn,
  ][index % 12]
  return (
    <svg
      className="art lm-art"
      aria-hidden
      viewBox="0 0 108 84"
      stroke="#151617"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <g transform={'rotate(' + (index % 2 ? 5 : -5) + ' 54 42)'}>
        {[0, 1, 2, 3].map((x) => (
          <rect key={x} x="11" y={18 + x * 14} width="86" height="8" rx="3" fill="#ffd150" />
        ))}
        <rect x="22" y="11" width="64" height="65" rx="11" fill="#191919" />
        <rect
          x="22"
          y="7"
          width="64"
          height="64"
          rx="11"
          fill={['#96bcff', '#ffd057', '#80e6bb', '#ffa186', '#ccb2ff'][index % 5]}
        />
        <rect x="31" y="16" width="46" height="46" rx="7" fill="#fff9e8" />
        <Icon x="36" y="21" width="36" height="36" color="#171719" strokeWidth={2.3} />
      </g>
    </svg>
  )
}
export function ArchLink({ unit }: { unit: number }) {
  const [slug, title] = archLabs[archLabByUnit[unit]]
  return (
    <a className="lm-link" href={'#labs/' + slug}>
      <FlaskConical />
      {title}
      <ArrowRight />
    </a>
  )
}
