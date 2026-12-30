import {
  Box,
  Database,
  Route,
  GitFork,
  ChartNoAxesCombined,
  ScanSearch,
  Radar,
  Blocks,
} from 'lucide-react'
const units = [Box, Route, ChartNoAxesCombined, ScanSearch, Database]
const steps = [Radar, GitFork, Blocks]
export function VectorsIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : (steps[step - 1] ?? ScanSearch)
  const fill = ['#8fcfff', '#ffd15e', '#68dcb9', '#b9a5ff', '#ff9584'][(unit + step) % 5]
  return (
    <svg viewBox="0 0 108 84" className="art lm-art" aria-hidden stroke="#1b2037" strokeWidth={3}>
      <path d="M10 18 45 39 20 69M45 39 88 15M45 39 96 65" fill="none" />
      <circle cx="11" cy="18" r="7" fill={fill} />
      <circle cx="20" cy="68" r="9" fill={fill} />
      <circle cx="89" cy="15" r="7" fill="#ffd15e" />
      <circle cx="96" cy="65" r="7" fill={fill} />
      <circle cx="52" cy="41" r="33" fill={fill} />
      <circle cx="52" cy="41" r="25" fill="#fff" strokeWidth={2} />
      <Icon x={35} y={24} width={34} height={34} />
    </svg>
  )
}
