import {
  Camera,
  SlidersHorizontal,
  Blend,
  Compass,
  Target,
  Boxes,
  Activity,
  Network,
  Layers,
  Gauge,
  BrainCircuit,
  ChartNoAxesColumn,
} from 'lucide-react'
const icons = [
  Camera,
  SlidersHorizontal,
  Blend,
  Compass,
  Target,
  Boxes,
  Activity,
  Network,
  Layers,
  Gauge,
]
export function VisionIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job
    ? icons[unit]
    : [icons[unit], Activity, Compass, Layers, Network, Blend, BrainCircuit, Target, ChartNoAxesColumn][
        step
      ] || Gauge
  const fill = ['#72dfc9', '#ffcb53', '#b6a1ff', '#ffa58e', '#92caff'][(unit + step) % 5]
  return (
    <svg className="art lm-art" viewBox="0 0 108 84" stroke="#191829" strokeWidth="3" aria-hidden>
      <rect x="3" y="3" width="102" height="78" rx="15" fill={fill} />
      <path d="M14 29V15H29M79 15H94V29M14 55V69H29M79 69H94V55" fill="none" strokeLinecap="round" />
      <circle cx="53" cy="41" r="27" fill="#fff" />
      <Icon x={38} y={26} width={30} height={30} />
    </svg>
  )
}
