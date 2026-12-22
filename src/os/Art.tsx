import {
  ArrowRight,
  FlaskConical,
  Cpu,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Monitor,
  Folder,
  Layers,
  Timer,
  Cable,
  LockKeyhole,
  Workflow,
  Keyboard,
} from 'lucide-react'
import { osLabs, osLabByUnit } from './course'
import './os.css'

const icons = [
  Monitor,
  Cpu,
  Timer,
  CircuitBoard,
  Workflow,
  LockKeyhole,
  Keyboard,
  MemoryStick,
  Layers,
  HardDrive,
  Folder,
  Cable,
]
const paint = ['#81edbd', '#ffc94e', '#82baff', '#ff9980', '#c8abff']
export function OSArt({ index }: { index: number }) {
  const Icon = icons[index % icons.length]
  return (
    <svg
      className="art lm-art"
      aria-hidden
      viewBox="0 0 108 84"
      stroke="#151617"
      strokeWidth={3}
      strokeLinejoin="round"
    >
      <g transform={index % 2 ? 'rotate(5 54 42)' : 'rotate(-5 54 42)'}>
        <rect x="21" y="14" width="70" height="61" rx="13" fill="#191919" />
        <rect x="17" y="9" width="70" height="61" rx="13" fill={paint[index % 5]} />
        <Icon x="29" y="17" width="46" height="46" strokeWidth={1.9} color="#141414" />
        <circle cx="84" cy="16" r="10" fill={paint[(index + 2) % 5]} />
        <circle cx="81" cy="13" r="2.5" stroke="none" fill="white" />
      </g>
    </svg>
  )
}
export function OSLink({ unit }: { unit: number }) {
  const [slug, title] = osLabs[osLabByUnit[unit]]
  return (
    <a className="lm-link" href={'#labs/' + slug}>
      <FlaskConical />
      {title}
      <ArrowRight />
    </a>
  )
}
