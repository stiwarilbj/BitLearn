import {
  Telescope,
  ListOrdered,
  ChartNoAxesCombined,
  Scale,
  Server,
  Clock,
  FileText,
  Search,
  GitFork,
} from 'lucide-react'
const units = [Telescope, ListOrdered, ChartNoAxesCombined, Scale, Server]
const steps = [Clock, FileText, Search, GitFork]
export function RetrievalIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : steps[step - 1]
  const fill = ['#ffcd56', '#85d6ff', '#67deb9', '#b7a3f8', '#ff9386'][(unit + step) % 5]
  return (
    <svg viewBox="0 0 108 84" className="art lm-art" aria-hidden stroke="#18223a" strokeWidth={3}>
      <path d="M69 55 93 72" strokeWidth={17} strokeLinecap="round" />
      <path d="M69 55 93 72" stroke={fill} strokeWidth={10} strokeLinecap="round" />
      <circle cx="44" cy="38" r="35" fill={fill} />
      <circle cx="44" cy="38" r="27" fill="#fff" strokeWidth={2} />
      <Icon x={26} y={20} width={36} height={36} />
      <path d="M93 8q0 12 11 12-11 0-11 13 0-13-11-13 11 0 11-12" fill="#ffcd56" strokeWidth="2" />
    </svg>
  )
}
