import {
  Activity,
  AudioLines,
  Blend,
  Boxes,
  BrainCircuit,
  Camera,
  ChartNoAxesColumn,
  Compass,
  Eye,
  FlaskConical,
  Gauge,
  Layers,
  Network,
  Radio,
  SlidersHorizontal,
  Target,
  Workflow,
} from 'lucide-react'
const icons = [
  Radio,
  Activity,
  Boxes,
  Target,
  Workflow,
  SlidersHorizontal,
  Layers,
  FlaskConical,
  Camera,
  Eye,
  AudioLines,
  Network,
  Blend,
  ChartNoAxesColumn,
  Gauge,
]
export function NeuralIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job
    ? icons[unit]
    : [icons[unit], Activity, Compass, Layers, Network, Blend, BrainCircuit, Target, ChartNoAxesColumn][
        step
      ] || Gauge
  const fill = ['#72dfc9', '#ffcb53', '#b6a1ff', '#ffa58e', '#92caff'][(unit + step) % 5]
  return (
    <svg className="art lm-art" viewBox="0 0 108 84" stroke="#191829" strokeWidth="3" aria-hidden>
      <rect x="3" y="3" width="102" height="78" rx="15" fill={fill} />
      <path d="M14 22L94 61M14 62L94 22" />
      {[14, 94].flatMap((x) =>
        [22, 62].map((y) => <circle key={x + '-' + y} cx={x} cy={y} r="6" fill="#fff7dc" />),
      )}
      <circle cx="55" cy="46" r="26" fill="#191829" />
      <circle cx="53" cy="41" r="26" fill="#fff" />
      <Icon x={38} y={26} width={30} height={30} />
    </svg>
  )
}
