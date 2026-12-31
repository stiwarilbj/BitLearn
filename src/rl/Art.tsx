import {
  Bot,
  Pickaxe,
  Network,
  Map,
  Route,
  Compass,
  Brain,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
  Gauge,
  ScanEye,
  ChartSpline,
  Goal,
} from 'lucide-react'
const units = [
  Bot,
  Pickaxe,
  Network,
  Map,
  Route,
  Compass,
  Brain,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
]
const detail = [Gauge, ScanEye, ChartSpline, Goal]
export function RlIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : detail[step - 1]
  const color = ['#ffce56', '#79bbff', '#42ceac', '#ad9aff', '#ff8d7e'][(unit + step) % 5]
  return (
    <svg
      viewBox="0 0 108 84"
      aria-hidden
      className="art lm-art"
      stroke="#18223a"
      strokeWidth={3}
      strokeLinejoin="round"
    >
      <rect x="19" y="11" width="70" height="55" rx="16" fill={color} />
      <rect x="27" y="17" width="54" height="42" rx="10" fill="#fff" />
      <Icon x={37} y={21} width={34} height={34} />
      <path d="M17 48H8V22" fill="none" />
      <circle cx="8" cy="20" r="5" fill="#ff9386" />
      <rect x="11" y="61" width="86" height="12" rx="6" fill={color} />
      {[29, 79].map((x) => (
        <circle key={x} cx={x} cy={69} r={10} fill="#fff" />
      ))}
    </svg>
  )
}
