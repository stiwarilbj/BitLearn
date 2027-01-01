import {
  Cpu,
  Activity,
  Cable,
  Timer,
  Truck,
  Move3d,
  SlidersHorizontal,
  ScanLine,
  MapPin,
  Route,
  BatteryCharging,
  Gauge,
  ScanEye,
  ChartSpline,
  Goal,
  Radio,
  Settings,
  Locate,
} from 'lucide-react'
const units = [
  Cpu,
  Activity,
  Cable,
  Timer,
  Truck,
  Move3d,
  SlidersHorizontal,
  ScanLine,
  MapPin,
  Route,
  BatteryCharging,
]
const detail = [Gauge, ScanEye, ChartSpline, Radio, Settings, Locate, Goal]
export function RobotIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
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
      <path d="M54 11V4M19 29H8v19h11M89 29h11v19H89" fill={color} />
      <rect x="25" y="64" width="58" height="14" rx="7" fill="#fff" />
      {[34, 47, 60, 73].map((x) => (
        <circle key={x} cx={x} cy="71" r="3" fill={color} />
      ))}
      <circle cx="77" cy="54" r="3" fill="#42ceac" />
    </svg>
  )
}
